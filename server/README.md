# Visual AI Activity Agent — Backend Server 🚀

Express.js backend service that handles screenshot visual analysis via **Groq AI's LLaMA 3.2 Vision Model** and stores activity logs in **MongoDB**.

---

## 🛠️ Quick Start

```bash
# 1. Navigate to server directory
cd server

# 2. Install dependencies
npm install

# 3. Setup environment configuration
cp .env.example .env

# 4. Update GROQ_API_KEY and MONGODB_URI in .env
# GROQ_API_KEY=gsk_...
# MONGODB_URI=mongodb://localhost:27017/visual-ai-agent

# 5. Run development server (with nodemon)
npm run dev
```

Server starts at `http://localhost:4000` by default.

### 🌐 Live Production Deployment
- **Deployed Backend URL**: `https://visual-ai-analyzer.onrender.com`
- **Health Check**: `https://visual-ai-analyzer.onrender.com/health`


---

## 📌 API Endpoints Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/activity` | Analyze screenshot via Groq Vision API and log activity record |
| `GET` | `/api/activity/recent` | Fetch recent activity log entries for a given `deviceId` |
| `GET` | `/api/activity/summary` | Get aggregated category count breakdown for a `deviceId` |
| `GET` | `/health` | Server health check endpoint |

---

## 📖 Detailed API Specification & Payload Examples

### `POST /api/activity`

Receives tab metadata and base64 screenshot image. Invokes Groq's Vision LLM (`llama-3.2-11b-vision-preview`) to generate a 1-sentence action summary and category.

#### Request Headers
```
Content-Type: application/json
```

#### Request Body
```json
{
  "deviceId": "test-device-123",
  "url": "https://github.com",
  "title": "GitHub",
  "timestamp": "2026-08-03T10:00:00.000Z",
  "screenshot": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
}
```

#### Response (`201 Created`)
```json
{
  "id": "6a706ff6eaa2aa214ffc2172",
  "summary": "The user is configuring or examining query parameters for an API GET request.",
  "category": "coding"
}
```

---

### `GET /api/activity/recent`

Retrieves activity logs sorted by `timestamp` in descending order.

#### Query Parameters
- `deviceId` *(required, string)*: Device identifier.
- `limit` *(optional, integer)*: Maximum records to return (Default: `20`, Max: `100`).

#### Example Request
```bash
curl "http://localhost:4000/api/activity/recent?deviceId=test-device-123&limit=5"
```

#### Response (`200 OK`)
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

### `GET /api/activity/summary`

Computes a MongoDB aggregation of activities grouped by category.

#### Query Parameters
- `deviceId` *(required, string)*: Device identifier.

#### Example Request
```bash
curl "http://localhost:4000/api/activity/summary?deviceId=test-device-123"
```

#### Response (`200 OK`)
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

### `GET /health`

#### Response (`200 OK`)
```json
{
  "ok": true
}
```

---

## 🧠 Vision Analyzer (`services/visionAnalyzer.js`)

The vision analyzer service integrates with the `groq-sdk` npm package.

- **Model**: `llama-3.2-11b-vision-preview`
- **Output Format**: Enforced JSON object (`response_format: { type: "json_object" }`).
- **Prompt Structure**:
  Sends page title, page URL, and the base64 screenshot data URL, requesting a JSON response containing `summary` and `category`.

```js
const Groq = require("groq-sdk");
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
```

---

## 🗃️ MongoDB Collection Structure

- **Database**: Defined by `MONGODB_URI`
- **Collection**: `activities`
- **Indexed Fields**: `{ deviceId: 1 }`, `{ hostname: 1 }`, compound index `{ deviceId: 1, timestamp: -1 }`
