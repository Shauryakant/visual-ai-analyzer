# Visual AI Activity Agent 🤖📸

A real-time, privacy-focused activity monitoring system consisting of a **Chrome Extension (Manifest V3)** and an **Express.js + MongoDB backend**. Powered by **Groq AI's Vision LLM (`llama-3.2-11b-vision-preview`)**, it periodically captures tab screenshots, analyzes what the user is actively doing using visual AI, categorizes the activity, and logs structured data to MongoDB.

---

## 📹 Video Walkthrough & Demo

<!-- Embed your video or animated GIF demo below -->
<video src="./demo.mp4" controls width="100%" title="Visual AI Activity Agent Demo Walkthrough"></video>

> 🎥 **Video Demo**: Watch the Chrome Extension and Express + Groq AI backend in action.
> 
> 💡 **Tip to avoid Git file size restrictions**: 
> - **Method A (No Git Bloat)**: Drag and drop your `.mp4` file directly into GitHub's web editor when editing `README.md` online. GitHub uploads it to its CDN assets without increasing your repository clone size!
> - **Method B (Loom / YouTube / Drive)**: Upload to Loom, YouTube, or Google Drive and paste the video link here.
> - **Method C (Compressed GIF / MP4)**: Compress your video clip to < 10 MB (e.g. `demo.mp4` or `demo.gif`) and commit it directly to the repository.

---




## 🌟 Why Visual AI Activity Tracking?

Traditional background activity loggers rely on window titles, tab URLs, or raw keystroke metrics:
- ❌ **Easy to spoof or misinterpret**: A tab titled `GitHub` could be active coding, reading docs, browsing pull requests, or idle.
- ❌ **Lack of context**: URLs don't reveal what is visually happening on screen.

**Visual AI Activity Agent** solves this:
- ✅ **Human-like visual understanding**: Uses Groq's low-latency Vision LLM to inspect the actual visual state of the browser tab.
- ✅ **Automatic Summarization & Classification**: Produces concise 1-sentence action descriptions and assigns standardized category tags (e.g., `coding`, `research`, `social_media`).
- ✅ **Privacy by Design**: Screenshots are analyzed strictly in-memory by Groq AI and **never stored** on disk or in the database.

---

## 🏗️ System Architecture

```
┌────────────────────────────────┐
│   Chrome Extension (MV3)       │
│   - background.js (Alarms)     │
│   - popup.js (React / UI)      │
└───────────────┬────────────────┘
                │
                │ 1. POST /api/activity (screenshot base64 + metadata)
                ▼
┌────────────────────────────────┐
│   Express Backend (Node.js)    │
│   - server.js / routes         │
└───────┬────────────────┬───────┘
        │                │
        │ 2. Analyze     │ 3. Save Summary & Category
        ▼                ▼
┌───────────────┐  ┌───────────────┐
│ Groq AI API   │  │ MongoDB       │
│ (LLaMA 3.2    │  │ (activities   │
│  Vision)      │  │  collection)  │
└───────────────┘  └───────────────┘
```

---

## 📡 API Reference & Tested Endpoints

### 1. Submit Activity Snapshot (`POST /api/activity`)
Sends tab metadata and a JPEG base64 screenshot for visual AI analysis and storage.

- **URL**: `/api/activity`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`

#### Request Body:
```json
{
  "deviceId": "test-device-123",
  "url": "https://github.com",
  "title": "GitHub",
  "timestamp": "2026-08-03T10:00:00.000Z",
  "screenshot": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

#### Response (`201 Created`):
```json
{
  "id": "6a706ff6eaa2aa214ffc2172",
  "summary": "The user is configuring or examining query parameters for an API GET request.",
  "category": "coding"
}
```

---

### 2. Fetch Recent Activities (`GET /api/activity/recent`)
Retrieves a list of recent logged activities for a specific device, sorted by most recent first.

- **URL**: `/api/activity/recent`
- **Method**: `GET`
- **Query Parameters**:
  - `deviceId` *(required)*: Unique identifier for the client device/browser extension.
  - `limit` *(optional)*: Max number of records to return (Default: `20`, Max: `100`).

#### Example Request:
```http
GET /api/activity/recent?deviceId=test-device-123&limit=10
```

#### Response (`200 OK`):
```json
{
  "activities": [
    {
      "_id": "6a706ff6eaa2aa214ffc2172",
      "deviceId": "test-device-123",
      "url": "https://github.com",
      "hostname": "github.com",
      "title": "GitHub",
      "aiSummary": "The user is configuring or examining query parameters for an API GET request.",
      "category": "coding",
      "timestamp": "2026-08-03T10:00:00.000Z",
      "createdAt": "2026-08-03T10:39:50.249Z",
      "updatedAt": "2026-08-03T10:39:50.249Z",
      "__v": 0
    }
  ]
}
```

---

### 3. Activity Category Breakdown (`GET /api/activity/summary`)
Aggregates activity entries by category for dashboard analytics and reporting.

- **URL**: `/api/activity/summary`
- **Method**: `GET`
- **Query Parameters**:
  - `deviceId` *(required)*: Unique identifier for the device.

#### Example Request:
```http
GET /api/activity/summary?deviceId=test-device-123
```

#### Response (`200 OK`):
```json
{
  "breakdown": [
    {
      "_id": "coding",
      "count": 1
    }
  ]
}
```

---

### 4. Health Check (`GET /health`)
Verifies server status.

- **URL**: `/health`
- **Method**: `GET`

#### Response (`200 OK`):
```json
{
  "ok": true
}
```

---

## 🗄️ Database Schema (MongoDB / Mongoose)

The backend stores logs in the `activities` collection using the following schema ([server/models/Activity.js](file:///d:/tb/visual-ai-agent/server/models/Activity.js)):

| Field | Type | Options / Enum | Description |
|---|---|---|---|
| `deviceId` | String | `required`, indexed | Unique device identifier generated by extension |
| `url` | String | `required` | Full URL of the active browser tab |
| `hostname` | String | indexed | Parsed domain name (e.g., `github.com`) |
| `title` | String | — | Page title of the browser tab |
| `aiSummary` | String | — | 1-sentence activity description from Groq LLaMA 3.2 Vision |
| `category` | String | Enum (see list below) | Standardized activity category classification |
| `timestamp` | Date | `required` | Time snapshot was captured |
| `createdAt` | Date | auto | Record creation timestamp |
| `updatedAt` | Date | auto | Record update timestamp |

### Supported Categories:
- `coding`
- `research`
- `social_media`
- `video`
- `communication`
- `shopping`
- `entertainment`
- `productivity`
- `other`

---

## ⚙️ Environment Variables

Configure environment variables in `server/.env`:

```env
PORT=4000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/?visualai=Cluster0
GROQ_API_KEY=gsk_your_groq_api_key_here
```

| Variable | Description | Default |
|---|---|---|
| `PORT` | Port number for Express server | `4000` |
| `MONGODB_URI` | Connection string for MongoDB database | `mongodb://localhost:27017/visual-ai-agent` |
| `GROQ_API_KEY` | API Key for Groq AI Cloud Platform | *(Required)* |

---

## 🔒 Privacy & Data Retention

Screen recording and screenshot monitoring require strict privacy boundaries:
1. **Opt-in control**: Monitoring is turned **OFF by default** in the extension popup.
2. **In-Memory Processing**: Base64 screenshot strings are sent directly to Groq's Vision API in memory and are **never saved to disk or MongoDB**.
3. **Metadata Only Persistence**: Only the text metadata (`url`, `title`, `aiSummary`, `category`, `timestamp`) is written to the database.

---

## 🚀 Setup & Execution Guide

### 1. Start the Backend Server

```bash
cd server
npm install
cp .env.example .env
# Edit .env and set GROQ_API_KEY and MONGODB_URI
npm run dev
```

The local API server will listen at `http://localhost:4000`.

### 🌐 Live Production Deployment
- **Deployed Backend Base URL**: `https://visual-ai-analyzer.onrender.com`
- **Health Check**: `https://visual-ai-analyzer.onrender.com/health`


### 2. Load the Chrome Extension

1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode** (toggle switch in upper right).
3. Click **Load unpacked** and select the `extension/` directory.
4. Open the extension popup, ensure the backend status indicator is active, and toggle monitoring **ON**.
