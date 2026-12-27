import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    subject: String,
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
);

contactSchema.index({ createdAt: -1 });
const Contact = mongoose.model("Contact", contactSchema);
export default Contact;
