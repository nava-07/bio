import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase(),
  password = process.env.ADMIN_PASSWORD;
if (
  !email ||
  !password ||
  password.length < 16 ||
  Buffer.byteLength(password) > 72
)
  throw Error(
    "Provide ADMIN_EMAIL and a new password (16 characters minimum, 72 bytes maximum).",
  );
await mongoose.connect(process.env.MONGO_URI);
try {
  const user = (await User.findOne({ email })) || new User({ email });
  Object.assign(user, {
    password,
    name: "Navaneeth P",
    role: "admin",
    provisioned: true,
    session: undefined,
  });
  await user.save();
  console.log("Administrator provisioned.");
} finally {
  await mongoose.disconnect();
}
