import "dotenv/config";
import bcrypt from "bcryptjs";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createDonorMatchFilter } from "./src/donorMatching.js";
import { sendBloodRequestEmail, sendWelcomeEmail } from "./src/emailService.js";
import { keralaCentreById, keralaCentres, keralaHospitals } from "./src/keralaCentres.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));
const port = Number(process.env.PORT) || 4000;
const mongodbUri = process.env.MONGODB_URI || "mongodb://localhost:27017/";
const mongodbDatabase = process.env.MONGODB_DB || "bloodlife";
const bloodTypes = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const projectDirectory = path.dirname(fileURLToPath(import.meta.url));

const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
  throw new Error("TRUST_PROXY_HOPS must be a non-negative integer.");
}
app.set("trust proxy", trustProxyHops);

const registrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many registration attempts. Please try again in an hour." },
});
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again in 15 minutes." },
});
const submissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many submissions. Please try again in an hour." },
});

app.use(express.json({ limit: "20kb" }));
app.use((req, _res, next) => {
  if (req.body == null) req.body = {};
  next();
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true });

const donorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  contactNumber: { type: String, required: true, trim: true },
  bloodGroup: { type: String, required: true, enum: bloodTypes },
  district: { type: String, required: true, trim: true, maxlength: 100 },
  city: { type: String, required: true, trim: true, maxlength: 100 },
  gender: { type: String, trim: true, maxlength: 40, default: "" },
  dateOfBirth: { type: Date, default: null },
  availabilityStatus: { type: String, enum: ["Available", "Not Available"], default: "Available" },
  lastDonationDate: { type: Date, default: null },
  emailNotificationsEnabled: { type: Boolean, default: false },
  donationHistory: [{
    date: { type: Date, required: true },
    hospitalName: { type: String, trim: true, maxlength: 150, default: "" },
    location: { type: String, trim: true, maxlength: 200, default: "" },
  }],
}, { timestamps: true });
donorSchema.index({ bloodGroup: 1, district: 1, availabilityStatus: 1, emailNotificationsEnabled: 1 });

const bloodRequestSchema = new mongoose.Schema({
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  patientName: { type: String, required: true, trim: true, maxlength: 100 },
  bloodGroup: { type: String, required: true, enum: bloodTypes },
  hospitalName: { type: String, required: true, trim: true, maxlength: 150 },
  district: { type: String, required: true, trim: true, maxlength: 100 },
  location: { type: String, required: true, trim: true, maxlength: 200 },
  unitsRequired: { type: Number, required: true, min: 1, max: 20 },
  requiredDate: { type: Date, required: true },
  contactPerson: { type: String, required: true, trim: true, maxlength: 100 },
  contactNumber: { type: String, required: true, trim: true },
  requestStatus: { type: String, enum: ["Active", "Fulfilled", "Cancelled"], default: "Active", index: true },
}, { timestamps: true });
bloodRequestSchema.index({ district: 1, bloodGroup: 1, requestStatus: 1, createdAt: -1 });

const emailNotificationSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: "Donor", required: true, index: true },
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: "BloodRequest" },
  recipientEmail: { type: String, required: true, lowercase: true, trim: true },
  notificationType: { type: String, enum: ["registration-welcome", "blood-request-match"], required: true },
  deliveryStatus: { type: String, enum: ["pending", "sent", "failed"], required: true, default: "pending" },
  sentAt: { type: Date, default: null },
  errorMessage: { type: String, maxlength: 500, default: "" },
}, { timestamps: true });
emailNotificationSchema.index(
  { donorId: 1, requestId: 1, notificationType: 1 },
  { unique: true, partialFilterExpression: { notificationType: "blood-request-match" } },
);

const appointmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  bloodType: { type: String, enum: [...bloodTypes, ""], default: "" },
  date: { type: Date, required: true },
  centreId: { type: String, required: true, trim: true, maxlength: 100 },
  centre: { type: String, required: true, trim: true, maxlength: 200 },
  district: { type: String, required: true, trim: true, maxlength: 100 },
  centreAddress: { type: String, required: true, trim: true, maxlength: 250 },
}, { timestamps: true });

const centreSchema = new mongoose.Schema({
  centreId: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true }, district: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true }, ownership: { type: String, required: true, trim: true },
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
const Donor = mongoose.model("Donor", donorSchema);
const BloodRequest = mongoose.model("BloodRequest", bloodRequestSchema);
const EmailNotification = mongoose.model("EmailNotification", emailNotificationSchema);
const Appointment = mongoose.model("Appointment", appointmentSchema);
const Centre = mongoose.model("Centre", centreSchema);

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

function normalizeIndianMobile(value, label = "Contact number") {
  const phone = requiredText(value, label, 30).replace(/[\s()-]/g, "");
  const digits = phone.replace(/^\+/, "");
  const nationalNumber = digits.length === 12 && digits.startsWith("91")
    ? digits.slice(2)
    : digits.length === 11 && digits.startsWith("0")
      ? digits.slice(1)
      : digits;
  if (!/^[6-9]\d{9}$/.test(nationalNumber)) {
    throw httpError(400, `${label} must be a valid Indian mobile number.`);
  }
  return `+91${nationalNumber}`;
}

function normalizeDistrict(value) {
  const district = requiredText(value, "District", 100).toLocaleLowerCase("en-IN");
  return district.replace(/(^|[\s-])([a-z])/g, (_match, separator, letter) => `${separator}${letter.toUpperCase()}`);
}

function indiaToday() {
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const parts = Object.fromEntries(dateParts.map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function optionalDate(value, label) {
  if (value === undefined || value === null || value === "") return null;
  const dateValue = requiredText(value, label, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) throw httpError(400, `${label} must be a valid date.`);
  const date = new Date(`${dateValue}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateValue) {
    throw httpError(400, `${label} must be a valid date.`);
  }
  if (dateValue > indiaToday()) throw httpError(400, `${label} cannot be in the future.`);
  return date;
}

function validRequestDate(value) {
  const dateValue = requiredText(value, "Required date", 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) throw httpError(400, "Required date must be a valid date.");
  const date = new Date(`${dateValue}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateValue) {
    throw httpError(400, "Required date must be a valid date.");
  }
  if (dateValue < indiaToday()) throw httpError(400, "Required date cannot be in the past.");
  return date;
}

function safeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

function safeDonor(donor) {
  return {
    id: donor._id.toString(),
    userId: donor.userId.toString(),
    fullName: donor.fullName,
    email: donor.email,
    contactNumber: donor.contactNumber,
    bloodGroup: donor.bloodGroup,
    district: donor.district,
    city: donor.city,
    gender: donor.gender,
    dateOfBirth: donor.dateOfBirth,
    availabilityStatus: donor.availabilityStatus,
    lastDonationDate: donor.lastDonationDate,
    emailNotificationsEnabled: donor.emailNotificationsEnabled,
    donationHistory: donor.donationHistory,
    createdAt: donor.createdAt,
    updatedAt: donor.updatedAt,
  };
}

function safeBloodRequest(request) {
  return {
    id: request._id.toString(),
    patientName: request.patientName,
    bloodGroup: request.bloodGroup,
    hospitalName: request.hospitalName,
    district: request.district,
    location: request.location,
    unitsRequired: request.unitsRequired,
    requiredDate: request.requiredDate,
    contactPerson: request.contactPerson,
    contactNumber: request.contactNumber,
    requestStatus: request.requestStatus,
    createdAt: request.createdAt,
  };
}

function requireAuth(req, _res, next) {
  const authorization = req.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return next(httpError(401, "Please log in to continue."));
  try {
    const claims = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof claims.sub !== "string") throw new Error("Missing session subject.");
    req.authUserId = claims.sub;
    return next();
  } catch {
    return next(httpError(401, "Your session has expired. Please log in again."));
  }
}

async function deliverTrackedEmail({ donor, requestId, notificationType, send }) {
  let notification;
  try {
    notification = await EmailNotification.create({
      donorId: donor._id,
      requestId,
      recipientEmail: donor.email,
      notificationType,
      deliveryStatus: "pending",
    });
  } catch (error) {
    if (error.code === 11000) return;
    throw error;
  }

  try {
    await send();
    notification.deliveryStatus = "sent";
    notification.sentAt = new Date();
    await notification.save();
  } catch (error) {
    notification.deliveryStatus = "failed";
    notification.errorMessage = String(error.message || "Email delivery failed.").slice(0, 500);
    try {
      await notification.save();
    } catch (saveError) {
      console.error("Could not save email notification status:", saveError.message);
    }
    console.error("Email notification delivery failed:", notification.errorMessage);
  }
}

async function notifyMatchingDonors(request) {
  const filter = createDonorMatchFilter(request);
  if (!filter) return;
  const donors = await Donor.find(filter).select("_id fullName email");

  await Promise.all(donors.map((donor) => deliverTrackedEmail({
    donor,
    requestId: request._id,
    notificationType: "blood-request-match",
    send: () => sendBloodRequestEmail(donor, request),
  }).catch((error) => console.error("Could not process donor notification:", error.message))));
}

function createToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("/api/centres", (_req, res) => res.json({ centres: keralaCentres }));
app.get("/api/hospitals", (_req, res) => res.json({ hospitals: keralaHospitals }));

app.post("/api/auth/register", registrationLimiter, asyncRoute(async (req, res) => {
  if (req.body.website) throw httpError(400, "Submission rejected.");
  const name = requiredText(req.body.fullName || req.body.name, "Full name", 100);
  const email = validEmail(req.body.email);
  const password = requiredText(req.body.password, "Password", 128);
  const confirmPassword = requiredText(req.body.confirmPassword, "Confirm password", 128);
  if (password !== confirmPassword) throw httpError(400, "Password and confirmation do not match.");
  if (password.length < 8) throw httpError(400, "Password must be at least 8 characters.");
  const contactNumber = normalizeIndianMobile(req.body.contactNumber);
  const bloodGroup = validBloodType(req.body.bloodGroup || req.body.bloodType);
  const district = normalizeDistrict(req.body.district);
  const city = requiredText(req.body.city, "City", 100);
  const gender = req.body.gender ? requiredText(req.body.gender, "Gender", 40) : "";
  if (gender && !["Woman", "Man", "Non-binary", "Prefer not to say"].includes(gender)) {
    throw httpError(400, "Choose a valid gender option.");
  }
  const dateOfBirth = optionalDate(req.body.dateOfBirth, "Date of birth");
  const lastDonationDate = optionalDate(req.body.lastDonationDate, "Last donation date");
  const availabilityStatus = req.body.availabilityStatus || "Available";
  if (!["Available", "Not Available"].includes(availabilityStatus)) {
    throw httpError(400, "Choose a valid availability status.");
  }
  if (req.body.emailNotificationsEnabled !== undefined && typeof req.body.emailNotificationsEnabled !== "boolean") {
    throw httpError(400, "Email notification preference must be enabled or disabled.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  let donor;
  try {
    donor = await Donor.create({
      userId: user._id,
      fullName: name,
      email,
      contactNumber,
      bloodGroup,
      district,
      city,
      gender,
      dateOfBirth,
      lastDonationDate,
      availabilityStatus,
      emailNotificationsEnabled: req.body.emailNotificationsEnabled === true,
    });
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }
  setImmediate(() => {
    void deliverTrackedEmail({
      donor,
      notificationType: "registration-welcome",
      send: () => sendWelcomeEmail(donor),
    }).catch((error) => console.error("Could not record welcome email:", error.message));
  });
  res.status(201).json({ user: safeUser(user), token: createToken(user._id.toString()) });
}));

app.post("/api/auth/login", loginLimiter, asyncRoute(async (req, res) => {
  const email = validEmail(req.body.email);
  const password = requiredText(req.body.password, "Password", 128);
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw httpError(401, "Email or password is incorrect.");
  }
  res.json({ user: safeUser(user), token: createToken(user._id.toString()) });
}));

app.get("/api/auth/me", requireAuth, asyncRoute(async (req, res) => {
  const user = await User.findById(req.authUserId);
  if (!user) throw httpError(401, "Your account could not be found. Please log in again.");
  res.json({ user: safeUser(user) });
}));

app.get("/api/donors/me", requireAuth, asyncRoute(async (req, res) => {
  const [user, donor] = await Promise.all([
    User.findById(req.authUserId),
    Donor.findOne({ userId: req.authUserId }),
  ]);
  if (!user) throw httpError(401, "Your account could not be found. Please log in again.");
  res.json({ user: safeUser(user), profile: donor ? safeDonor(donor) : null });
}));

app.patch("/api/donors/me", requireAuth, asyncRoute(async (req, res) => {
  if (req.body.website) throw httpError(400, "Submission rejected.");
  const user = await User.findById(req.authUserId);
  if (!user) throw httpError(401, "Your account could not be found. Please log in again.");
  const existing = await Donor.findOne({ userId: user._id });
  const fullName = requiredText(req.body.fullName ?? existing?.fullName ?? user.name, "Full name", 100);
  const contactNumber = normalizeIndianMobile(req.body.contactNumber ?? existing?.contactNumber);
  const bloodGroup = validBloodType(req.body.bloodGroup ?? existing?.bloodGroup);
  const district = normalizeDistrict(req.body.district ?? existing?.district);
  const city = requiredText(req.body.city ?? existing?.city, "City / location", 100);
  const gender = req.body.gender === undefined
    ? existing?.gender || ""
    : req.body.gender ? requiredText(req.body.gender, "Gender", 40) : "";
  if (gender && !["Woman", "Man", "Non-binary", "Prefer not to say"].includes(gender)) {
    throw httpError(400, "Choose a valid gender option.");
  }
  const availabilityStatus = req.body.availabilityStatus ?? existing?.availabilityStatus ?? "Available";
  if (!["Available", "Not Available"].includes(availabilityStatus)) {
    throw httpError(400, "Choose a valid availability status.");
  }
  const emailNotificationsEnabled = req.body.emailNotificationsEnabled ?? existing?.emailNotificationsEnabled ?? false;
  if (typeof emailNotificationsEnabled !== "boolean") {
    throw httpError(400, "Email notification preference must be enabled or disabled.");
  }
  const dateOfBirth = req.body.dateOfBirth === undefined
    ? existing?.dateOfBirth ?? null
    : optionalDate(req.body.dateOfBirth, "Date of birth");
  const lastDonationDate = req.body.lastDonationDate === undefined
    ? existing?.lastDonationDate ?? null
    : optionalDate(req.body.lastDonationDate, "Last donation date");

  const donor = await Donor.findOneAndUpdate(
    { userId: user._id },
    {
      $set: {
        fullName, email: user.email, contactNumber, bloodGroup, district, city, gender,
        dateOfBirth, lastDonationDate, availabilityStatus, emailNotificationsEnabled,
      },
      $setOnInsert: { userId: user._id },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  if (user.name !== fullName) await User.updateOne({ _id: user._id }, { $set: { name: fullName } });
  res.json({ profile: safeDonor(donor) });
}));

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

app.get("/api/donors", asyncRoute(async (req, res) => {
  const filter = { availabilityStatus: "Available" };
  const requestedBloodGroup = req.query.bloodGroup || req.query.bloodType;
  if (requestedBloodGroup) filter.bloodGroup = validBloodType(requestedBloodGroup);
  if (req.query.district) {
    const district = requiredText(req.query.district, "District", 100);
    filter.district = { $regex: escapeRegex(district), $options: "i" };
  }
  if (req.query.city) {
    const city = requiredText(req.query.city, "City", 100);
    filter.city = { $regex: escapeRegex(city), $options: "i" };
  }
  const donors = await Donor.find(filter)
    .select("fullName bloodGroup district city")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json({ donors: donors.map((donor) => ({
    id: donor._id.toString(),
    name: donor.fullName,
    bloodGroup: donor.bloodGroup,
    district: donor.district,
    city: donor.city,
  })) });
}));

app.get("/api/blood-requests", requireAuth, asyncRoute(async (_req, res) => {
  const requests = await BloodRequest.find({ requesterId: { $exists: true }, requestStatus: "Active" })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  res.json({ requests: requests.map(safeBloodRequest) });
}));

app.get("/api/blood-requests/:requestId", requireAuth, asyncRoute(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.requestId)) throw httpError(400, "Invalid blood request.");
  const request = await BloodRequest.findById(req.params.requestId).lean();
  if (!request) throw httpError(404, "Blood request not found.");
  res.json({ request: safeBloodRequest(request) });
}));

app.post("/api/blood-requests", requireAuth, submissionLimiter, asyncRoute(async (req, res) => {
  if (req.body.website) throw httpError(400, "Submission rejected.");
  const units = Number(req.body.unitsRequired);
  if (!Number.isInteger(units) || units < 1 || units > 20) {
    throw httpError(400, "Units needed must be a whole number from 1 to 20.");
  }
  const request = await BloodRequest.create({
    requesterId: req.authUserId,
    patientName: requiredText(req.body.patientName, "Patient name", 100),
    bloodGroup: validBloodType(req.body.bloodGroup),
    hospitalName: requiredText(req.body.hospitalName, "Hospital name", 150),
    district: normalizeDistrict(req.body.district),
    location: requiredText(req.body.location, "Location", 200),
    unitsRequired: units,
    requiredDate: validRequestDate(req.body.requiredDate),
    contactPerson: requiredText(req.body.contactPerson, "Contact person", 100),
    contactNumber: normalizeIndianMobile(req.body.contactNumber),
  });
  setImmediate(() => {
    void notifyMatchingDonors(request).catch((error) => {
      console.error("Could not find matching blood request donors:", error.message);
    });
  });
  res.status(201).json({ requestId: request._id.toString() });
}));

app.post("/api/appointments", submissionLimiter, asyncRoute(async (req, res) => {
  if (req.body.website) throw httpError(400, "Submission rejected.");
  const date = new Date(req.body.date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (!req.body.date || Number.isNaN(date.getTime()) || date < today) {
    throw httpError(400, "Choose a valid date that is not in the past.");
  }
  const centreId = requiredText(req.body.centreId, "Donation centre", 100);
  const centre = keralaCentreById.get(centreId);
  if (!centre) throw httpError(400, "Choose a donation centre from the Kerala centre list.");
  const appointment = await Appointment.create({
    name: requiredText(req.body.name, "Name", 100),
    email: validEmail(req.body.email),
    phone: requiredText(req.body.phone, "Phone", 30),
    bloodType: validBloodType(req.body.bloodType, true),
    date,
    centreId: centre.id, centre: centre.name, district: centre.district, centreAddress: centre.address,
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
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body must contain valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "Request body is too large." });
  }
  if (error.status) return res.status(error.status).json({ message: error.message });
  if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "Some submitted information is invalid." });
  }
  console.error(error);
  return res.status(500).json({ message: "The server could not complete your request." });
});

let databaseInitialization;

export async function connectDatabase() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be set in the environment.");
  }
  if (!process.env.MONGODB_URI && process.env.VERCEL) {
    throw new Error("MONGODB_URI must be configured in Vercel project environment variables.");
  }
  if (mongoose.connection.readyState === 1) return;
  if (!databaseInitialization) {
    databaseInitialization = (async () => {
      await mongoose.connect(mongodbUri, { dbName: mongodbDatabase });
      await Centre.bulkWrite(keralaCentres.map((centre) => ({
        updateOne: {
          filter: { centreId: centre.id },
          update: {
            $set: {
              centreId: centre.id,
              name: centre.name,
              district: centre.district,
              address: centre.address,
              ownership: centre.ownership,
            },
          },
          upsert: true,
        },
      })));
      await Promise.all([Donor.init(), BloodRequest.init(), EmailNotification.init()]);
      console.log(`Connected to MongoDB database "${mongodbDatabase}".`);
    })().catch((error) => {
      databaseInitialization = undefined;
      throw error;
    });
  }
  await databaseInitialization;
}

async function start() {
  await connectDatabase();
  app.listen(port, () => console.log(`BloodLife API listening on port ${port}`));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  start().catch((error) => {
    console.error("BloodLife could not start:", error.message);
    process.exitCode = 1;
  });
}

export { app };
export default app;
