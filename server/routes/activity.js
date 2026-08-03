const express = require("express");
const Activity = require("../models/Activity");
const { analyzeScreenshot } = require("../services/visionAnalyzer");

const router = express.Router();

// POST /api/activity — receive a screenshot + tab metadata, analyze, persist
router.post("/", async (req, res) => {
  try {
    const { deviceId, url, title, timestamp, screenshot } = req.body;

    if (!deviceId || !url || !screenshot) {
      return res.status(400).json({ error: "deviceId, url, and screenshot are required" });
    }

    const { summary, category } = await analyzeScreenshot({
      screenshotDataUrl: screenshot,
      url,
      title,
    });

    const hostname = (() => {
      try {
        return new URL(url).hostname;
      } catch {
        return undefined;
      }
    })();

    const activity = await Activity.create({
      deviceId,
      url,
      hostname,
      title,
      aiSummary: summary,
      category,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
    });

    // Note: the base64 screenshot itself is intentionally never persisted —
    // only the AI-derived summary/category are stored (see README > Privacy).

    res.status(201).json({
      id: activity._id,
      summary: activity.aiSummary,
      category: activity.category,
    });
  } catch (err) {
    console.error("[POST /api/activity]", err);
    res.status(500).json({ error: "Failed to process activity" });
  }
});

// GET /api/activity/recent?deviceId=...&limit=10
router.get("/recent", async (req, res) => {
  try {
    const { deviceId, limit = 20 } = req.query;
    if (!deviceId) return res.status(400).json({ error: "deviceId is required" });

    const activities = await Activity.find({ deviceId })
      .sort({ timestamp: -1 })
      .limit(Math.min(Number(limit) || 20, 100));

    res.json({ activities });
  } catch (err) {
    console.error("[GET /api/activity/recent]", err);
    res.status(500).json({ error: "Failed to fetch activity" });
  }
});

// GET /api/activity/summary?deviceId=... — quick category breakdown
router.get("/summary", async (req, res) => {
  try {
    const { deviceId } = req.query;
    if (!deviceId) return res.status(400).json({ error: "deviceId is required" });

    const breakdown = await Activity.aggregate([
      { $match: { deviceId } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({ breakdown });
  } catch (err) {
    console.error("[GET /api/activity/summary]", err);
    res.status(500).json({ error: "Failed to compute summary" });
  }
});

module.exports = router;
