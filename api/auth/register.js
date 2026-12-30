import { app, connectDatabase } from "../../../server.js";

// Keep registration as a concrete Vercel function route. The SPA page is
// /register; submitting that page calls POST /api/auth/register.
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
