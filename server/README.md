# Backend setup

```bash
cd server
npm install
cp .env.example .env   # fill in MONGODB_URI and ANTHROPIC_API_KEY
npm run dev            # or: npm start
```

The server listens on `http://localhost:4000` by default.

## Endpoints

| Method | Path                    | Description                                   |
|--------|--------------------------|------------------------------------------------|
| POST   | `/api/activity`          | Submit a screenshot + tab metadata for analysis |
| GET    | `/api/activity/recent`   | Fetch recent activity for a `deviceId`          |
| GET    | `/api/activity/summary`  | Category breakdown for a `deviceId`             |
| GET    | `/health`                | Health check                                    |

## Notes

- Requires a MongoDB instance (local `mongod` or a hosted URI, e.g. MongoDB Atlas free tier).
- Requires an `ANTHROPIC_API_KEY` for the vision analysis step (`services/visionAnalyzer.js`).
- Screenshots are analyzed and then discarded — only the AI-generated summary
  and category are written to the database.
