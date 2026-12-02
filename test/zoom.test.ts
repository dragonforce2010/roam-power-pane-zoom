import { beforeEach, describe, expect, it } from "vitest";
import { initialState, readLocal, writeLocal } from "../src/storage";
import { clamp, isZoomState, step, zoomCss } from "../src/zoom";

describe("zoom levels", () => {
  it("steps to the grid and clamps to 50–200%", () => {
    expect(step(100, 1, 10)).toBe(110);
    expect(step(105, 1, 10)).toBe(110);
    expect(step(105, -1, 10)).toBe(100);
    expect(step(100, -1, 5)).toBe(95);
    expect(step(200, 1, 10)).toBe(200);
    expect(step(50, -1, 10)).toBe(50);
    expect(clamp(12)).toBe(50);
  });

  it("validates stored state", () => {
    expect(isZoomState({ main: 120, sidebar: 90, left: 100 })).toBe(true);
    expect(isZoomState({ main: 500, sidebar: 90, left: 100 })).toBe(false);
    expect(isZoomState(null)).toBe(false);
  });
});

describe("stylesheet (AC-1, AC-2, AC-6, AC-8)", () => {
  it("emits nothing at 100% and scopes every rule under :root.pzm-on", () => {
    expect(zoomCss({ main: 100, sidebar: 100, left: 100 }, "zoom")).toBe("");
    const css = zoomCss({ main: 120, sidebar: 80, left: 100 }, "zoom");
    expect(css).toBe(":root.pzm-on .roam-body-main .roam-article { zoom: 1.2; }\n:root.pzm-on #roam-right-sidebar-content { zoom: 0.8; }");
  });

  it("text mode targets block text and titles only", () => {
    const css = zoomCss({ main: 150, sidebar: 100, left: 100 }, "text");
    expect(css).toContain(":root.pzm-on .roam-body-main .roam-article .rm-block__input");
    expect(css).not.toContain(".roam-article { zoom");
  });

  it("pauses the main pane (PDF view) while keeping the sidebar zoom", () => {
    expect(zoomCss({ main: 130, sidebar: 90, left: 100 }, "zoom", true)).toBe(":root.pzm-on #roam-right-sidebar-content { zoom: 0.9; }");
  });
});

describe("per-device storage (AC-7)", () => {
  beforeEach(() => localStorage.clear());
  it("round-trips per graph and ignores junk", () => {
    writeLocal("g1", { main: 120, sidebar: 90, left: 100 });
    expect(readLocal("g1")).toEqual({ main: 120, sidebar: 90, left: 100 });
    expect(readLocal("g2")).toBeNull();
    localStorage.setItem("pzm:g3", "{bad json");
    expect(readLocal("g3")).toBeNull();
    expect(initialState(null)).toEqual({ main: 100, sidebar: 100, left: 100 });
  });
});
