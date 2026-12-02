/**
 * Pane zoom levels and the stylesheet they produce.
 * "zoom" mode scales the whole pane (CSS `zoom`: text, bullets, images, spacing);
 * "text" mode scales only block text and titles, so layout and popup positions stay put.
 */
export type Pane = "main" | "sidebar" | "left";
export type ZoomState = Record<Pane, number>;
export type Mode = "zoom" | "text";

export const MIN = 50;
export const MAX = 200;
export const DEFAULT_STATE: ZoomState = { main: 100, sidebar: 100, left: 100 };

export const PRESETS: Record<"writing" | "reading" | "dense", Partial<ZoomState>> = {
  writing: { main: 125, sidebar: 90 },
  reading: { main: 115, sidebar: 100 },
  dense: { main: 90, sidebar: 85 },
};

export const clamp = (value: number) => Math.min(MAX, Math.max(MIN, Math.round(value)));

export function step(value: number, delta: number, size: number): number {
  const next = delta > 0 ? Math.floor(value / size) * size + size : Math.ceil(value / size) * size - size;
  return clamp(next);
}

export function isZoomState(value: unknown): value is ZoomState {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (["main", "sidebar", "left"] as const).every((k) => typeof v[k] === "number" && v[k] >= MIN && v[k] <= MAX);
}

const TARGETS: Record<Pane, { zoom: string; text: string }> = {
  main: {
    zoom: ".roam-body-main .roam-article",
    text: ".roam-body-main .roam-article .rm-block__input, .roam-body-main .roam-article .rm-title-display, .roam-body-main .roam-article .rm-ref-page-view-title",
  },
  sidebar: {
    zoom: "#roam-right-sidebar-content",
    text: "#roam-right-sidebar-content .rm-block__input, #roam-right-sidebar-content .rm-title-display, #roam-right-sidebar-content .rm-sidebar-window .bp3-text-overflow-ellipsis",
  },
  left: {
    zoom: ".roam-sidebar-container .roam-sidebar-content",
    text: ".roam-sidebar-container .roam-sidebar-content .page, .roam-sidebar-container .starred-pages .page",
  },
};

/** The stylesheet for the current state; empty when everything is at 100%. */
export function zoomCss(state: ZoomState, mode: Mode, pauseMain = false): string {
  const rules: string[] = [];
  for (const pane of ["main", "sidebar", "left"] as const) {
    const value = state[pane];
    if (value === 100 || (pane === "main" && pauseMain)) continue;
    rules.push(`:root.pzm-on ${TARGETS[pane][mode].split(", ").join(`, :root.pzm-on `)} { zoom: ${value / 100}; }`);
  }
  return rules.join("\n");
}
