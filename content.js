const OVERLAY_ID = "yt-dimmer-overlay";

function ensureOverlay(player) {
  let overlay = player.querySelector(`#${OVERLAY_ID}`);
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    Object.assign(overlay.style, {
      position: "absolute",
      inset: "0",
      background: "#000",
      opacity: "0",
      pointerEvents: "none",
      zIndex: "10",
      transition: "opacity 120ms linear",
    });
    if (getComputedStyle(player).position === "static") {
      player.style.position = "relative";
    }
    player.appendChild(overlay);
  }
  return overlay;
}

function applyDim(level) {
  const opacity = Math.max(0, Math.min(0.9, Number(level) || 0));
  const players = document.querySelectorAll(
    ".html5-video-player, #movie_player, ytd-player"
  );
  players.forEach((p) => {
    const overlay = ensureOverlay(p);
    overlay.style.opacity = String(opacity);
  });
}

let currentLevel = 0;

chrome.storage.sync.get({ dimLevel: 0 }, ({ dimLevel }) => {
  currentLevel = dimLevel;
  applyDim(currentLevel);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.dimLevel) {
    currentLevel = changes.dimLevel.newValue;
    applyDim(currentLevel);
  }
});

const observer = new MutationObserver(() => applyDim(currentLevel));
observer.observe(document.documentElement, { childList: true, subtree: true });
