import { app, connectDatabase } from "../server.js";

// Vercel invokes this function for every /api/* request. Reuse the
// Mongoose connection within a warm function instance and wait for MongoDB
// initialization before Express handles the request.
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
