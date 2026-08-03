const BACKEND_URL = "https://visual-ai-analyzer.onrender.com";

const toggle = document.getElementById("toggle");
const statusEl = document.getElementById("status");
const activityList = document.getElementById("activityList");
const captureNowBtn = document.getElementById("captureNow");

function renderStatus(enabled) {
  statusEl.textContent = enabled ? "Monitoring is on" : "Monitoring is off";
  toggle.checked = enabled;
}

async function loadStatus() {
  const res = await chrome.runtime.sendMessage({ type: "GET_STATUS" });
  renderStatus(res.enabled);
  return res.deviceId;
}

async function loadRecentActivity(deviceId) {
  try {
    const res = await fetch(`${BACKEND_URL}/api/activity/recent?deviceId=${deviceId}&limit=10`);
    if (!res.ok) throw new Error("bad response");
    const { activities } = await res.json();

    if (!activities || activities.length === 0) {
      activityList.innerHTML = `<li class="empty">No activity yet</li>`;
      return;
    }

    activityList.innerHTML = activities
      .map(
        (a) => `
        <li>
          <span class="category">${a.category || "uncategorized"}</span>
          <span class="summary">${a.aiSummary || "(no summary)"}</span>
          <span class="meta">${new URL(a.url).hostname} · ${new Date(a.timestamp).toLocaleTimeString()}</span>
        </li>`
      )
      .join("");
  } catch (err) {
    activityList.innerHTML = `<li class="empty">Couldn't reach backend</li>`;
  }
}

toggle.addEventListener("change", async () => {
  await chrome.runtime.sendMessage({ type: "SET_MONITORING", enabled: toggle.checked });
  renderStatus(toggle.checked);
});

captureNowBtn.addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "CAPTURE_NOW" });
  const deviceId = await loadStatus();
  setTimeout(() => loadRecentActivity(deviceId), 1500); // give the backend a moment
});

(async () => {
  const deviceId = await loadStatus();
  await loadRecentActivity(deviceId);
})();
