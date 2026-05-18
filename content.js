const OVERLAY_ID = "yt-dimmer-overlay";
const WRAPPER_ID = "yt-dimmer-wrapper";
const BUTTON_ID = "yt-dimmer-button";
const PANEL_ID = "yt-dimmer-panel";

let currentLevel = 0;

const STYLE = `
  .${OVERLAY_ID} {
    position: absolute;
    inset: 0;
    background: #000;
    opacity: 0;
    pointer-events: none;
    z-index: 10;
    transition: opacity 120ms linear;
  }
  #${WRAPPER_ID} {
    position: relative;
    display: inline-block;
    height: 100%;
    vertical-align: top;
  }
  #${BUTTON_ID} {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 100%;
    padding: 0;
    margin: 0;
    background: transparent;
    border: none;
    cursor: pointer;
    vertical-align: top;
    opacity: 0.9;
  }
  #${BUTTON_ID}:hover { opacity: 1; }
  #${BUTTON_ID} svg {
    width: 24px;
    height: 24px;
    fill: #fff;
    display: block;
  }
  #${PANEL_ID} {
    position: absolute;
    bottom: calc(100% + 24px);
    right: 0;
    background: rgba(28, 28, 28, 0.95);
    border-radius: 4px;
    padding: 10px 12px;
    display: none;
    align-items: center;
    gap: 8px;
    font: 12px/1 "YouTube Sans", Roboto, sans-serif;
    color: #fff;
    white-space: nowrap;
    z-index: 70;
    box-shadow: 0 2px 8px rgba(0,0,0,0.5);
  }
  #${PANEL_ID}.open { display: flex; }
  #${PANEL_ID} input[type="range"] {
    width: 130px;
    accent-color: #f00;
    cursor: pointer;
  }
  #${PANEL_ID} .yt-dimmer-value {
    width: 32px;
    text-align: right;
    color: #ccc;
    font-variant-numeric: tabular-nums;
  }
`;

function injectStyle() {
  if (document.getElementById("yt-dimmer-style")) return;
  const style = document.createElement("style");
  style.id = "yt-dimmer-style";
  style.textContent = STYLE;
  document.head.appendChild(style);
}

function ensureOverlay(player) {
  let overlay = player.querySelector(`.${OVERLAY_ID}`);
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = OVERLAY_ID;
    if (getComputedStyle(player).position === "static") {
      player.style.position = "relative";
    }
    player.insertBefore(overlay, player.firstChild);
  }
  return overlay;
}

function applyDim(level) {
  const opacity = Math.max(0, Math.min(0.9, Number(level) || 0));
  document
    .querySelectorAll(".html5-video-player, #movie_player, ytd-player")
    .forEach((p) => {
      ensureOverlay(p).style.opacity = String(opacity);
    });
}

function updatePanelUI(wrapper) {
  const slider = wrapper.querySelector(`#${PANEL_ID} input`);
  const valueEl = wrapper.querySelector(`#${PANEL_ID} .yt-dimmer-value`);
  if (!slider || !valueEl) return;
  const pct = Math.round(currentLevel * 100);
  slider.value = String(pct);
  valueEl.textContent = `${pct}%`;
}

function buildWrapper() {
  const wrapper = document.createElement("div");
  wrapper.id = WRAPPER_ID;

  const btn = document.createElement("button");
  btn.id = BUTTON_ID;
  btn.className = "ytp-button";
  btn.title = "Dimmer";
  btn.type = "button";
  btn.setAttribute("aria-label", "Dimmer");
  btn.innerHTML = `
    <svg viewBox="0 0 24 24">
      <path d="M14 2c-5.5 0-10 4.5-10 10s4.5 10 10 10c1.6 0 3.1-.4 4.5-1.1C14.9 20.3 12 16.5 12 12s2.9-8.3 6.5-8.9C17.1 2.4 15.6 2 14 2z"/>
    </svg>
  `;

  const panel = document.createElement("div");
  panel.id = PANEL_ID;
  panel.innerHTML = `
    <span>Dim</span>
    <input type="range" min="0" max="90" step="1" value="0" />
    <span class="yt-dimmer-value">0%</span>
  `;

  wrapper.appendChild(btn);
  wrapper.appendChild(panel);

  const slider = panel.querySelector("input");
  const valueEl = panel.querySelector(".yt-dimmer-value");

  const pct = Math.round(currentLevel * 100);
  slider.value = String(pct);
  valueEl.textContent = `${pct}%`;

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    e.preventDefault();
    panel.classList.toggle("open");
  });

  // Prevent YouTube's player keyboard shortcuts / click-to-pause from firing
  // while interacting with the slider.
  ["click", "mousedown", "mouseup", "keydown", "keyup"].forEach((evt) => {
    panel.addEventListener(evt, (e) => e.stopPropagation());
  });

  slider.addEventListener("input", () => {
    const v = Number(slider.value);
    valueEl.textContent = `${v}%`;
    currentLevel = v / 100;
    applyDim(currentLevel);
    chrome.storage.sync.set({ dimLevel: currentLevel });
  });

  document.addEventListener("click", (e) => {
    if (!wrapper.contains(e.target)) panel.classList.remove("open");
  });

  return wrapper;
}

function injectButton() {
  const rightControls = document.querySelector(".ytp-right-controls");
  if (!rightControls) return;
  if (document.getElementById(WRAPPER_ID)) return;
  rightControls.insertBefore(buildWrapper(), rightControls.firstChild);
}

chrome.storage.sync.get({ dimLevel: 0 }, ({ dimLevel }) => {
  currentLevel = dimLevel;
  injectStyle();
  injectButton();
  applyDim(currentLevel);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.dimLevel) {
    currentLevel = changes.dimLevel.newValue;
    applyDim(currentLevel);
    const wrapper = document.getElementById(WRAPPER_ID);
    if (wrapper) updatePanelUI(wrapper);
  }
});

const observer = new MutationObserver(() => {
  injectButton();
  applyDim(currentLevel);
});
observer.observe(document.documentElement, { childList: true, subtree: true });
