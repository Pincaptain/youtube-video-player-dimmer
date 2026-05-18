const slider = document.getElementById("slider");
const value = document.getElementById("value");

function render(pct) {
  value.textContent = `${pct}%`;
}

chrome.storage.sync.get({ dimLevel: 0 }, ({ dimLevel }) => {
  const pct = Math.round(dimLevel * 100);
  slider.value = String(pct);
  render(pct);
});

slider.addEventListener("input", () => {
  const pct = Number(slider.value);
  render(pct);
  chrome.storage.sync.set({ dimLevel: pct / 100 });
});
