import "dotenv/config";
import bcrypt from "bcryptjs";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT) || 4000;
const bloodTypes = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "20kb" }));
app.use((req, _res, next) => {
  if (req.body == null) req.body = {};
  next();
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  bloodType: { type: String, required: true, enum: bloodTypes },
  age: { type: Number, required: true, min: 18, max: 65 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
}, { timestamps: true });

const bloodRequestSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  bloodType: { type: String, required: true, enum: bloodTypes },
  units: { type: Number, required: true, min: 1, max: 20 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  hospital: { type: String, required: true, trim: true, maxlength: 150 },
  details: { type: String, trim: true, maxlength: 1000, default: "" },
}, { timestamps: true });

const appointmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  bloodType: { type: String, enum: [...bloodTypes, ""], default: "" },
  date: { type: Date, required: true },
  centre: { type: String, required: true, trim: true, maxlength: 200 },
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
const BloodRequest = mongoose.model("BloodRequest", bloodRequestSchema);
const Appointment = mongoose.model("Appointment", appointmentSchema);

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function requiredText(value, label, maxLength = 200) {
  if (typeof value !== "string" || !value.trim()) {
    throw httpError(400, `${label} is required.`);
  }
  const result = value.trim();
  if (result.length > maxLength) {
    throw httpError(400, `${label} must be ${maxLength} characters or fewer.`);
  }
  return result;
}

function validEmail(value) {
  const email = requiredText(value, "Email", 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw httpError(400, "Enter a valid email address.");
  }
  return email;
}

function validBloodType(value, optional = false) {
  if (optional && (value === undefined || value === "")) return "";
  if (!bloodTypes.includes(value)) {
    throw httpError(400, "Choose a valid blood group.");
  }
  return value;
}

function safeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    bloodType: user.bloodType,
    age: user.age,
    city: user.city,
  };
}

function createToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.post("/api/auth/register", asyncRoute(async (req, res) => {
  const name = requiredText(req.body.name, "Name", 100);
  const email = validEmail(req.body.email);
  const password = requiredText(req.body.password, "Password", 128);
  const bloodType = validBloodType(req.body.bloodType);
  const age = Number(req.body.age);
  const city = requiredText(req.body.city, "City", 100);

  if (password.length < 8) throw httpError(400, "Password must be at least 8 characters.");
  if (!Number.isInteger(age) || age < 18 || age > 65) {
    throw httpError(400, "Donors must be between 18 and 65 years old.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash, bloodType, age, city });
  res.status(201).json({ user: safeUser(user), token: createToken(user._id.toString()) });
}));

app.post("/api/auth/login", asyncRoute(async (req, res) => {
  const email = validEmail(req.body.email);
  const password = requiredText(req.body.password, "Password", 128);
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw httpError(401, "Email or password is incorrect.");
  }
  res.json({ user: safeUser(user), token: createToken(user._id.toString()) });
}));

app.get("/api/auth/me", asyncRoute(async (req, res) => {
  const authorization = req.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) throw httpError(401, "Please log in to continue.");
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw httpError(401, "Your session has expired. Please log in again.");
  }
  const user = await User.findById(claims.sub);
  if (!user) throw httpError(401, "Your account could not be found. Please log in again.");
  res.json({ user: safeUser(user) });
}));

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

app.get("/api/donors", asyncRoute(async (req, res) => {
  const filter = {};
  if (req.query.bloodType) filter.bloodType = validBloodType(req.query.bloodType);
  if (req.query.city) {
    const city = requiredText(req.query.city, "City", 100);
    filter.city = { $regex: escapeRegex(city), $options: "i" };
  }
  const donors = await User.find(filter)
    .select("name bloodType city")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json({ donors: donors.map((donor) => ({ id: donor._id.toString(), name: donor.name, bloodType: donor.bloodType, city: donor.city })) });
}));

app.post("/api/blood-requests", asyncRoute(async (req, res) => {
  const units = Number(req.body.units);
  if (!Number.isInteger(units) || units < 1 || units > 20) {
    throw httpError(400, "Units needed must be a whole number from 1 to 20.");
  }
  const request = await BloodRequest.create({
    name: requiredText(req.body.name, "Name", 100),
    email: validEmail(req.body.email),
    phone: requiredText(req.body.phone, "Phone", 30),
    bloodType: validBloodType(req.body.bloodType),
    units,
    city: requiredText(req.body.city, "City", 100),
    hospital: requiredText(req.body.hospital, "Hospital or care centre", 150),
    details: typeof req.body.details === "string" ? req.body.details.trim().slice(0, 1000) : "",
  });
  res.status(201).json({ requestId: request._id.toString() });
}));

app.post("/api/appointments", asyncRoute(async (req, res) => {
  const date = new Date(req.body.date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (!req.body.date || Number.isNaN(date.getTime()) || date < today) {
    throw httpError(400, "Choose a valid date that is not in the past.");
  }
  const appointment = await Appointment.create({
    name: requiredText(req.body.name, "Name", 100),
    email: validEmail(req.body.email),
    phone: requiredText(req.body.phone, "Phone", 30),
    bloodType: validBloodType(req.body.bloodType, true),
    date,
    centre: requiredText(req.body.centre, "Preferred centre", 200),
  });
  res.status(201).json({ appointmentId: appointment._id.toString() });
}));

app.use("/api", (_req, _res, next) => next(httpError(404, "API endpoint not found.")));

const distDirectory = path.join(projectDirectory, "dist");
app.use(express.static(distDirectory));
app.get("*", (_req, res, next) => {
  res.sendFile(path.join(distDirectory, "index.html"), (error) => {
    if (error) next();
  });
});

app.use((error, _req, res, _next) => {
  if (res.headersSent) return;
  if (error.status) return res.status(error.status).json({ message: error.message });
  if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "Some submitted information is invalid." });
  }
  console.error(error);
  return res.status(500).json({ message: "The server could not complete your request." });
});

async function start() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET must be set in the environment.");
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI must be set in the environment.");
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`BloodLife API listening on port ${port}`));
}

start().catch((error) => {
  console.error("BloodLife could not start:", error.message);
  process.exitCode = 1;
});
