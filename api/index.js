import { app, connectDatabase } from "../server.js";

// Vercel exposes api/index.js at /api. vercel.json rewrites every /api/*
// request here while preserving the original request URL for Express.
export default async function handler(req, res) {
  try {
    await connectDatabase();
    return app(req, res);
  } catch (error) {
    console.error("BloodLife API initialization failed:", error);
    return res.status(503).json({
      message: "BloodLife API is temporarily unavailable. Please try again shortly.",
    });
  }
}
