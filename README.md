# Roam Power Pane Zoom

**Big text where you write, small text where you look things up. Zoom the main page and the sidebars separately, with − and + right in the top bar.**

![Roam Power Pane Zoom](https://raw.githubusercontent.com/dragonforce2010/roam-power-pane-zoom/main/docs/media/market.gif)

- 🔍 **Two zooms, not one.** The browser zooms everything; this zooms the pane you mean.
- 🎛️ **Presets for writing, reading and dense notes.**
- 💻 **Remembers each device,** so your laptop and your monitor can differ.

▶ **[Watch the demo on YouTube](https://youtu.be/4cN6sGxDxw4)** · [All 10 Roam Power plugins in 50 seconds](https://youtu.be/i9vgICCSAX0)

[简体中文说明](https://github.com/dragonforce2010/roam-power-pane-zoom/blob/main/README.zh-CN.md)

## The details

- **Asked for twice in the Roam community.** Browser zoom and theme font sizes are global; this is per pane.
- **Controls where you look.** `− 110% +` in the top bar for the page and above the right sidebar for the sidebar; click the number to reset.
- **Per device.** A laptop and a big monitor need different sizes, so zoom is remembered per device (sync is optional).
- **Safe by design.** Text-only mode keeps layout and popups exactly where Roam puts them; zoom pauses in the PDF reader.

## Install

1. In Roam, open **Roam Depot** from the left sidebar.
2. Search for **Roam Power Pane Zoom** and click **Install**.
3. Settings live under **Settings → Roam Power Pane Zoom**.

## Using it

1. Use `−` / `+` in the top bar (main page) and above the right sidebar.
2. Open the ▾ menu for presets: Writing, Reading, Dense; or reset all.

![Roam Power Pane Zoom](https://raw.githubusercontent.com/dragonforce2010/roam-power-pane-zoom/main/docs/media/hero.png)

## Commands

- Pane Zoom: Main page / Right sidebar / Left sidebar — Zoom in / out / reset
- Pane Zoom: Reset all panes
- Pane Zoom: Preset — Writing / Reading / Dense

## Settings

- Zoom style: whole pane / text only
- Step: 10% / 5%
- Same zoom on all devices
- Top-bar and sidebar controls
- Language

## Privacy and data

Pure CSS; reads and writes no notes.

## Known limitations

- Zoom multiplies with browser zoom and your theme's font size.

## Quality

Built with Roam's own React and Blueprint (no bundled UI framework), English and 简体中文 interface, light and dark themes. Everything it adds is removed when you disable it. Tested with unit tests and an end-to-end suite in a real Roam graph.

## License

MIT © 2026 Michael Zhang (dragonforce2010)
