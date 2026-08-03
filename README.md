# Visual AI Activity Agent

A Chrome extension that periodically captures screenshots of the active browser
tab, sends them to a backend service for AI-based visual analysis, and logs a
structured record of user activity to a MongoDB database.

## Why

Traditional activity trackers rely on window titles or keystroke counts, which
are easy to game and don't capture *what the user is actually doing*. This
agent uses a vision-capable LLM to look at the screen the way a human would,
producing a short natural-language summary and a category label for each
snapshot (e.g. "coding", "research", "social media", "video call").

## Architecture

```
┌─────────────────────┐        screenshot + tab metadata        ┌────────────────────┐
│  Chrome Extension    │ ───────────────────────────────────▶  │   Express Backend   │
│  (Manifest V3)       │                                         │                    │
│  - background.js     │  ◀─────────────────────────────────── │  /api/activity      │
│    (alarms, capture) │        recent activity (for popup)      │  vision analysis    │
│  - popup.js (React)  │                                         │  MongoDB storage    │
└──────────────────────┘                                         └─────────┬──────────┘
                                                                             │
                                                                    ┌────────▼─────────┐
                                                                    │  Anthropic API    │
                                                                    │  (vision model)   │
                                                                    └───────────────────┘
                                                                             │
                                                                    ┌────────▼─────────┐
                                                                    │     MongoDB       │
                                                                    │  activities coll. │
                                                                    └───────────────────┘
```

## Components

- **`extension/`** — Manifest V3 Chrome extension. Captures a screenshot of the
  active tab on a fixed interval (via `chrome.alarms`), grabs tab metadata
  (URL, title), and POSTs it to the backend. A popup shows monitoring status
  and the most recent logged activities.
- **`server/`** — Node/Express API. Receives screenshots, sends them to an
  Anthropic vision model for a one-line description + category, and persists
  the result in MongoDB.

## Privacy & consent

Screen monitoring is sensitive. This project assumes:
- The user explicitly installs and enables the extension (opt-in toggle in
  the popup, off by default).
- Screenshots are only sent while monitoring is toggled on.
- No screenshot images are stored permanently — only the AI-generated summary,
  category, URL, and timestamp are persisted. The base64 image is discarded
  after analysis.

## Setup

See `server/README.md` and `extension/README.md` for component-specific setup.

## Tech stack

- Chrome Extension: Manifest V3, vanilla JS + React popup
- Backend: Node.js, Express, Mongoose
- Database: MongoDB
- Vision AI: Anthropic Claude API (image understanding)
