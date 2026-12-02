import { act } from "react-dom/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import extension from "../src/index";
import { fakeRoam, flush, resetDom, roamShell } from "./shared/fake-roam";

beforeEach(() => {
  resetDom();
  roamShell();
  localStorage.clear();
});
afterEach(() => extension.onunload());

const zoomStyle = () => document.getElementById("pzm-zoom")?.textContent ?? "";
const api = () => (window as unknown as { roamPaneZoom: { set: (p: string, v: number) => void; state: () => Record<string, number> } }).roamPaneZoom;

describe("pane zoom", () => {
  it("mounts one top-bar control and one sidebar control, even when loaded twice", async () => {
    const roam = fakeRoam();
    await act(async () => {
      extension.onload(roam.args);
      extension.onload(roam.args);
      await flush();
    });
    expect(document.querySelectorAll(".pzm-control--main")).toHaveLength(1);
    expect(document.querySelectorAll(".pzm-control--sidebar")).toHaveLength(1);
    expect(document.querySelector(".pzm-sidebar-host")!.nextElementSibling!.id).toBe("roam-right-sidebar-content");
    expect(roam.stored.size).toBe(0);
  });

  it("zooms only the chosen pane and saves per device, not in settings (AC-1, AC-2, AC-7)", async () => {
    const roam = fakeRoam();
    await act(async () => {
      extension.onload(roam.args);
      await flush();
    });
    await act(async () => {
      (document.querySelector("[aria-label='Main page: Zoom in']") as HTMLButtonElement).click();
      await flush();
    });
    expect(zoomStyle()).toBe(":root.pzm-on .roam-body-main .roam-article { zoom: 1.1; }");
    expect(document.documentElement.classList.contains("pzm-on")).toBe(true);
    expect(document.querySelector(".pzm-control--main .pzm-value")!.textContent).toBe("110%");
    api().set("sidebar", 80);
    expect(zoomStyle()).toContain("#roam-right-sidebar-content { zoom: 0.8; }");
    expect(JSON.parse(localStorage.getItem("pzm:test")!)).toEqual({ main: 110, sidebar: 80, left: 100 });
    expect(roam.stored.size).toBe(0);
  });

  it("restores the saved zoom on the next load (AC-3)", async () => {
    localStorage.setItem("pzm:test", JSON.stringify({ main: 130, sidebar: 100, left: 100 }));
    extension.onload(fakeRoam().args);
    await flush();
    expect(api().state().main).toBe(130);
    expect(zoomStyle()).toContain("zoom: 1.3");
  });

  it("syncs through settings when asked", async () => {
    const roam = fakeRoam({ "pzm-sync": true, "pzm-zoom": { main: 90, sidebar: 100, left: 100 } });
    extension.onload(roam.args);
    await flush();
    expect(api().state().main).toBe(90);
    api().set("main", 120);
    await flush();
    expect(roam.stored.get("pzm-zoom")).toEqual({ main: 120, sidebar: 100, left: 100 });
  });

  it("pauses the main pane in the PDF view (AC-8)", async () => {
    const roam = fakeRoam();
    roam.view = { type: "pdf", uid: "x" };
    localStorage.setItem("pzm:test", JSON.stringify({ main: 140, sidebar: 90, left: 100 }));
    extension.onload(roam.args);
    await new Promise((r) => setTimeout(r, 200));
    expect(zoomStyle()).not.toContain(".roam-article");
    expect(zoomStyle()).toContain("#roam-right-sidebar-content");
  });

  it("removes every zoom rule, class and control on unload (AC-4)", async () => {
    const roam = fakeRoam();
    await act(async () => {
      extension.onload(roam.args);
      await flush();
    });
    api().set("main", 150);
    extension.onunload();
    expect(document.querySelectorAll("style[data-pzm-style], .pzm-control, .pzm-sidebar-host, .pzm-topbar-host")).toHaveLength(0);
    expect(document.documentElement.classList.contains("pzm-on")).toBe(false);
    expect(roam.commands.size).toBe(0);
  });
});
