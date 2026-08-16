import { Router } from "express";
import Application from "../models/Application.js";
import requireAuth from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

// List all applications for the logged-in user
router.get("/", async (req, res) => {
  const apps = await Application.find({ owner: req.userId }).sort({ createdAt: 1 });
  res.json(apps);
});

// Create
router.post("/", async (req, res) => {
  const { company, source, role, ctc, priority, eligibility, stage, nextAction, nextDate, notes } = req.body;
  if (!company || !company.trim()) {
    return res.status(400).json({ error: "Company name is required." });
  }
  const app = await Application.create({
    owner: req.userId, company, source, role, ctc, priority, eligibility, stage, nextAction, nextDate, notes,
  });
  res.status(201).json(app);
});

// Update (partial)
router.patch("/:id", async (req, res) => {
  const app = await Application.findOneAndUpdate(
    { _id: req.params.id, owner: req.userId },
    { $set: req.body },
    { new: true }
  );
  if (!app) return res.status(404).json({ error: "Not found." });
  res.json(app);
});

// Delete
router.delete("/:id", async (req, res) => {
  const result = await Application.deleteOne({ _id: req.params.id, owner: req.userId });
  if (result.deletedCount === 0) return res.status(404).json({ error: "Not found." });
  res.status(204).end();
});

export default router;
