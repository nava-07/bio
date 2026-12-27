import { Router } from "express";
import multer from "multer";
import mongoose from "mongoose";
import { PDFDocument } from "pdf-lib";
import { protect } from "../middleware/authMiddleware.js";

export const Media = mongoose.model(
  "Media",
  new mongoose.Schema({ mime: String, file: Buffer }, { timestamps: true }),
);
const router = Router();
const upload = multer({
  limits: { files: 1, fileSize: 4 * 1024 * 1024, fields: 2 },
});
router.post("/upload", protect, upload.single("image"), async (req, res) => {
  const { buffer: b, mimetype: mime } = req.file || {};
  const signatures = {
    "image/jpeg": "ffd8ff",
    "image/png": "89504e470d0a1a0a",
    "image/webp": "52494646",
    "application/pdf": "255044462d",
  };
  if (
    !b ||
    !Object.hasOwn(signatures, mime) ||
    !b.subarray(0, 8).toString("hex").startsWith(signatures[mime]) ||
    (mime === "image/webp" && b.toString("ascii", 8, 12) !== "WEBP")
  )
    return res
      .status(400)
      .json({ message: "Upload a JPEG, PNG, WebP or PDF under 4 MB." });
  if (mime === "application/pdf") {
    try {
      const pdf = await PDFDocument.load(b);
      if (
        !pdf.getPageCount() ||
        /\/(?:JavaScript|JS|Launch|OpenAction|EmbeddedFiles|AA)\b/.test(
          pdf.context
            .enumerateIndirectObjects()
            .map(([, v]) => v.toString())
            .join(" "),
        )
      )
        throw Error();
    } catch {
      return res
        .status(400)
        .json({ message: "Use a plain, unencrypted PDF without actions." });
    }
  }
  const media = await Media.create({ mime, file: b });
  res.send(`/api/media/${media.id}`);
});
router.get(
  "/media/:id",
  async (req, res, next) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id))
      return res.sendStatus(404);
    const live = await mongoose.model("Portfolio").findById("published").lean();
    if (live?.value) {
      const { resumes, ...rest } = live.value;
      const paths = JSON.stringify({ ...rest, resume: resumes[0] });
      if (paths.includes("/api/media/" + req.params.id)) return next();
    }
    return protect(req, res, next);
  },
  async (req, res) => {
    const file = await Media.findById(req.params.id);
    if (!file) return res.sendStatus(404);
    res
      .set({
        "Content-Type": file.mime,
        "Content-Disposition": `${req.query.download ? "attachment" : "inline"}; filename="Navaneeth.${file.mime.split("/")[1]}"`,
        "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'",
        "Cache-Control": "private,no-store",
      })
      .send(file.file);
  },
);
export default router;
