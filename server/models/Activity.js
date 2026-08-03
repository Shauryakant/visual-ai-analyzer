const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, index: true },
    url: { type: String, required: true },
    hostname: { type: String, index: true },
    title: { type: String },
    aiSummary: { type: String }, // one-line natural language description from the vision model
    category: {
      type: String,
      enum: [
        "coding",
        "research",
        "social_media",
        "video",
        "communication",
        "shopping",
        "entertainment",
        "productivity",
        "other",
      ],
      default: "other",
    },
    timestamp: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

// Most queries are "recent N activities for a device"
activitySchema.index({ deviceId: 1, timestamp: -1 });

module.exports = mongoose.model("Activity", activitySchema);
