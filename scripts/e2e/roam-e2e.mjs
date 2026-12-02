// Real-Roam E2E for Pane Zoom (run: scripts/e2e/run.sh pane-zoom). TEST graph only.
const SLUG = "pane-zoom";
const PREFIX = "pzm";
const API = "roamPaneZoom";

export async function run({ page, c, H, mediaDir }) {
  await H.openGraph(page);
  await page.evaluate(() => window.roamAlphaAPI.ui.rightSidebar.close?.());
  await page.waitForTimeout(800);
  await H.lifecycleChecks(page, c, { slug: SLUG, prefix: PREFIX, apiName: API, expectedRoots: 1 });
  await page.evaluate((api) => window[api].reset(), API);

  const demo = await H.demoPage(page, {
    title: "Pane Zoom Demo",
    plugin: "Pane Zoom",
    demo: "zoom main page and sidebar independently",
    blocks: ["Writing with big comfortable text", ["Nested idea one", "Nested idea two"], "Type here to test autocomplete:"],
  });
  await page.evaluate((uid) => window.roamAlphaAPI.ui.mainWindow.openPage({ page: { uid } }), demo.uid);
  await page.waitForTimeout(1500);
  await page.evaluate((uid) => window.roamAlphaAPI.ui.rightSidebar.addWindow({ window: { type: "outline", "block-uid": uid } }), demo.uid);
  await H.waitFor(page, () => !!document.getElementById("roam-right-sidebar-content"), undefined, 8000);
  await page.waitForTimeout(1000);

  const measure = () =>
    page.evaluate(() => {
      const zoomOf = (el) => (el ? getComputedStyle(el).zoom : null);
      return { main: zoomOf(document.querySelector(".roam-body-main .roam-article")), sidebar: zoomOf(document.getElementById("roam-right-sidebar-content")), controls: document.querySelectorAll(".pzm-control").length };
    });
  await page.evaluate((api) => window[api].set("main", 120), API);
  await page.waitForTimeout(400);
  let m = await measure();
  c.check("main page zooms to 120%, sidebar untouched (AC-1)", m.main === "1.2" && (m.sidebar === "1" || m.sidebar === null), m);
  c.check("a control in the top bar and one above the open sidebar", m.controls === 2, m);
  await page.evaluate((api) => window[api].set("sidebar", 80), API);
  await page.waitForTimeout(400);
  m = await measure();
  c.check("sidebar zooms to 80% on its own (AC-2)", m.sidebar === "0.8" && m.main === "1.2", m);
  if (mediaDir) await page.screenshot({ path: `${mediaDir}/e2e-zoomed.png` });

  // AC-5: autocomplete popup next to the caret at 150%.
  await page.evaluate((api) => window[api].set("main", 150), API);
  await page.waitForTimeout(400);
  const target = demo.uids["Type here to test autocomplete:"];
  await page.click(`.roam-article [id$="${target}"]`, { label: "edit block" });
  await H.waitFor(page, () => document.activeElement?.classList.contains("rm-block-input"), undefined, 5000);
  await page.keyboard.press("End");
  await page.keyboard.type(" [[Pane");
  await page.waitForTimeout(1200);
  const popup = await page.evaluate(() => {
    const area = document.activeElement.getBoundingClientRect();
    const box = document.querySelector(".rm-autocomplete__results, .bp3-popover .rm-autocomplete__results, .rm-autocomplete-results")?.getBoundingClientRect();
    return box ? { gapY: Math.round(box.top - area.bottom), dxLeft: Math.round(box.left - area.left), areaRight: Math.round(area.right - area.left) } : null;
  });
  c.check("at 150% the [[ autocomplete opens right under the line being typed (AC-5)", popup && popup.gapY > -40 && popup.gapY < 40 && popup.dxLeft > -40 && popup.dxLeft < popup.areaRight + 40, popup);
  if (mediaDir) await page.screenshot({ path: `${mediaDir}/e2e-autocomplete.png` });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.evaluate((uid) => window.roamAlphaAPI.data.block.update({ block: { uid, string: "Type here to test autocomplete:" } }), target);

  await page.reload({ timeout: 90000 });
  await H.ready(page);
  await H.waitFor(page, (api) => !!window[api], API, 20000);
  await page.waitForTimeout(1500);
  const restored = await page.evaluate((api) => window[api].state(), API);
  c.check("zoom levels survive a reload, stored per device (AC-3)", restored.main === 150 && restored.sidebar === 80, restored);

  await page.evaluate((api) => window[api].reset(), API);
  await page.evaluate(() => window.roamAlphaAPI.ui.rightSidebar.close?.());
  await page.waitForTimeout(800);
  await H.teardownChecks(page, c, { slug: SLUG, prefix: PREFIX, apiName: API, expectedRoots: 1 });
}
