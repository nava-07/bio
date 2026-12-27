import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import auth from "./routes/authRoutes.js";
import contacts from "./routes/contactRoutes.js";
import uploads from "./routes/uploadRoutes.js";
import portfolio, { Audit, initialize, sync } from "./routes/portfolio.js";
import { protect } from "./middleware/authMiddleware.js";

if ((process.env.JWT_SECRET?.length || 0) < 32)
  throw Error("Set a fresh JWT_SECRET (at least 32 random bytes).");
const app = express();
const origins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((s) => new URL(s.trim()).origin);
if (process.env.TRUST_PROXY_HOPS)
  app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS));
app.use(helmet(), cors({ origin: origins, credentials: true }), cookieParser());
app.get("/health", (req, res) =>
  res.sendStatus(mongoose.connection.readyState === 1 ? 200 : 503),
);
app.use(
  "/api",
  rateLimit({ limit: 600, windowMs: 60000 }),
  express.json({ limit: "512kb" }),
  (req, res, next) => {
    res.set({ "Cache-Control": "private,no-store", "X-Robots-Tag": "noindex" });
    if (mongoose.connection.readyState !== 1) return res.sendStatus(503);
    if (!["GET", "HEAD"].includes(req.method)) {
      if (
        !origins.includes(req.get("Origin")) ||
        (!req.is("application/json") &&
          !req.is("multipart/form-data") &&
          req.method !== "DELETE")
      )
        return res.sendStatus(403);
      const action = req.method + " " + req.path;
      res.on("finish", () => {
        if (req.user && res.statusCode < 400)
          Audit.create({ actor: req.user.id, action }).catch(() =>
            console.error("Audit unavailable"),
          );
      });
    }
    next();
  },
);
app.use("/api/auth", auth);
app.post(
  "/api/contacts",
  rateLimit({
    windowMs: 900000,
    limit: 5,
    message: { message: "Please try again in 15 minutes." },
  }),
);
app.use("/api/contacts", contacts);
app.use("/api", uploads, portfolio);
// Legacy records are only visible to the administrator for review.
for (const [route, model] of Object.entries({
  projects: "project",
  settings: "setting",
  skills: "skill",
  experiences: "experience",
  services: "service",
  blogs: "blog",
  testimonials: "testimonial",
  education: "education",
  achievements: "achievement",
})) {
  app.use(
    "/api/" + route,
    protect,
    (await import(`./routes/${model}Routes.js`)).default,
  );
}
app.use((err, req, res, next) => {
  const status = err.code === "LIMIT_FILE_SIZE" ? 413 : err.status || 500;
  res
    .status(status)
    .json({
      message:
        status === 413
          ? "File or request too large."
          : "Request failed. Please retry.",
    });
});
await mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 8000,
});
await initialize();
app.listen(Number(process.env.PORT || 5000), () =>
  console.log("Bio API ready"),
);
const tick = () => sync().catch(() => console.error("Sync unavailable"));
tick();
setInterval(tick, 3600000).unref();
