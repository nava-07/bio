import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protect(req, res, next) {
  try {
    const { sub, sid } = jwt.verify(req.cookies.jwt, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      audience: "bio2",
    });
    if (sid && sub)
      req.user = await User.findOne({
        _id: sub,
        session: sid,
        role: "admin",
        provisioned: true,
      }).select("-password");
  } catch {}
  if (!req.user) return res.status(401).json({ message: "Sign in required." });
  next();
}
export const admin = (req, res, next) =>
  req.user?.role === "admin" ? next() : res.sendStatus(403);
