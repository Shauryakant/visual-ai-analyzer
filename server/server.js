require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const activityRoutes = require("./routes/activity");

const app = express();

app.use(cors());
// Screenshots are base64 JPEGs — allow a generous body size
app.use(express.json({ limit: "10mb" }));

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api/activity", activityRoutes);

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/visual-ai-agent";

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("[server] connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`[server] listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("[server] failed to start", err);
    process.exit(1);
  }
}

start();
