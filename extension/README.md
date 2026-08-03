# Extension setup

1. Open `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked** and select this `extension/` folder
4. Pin the extension and click its icon to open the popup
5. Toggle monitoring on — make sure the backend (`server/`) is running first

By default the extension talks to `http://localhost:4000`. Change
`BACKEND_URL` at the top of `background.js` and `popup.js` if your backend is
deployed elsewhere.

## How capture works

- `chrome.alarms` fires once a minute while monitoring is on
- `chrome.tabs.captureVisibleTab` grabs a JPEG screenshot of the active tab
- The screenshot + tab URL/title/timestamp are POSTed to `/api/activity`
- The popup polls `/api/activity/recent` to show the latest AI-generated
  summaries
