# YouTube Dimmer

Tiny Chrome extension. Adds a moon button to the YouTube player bar that dims the video. That's it.

## Install

1. `chrome://extensions`
2. Turn on Developer mode
3. Load unpacked → pick this folder

Refresh YouTube. Moon icon shows up next to the CC / settings buttons.

## Use

Click the moon, drag the slider. 0–100%. Dims just the video, not the controls.

Setting saves and syncs across tabs.

## Files

- `manifest.json` — MV3 manifest
- `content.js` — does everything: injects the button, the slider, dims the video
