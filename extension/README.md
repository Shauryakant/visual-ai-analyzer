# Visual AI Activity Agent — Chrome Extension 🧩

Manifest V3 Chrome extension that captures browser tab screenshots at regular intervals and submits them to the Express backend for Groq AI visual classification.

---

## 📹 Video Walkthrough & Demo

<!-- Embed your video or animated GIF demo below -->
<video src="../demo.mp4" controls width="100%" title="Visual AI Activity Agent Extension Demo"></video>

> 🎥 **Video Demo**: Watch the Chrome Extension and Express + Groq AI backend working together.
> 
> 💡 **Tip for GitHub**: You can drag and drop your `.mp4` video directly into GitHub's web editor when editing this README online. GitHub uploads it to its CDN assets without increasing your git repository clone size!
>
> 📖 **Full Project & Backend Documentation**:
> - [Root README (Full System Overview)](../README.md)
> - [Server README (Backend API Specifications)](../server/README.md)

---

## 🚀 Installation & Setup

1. Open Google Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode** via the toggle switch in the top-right corner.
3. Click **Load unpacked** and select this `extension/` directory.
4. Pin the **Visual AI Activity Agent** icon to your Chrome toolbar.
5. Click the extension popup icon to configure and toggle monitoring **ON**.

---

## ⚡ Configuration & Deployed Backend

The extension is configured by default to communicate with the live production backend:

- **Production Backend**: `https://visual-ai-analyzer.onrender.com`

If running the backend locally or deploying to a custom server URL, update the `BACKEND_URL` constant at the top of:
- `background.js`
- `popup.js`

```javascript
const BACKEND_URL = "https://visual-ai-analyzer.onrender.com";
```

---

## ⚙️ How It Works

1. **Scheduled Alarms**: Uses `chrome.alarms` to fire a periodic capture task (every 1 minute when enabled).
2. **Active Tab Capture**: Executes `chrome.tabs.captureVisibleTab` to capture a JPEG screenshot of the currently active tab.
3. **Tab Metadata Extraction**: Grabs active tab URL and title.
4. **Backend Transmission**: Sends an HTTP `POST` request to `https://visual-ai-analyzer.onrender.com/api/activity` containing tab URL, title, timestamp, device identifier, and base64 screenshot.
5. **Real-time Popup UI**: The popup polls `GET /api/activity/recent` and `GET /api/activity/summary` from Render to display live activity logs and category stats.

---

## 📦 Distribution

For portfolio or assignment evaluation, publishing to the Chrome Web Store is not required. Reviewers can easily test the extension in ~30 seconds by following the "Load unpacked" steps documented above via `chrome://extensions`. Publishing to the Chrome Web Store is a separate, optional process involving a one-time $5 developer registration fee and Google review, which can be completed later if public distribution is desired.
