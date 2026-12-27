import { Router } from "express";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";
const router = Router();
const cookie = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
router.post(
  "/login",
  rateLimit({
    windowMs: 900000,
    limit: 6,
    message: { message: "Too many attempts. Try again in 15 minutes." },
  }),
  async (req, res) => {
    const { email, password } = req.body || {};
    const user =
      typeof email === "string" &&
      (await User.findOne({
        email: email.trim().toLowerCase(),
        role: "admin",
        provisioned: true,
      }));
    if (
      !user ||
      typeof password !== "string" ||
      Buffer.byteLength(password) > 72 ||
      !(await user.matchPassword(password))
    )
      return res.status(401).json({ message: "Invalid email or password." });
    user.session = randomUUID();
    await user.save();
    req.user = user;
    const token = jwt.sign(
      { sub: user.id, sid: user.session },
      process.env.JWT_SECRET,
      { audience: "bio2", expiresIn: "2h" },
    );
    res
      .cookie("jwt", token, { ...cookie, maxAge: 7200000 })
      .json({ name: user.name });
  },
);
router.get("/profile", protect, (req, res) =>
  res.json({ name: req.user.name, email: req.user.email }),
);
router.post("/logout", protect, async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $unset: { session: 1 } });
  res.clearCookie("jwt", cookie).json({ message: "Signed out." });
});
export default router;
