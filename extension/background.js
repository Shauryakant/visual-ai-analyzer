// background.js — MV3 service worker
//
// Responsibilities:
//   1. Maintain the on/off monitoring state (persisted in chrome.storage.local)
//   2. On a fixed interval, capture a screenshot of the active tab
//   3. Attach tab metadata (url, title) and a device id
//   4. POST the payload to the backend for AI analysis + storage

const BACKEND_URL = "http://localhost:4000"; // change to your deployed backend
const CAPTURE_INTERVAL_MINUTES = 1; // chrome.alarms minimum granularity is 1 min
const ALARM_NAME = "visual-ai-capture";

// ---- Device id: a stable per-install identifier ----
async function getDeviceId() {
  const { deviceId } = await chrome.storage.local.get("deviceId");
  if (deviceId) return deviceId;
  const newId = crypto.randomUUID();
  await chrome.storage.local.set({ deviceId: newId });
  return newId;
}

// ---- Monitoring toggle ----
async function isMonitoringEnabled() {
  const { monitoringEnabled } = await chrome.storage.local.get("monitoringEnabled");
  return Boolean(monitoringEnabled);
}

async function setMonitoringEnabled(enabled) {
  await chrome.storage.local.set({ monitoringEnabled: enabled });
  if (enabled) {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: CAPTURE_INTERVAL_MINUTES });
  } else {
    chrome.alarms.clear(ALARM_NAME);
  }
}

// ---- Core capture + upload ----
async function captureAndSend() {
  try {
    const enabled = await isMonitoringEnabled();
    if (!enabled) return;

    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!activeTab || !activeTab.windowId) return;

    // Skip chrome:// and extension pages — they can't be captured and aren't useful
    if (!activeTab.url || activeTab.url.startsWith("chrome://")) return;

    const screenshotDataUrl = await chrome.tabs.captureVisibleTab(activeTab.windowId, {
      format: "jpeg",
      quality: 60,
    });

    const deviceId = await getDeviceId();

    const payload = {
      deviceId,
      url: activeTab.url,
      title: activeTab.title,
      timestamp: new Date().toISOString(),
      screenshot: screenshotDataUrl, // base64 data URL, e.g. "data:image/jpeg;base64,..."
    };

    const res = await fetch(`${BACKEND_URL}/api/activity`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      console.warn("[VisualAIAgent] backend responded with", res.status);
    }
  } catch (err) {
    // Fail silently in production; log for now during development
    console.error("[VisualAIAgent] capture failed", err);
  }
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) captureAndSend();
});

// Re-arm the alarm on browser startup if monitoring was left enabled
chrome.runtime.onStartup.addListener(async () => {
  if (await isMonitoringEnabled()) {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: CAPTURE_INTERVAL_MINUTES });
  }
});

// Message bridge for the popup UI
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    if (message.type === "GET_STATUS") {
      sendResponse({ enabled: await isMonitoringEnabled(), deviceId: await getDeviceId() });
    } else if (message.type === "SET_MONITORING") {
      await setMonitoringEnabled(message.enabled);
      sendResponse({ ok: true });
    } else if (message.type === "CAPTURE_NOW") {
      await captureAndSend();
      sendResponse({ ok: true });
    }
  })();
  return true; // keep the message channel open for the async response
});
