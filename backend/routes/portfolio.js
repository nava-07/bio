import { Router } from "express";
import rateLimit from "express-rate-limit";
import { askPortfolio, parseQuestion } from "../assistant.js";
import mongoose from "mongoose";
import { protect } from "../middleware/authMiddleware.js";
import { Media } from "./uploadRoutes.js";
import {
  initial,
  publish,
  validate,
  templates,
  backgroundLimits,
  withBackground,
} from "../content.js";
import { collect } from "../github.js";
import snapshot from "../snapshot.json" with { type: "json" };

const router = Router();
const State = mongoose.model(
  "Portfolio",
  new mongoose.Schema({
    _id: String,
    value: Object,
    date: Date,
    error: String,
    lease: Date,
  }),
);
export const Audit = mongoose.model(
  "Audit",
  new mongoose.Schema({
    actor: String,
    action: String,
    date: { type: Date, default: Date.now, index: true },
  }),
);
const now = () => new Date();
const save = (key, value) =>
  State.updateOne(
    { _id: key },
    { $set: { value, date: now() } },
    { upsert: true },
  );
const state = (key) => State.findById(key).lean();
export async function initialize() {
  for (const [key, value] of Object.entries({
    published: initial,
    github: snapshot,
  })) {
    await State.updateOne(
      { _id: key },
      {
        $setOnInsert: {
          value,
          date: key === "github" ? new Date(snapshot.syncedAt) : now(),
        },
      },
      { upsert: true },
    );
  }
}
export async function sync(force = false) {
  const time = Date.now();
  const lock = await State.findOneAndUpdate(
    {
      _id: "github",
      $or: [{ lease: null }, { lease: { $lt: now() } }],
      ...(force ? {} : { date: { $lt: new Date(time - 86400000) } }),
    },
    { $set: { lease: new Date(time + 900000) } },
    { returnDocument: "after" },
  );
  if (!lock) return false;
  try {
    const value = await collect(lock.value);
    const result = await State.updateOne(
      { _id: "github", lease: lock.lease },
      { $set: { value, date: now(), error: "", lease: null } },
    );
    return result.modifiedCount === 1;
  } catch (e) {
    await State.updateOne(
      { _id: "github", lease: lock.lease },
      {
        $set: {
          error: e.message.startsWith("GitHub")
            ? e.message
            : "GitHub unavailable. Last good snapshot retained.",
          lease: null,
        },
      },
    );
    return false;
  }
}
async function published(project) {
  const [live, git] = await Promise.all([state("published"), state("github")]);
  return publish(live.value, git.value, project);
}
router.get("/portfolio", async (req, res) => {
  res.json(await published(req.query.project));
});
router.post(
  "/assistant",
  rateLimit({ windowMs: 60000, limit: 8 }),
  async (req, res) => {
    const query = parseQuestion(req.body);
    if (!query) return res.sendStatus(400);
    const data = await published();
    if (!data.profile.assistant) return res.sendStatus(404);
    const answer = await askPortfolio(data, query).catch(() => null);
    res.json({ answer });
  },
);
router.use("/studio", protect);
router.get("/studio", async (req, res) => {
  const [live, draft, git, logs] = await Promise.all([
    state("published"),
    state("draft"),
    state("github"),
    Audit.find().sort({ date: -1 }).limit(30),
  ]);
  res.json({
    live: withBackground(live.value),
    draft: withBackground(draft?.value || live.value),
    backgroundLimits,
    templates,
    updated: live.date,
    snapshot: {
      ...git.value,
      // Start from the same normalized defaults as the public gallery.
      repos: publish(initial, git.value).projects,
    },
    error: git.error,
    busy: git.lease > now(),
    logs,
  });
});
router.post("/studio/sync", async (req, res) => {
  if (!(await sync(true)))
    return res
      .status(503)
      .json({ message: "Sync busy or unavailable. Check sync status." });
  res.json({ message: "Synchronized." });
});
router.post("/studio/:mode", async (req, res) => {
  const { mode } = req.params;
  if (!["draft", "preview", "publish"].includes(mode))
    return res.sendStatus(404);
  let content;
  try {
    content = validate(req.body);
    for (const { pdfUrl } of [...content.resumes, ...content.certifications]) {
      if (
        pdfUrl &&
        (!pdfUrl.startsWith("/api/media/") ||
          !(await Media.exists({
            _id: pdfUrl.split("/").pop(),
            mime: "application/pdf",
          })))
      )
        throw Error("Upload a PDF through the file picker.");
    }
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
  if (mode === "preview")
    return res.json(publish(content, (await state("github")).value));
  await save("draft", content);
  if (mode === "publish") await save("published", content);
  res.json({ message: mode === "publish" ? "Published." : "Draft saved." });
});
export default router;
