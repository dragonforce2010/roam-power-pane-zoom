/**
 * Pane Zoom — Roam Depot entry point.
 */
import React from "react";
import { registerPalette } from "./core/commands";
import { mountReact, observe, onViewChange, topbarSlot } from "./core/dom";
import { resolveLanguage } from "./core/i18n";
import { startInstance, stopInstance } from "./core/lifecycle";
import { SettingsStore } from "./core/settings-store";
import { StyleSlots } from "./core/style-slots";
import { ZoomController } from "./controller";
import { SCHEMA } from "./settings";
import { STRINGS } from "./strings";
import type { OnloadArgs } from "./types";
import { settingsCss, useStoreVersion } from "./ui/settings-panel";
import { SettingsTab } from "./ui/SettingsTab";
import css from "./ui/styles.css";
import { ZoomControl } from "./ui/ZoomControl";
import type { Pane } from "./zoom";

export const VERSION = "1.0.0";
const INSTANCE = "__roamPaneZoom";
const API_NAME = "roamPaneZoom";
const ROOT = "data-pzm-root";

function onload({ extensionAPI }: OnloadArgs) {
  const lifecycle = startInstance(INSTANCE, "Pane Zoom");
  const slots = new StyleSlots("pzm");
  lifecycle.track("style slots", () => slots.removeAll());
  lifecycle.track("root class", () => document.documentElement.classList.remove("pzm-on"));
  slots.set("ui", css + settingsCss("pzm"));

  const store = new SettingsStore(extensionAPI, SCHEMA, "Pane Zoom");
  const t = () => STRINGS[resolveLanguage(store.get("language"))];
  const controller = new ZoomController(store, slots, window.roamAlphaAPI?.graph?.name ?? "graph");
  controller.render();

  const Gate = ({ setting, pane }: { setting: "topbar" | "sidebarControl"; pane: Pane }) => {
    useStoreVersion(store);
    return store.get(setting) ? React.createElement(ZoomControl, { controller, pane, t }) : null;
  };

  topbarSlot(lifecycle, "pzm-topbar-host", 5, (container) => {
    mountReact(lifecycle, "topbar", container, React.createElement(Gate, { setting: "topbar", pane: "main" }), ROOT);
  });

  // The sidebar control sits just above the sidebar content (outside the zoomed element).
  let sidebarUnmount: (() => void) | null = null;
  let sidebarHost: HTMLElement | null = null;
  const placeSidebar = () => {
    const content = document.getElementById("roam-right-sidebar-content");
    if (!content?.parentElement) {
      sidebarUnmount?.();
      sidebarUnmount = null;
      sidebarHost = null;
      return;
    }
    if (sidebarHost?.isConnected && sidebarHost.nextElementSibling === content) return;
    sidebarUnmount?.();
    sidebarHost = document.createElement("div");
    sidebarHost.className = "pzm-sidebar-host";
    content.parentElement.insertBefore(sidebarHost, content);
    sidebarUnmount = mountReact(lifecycle, "sidebar", sidebarHost, React.createElement(Gate, { setting: "sidebarControl", pane: "sidebar" }), ROOT);
  };
  placeSidebar();
  let pending = 0;
  observe(lifecycle, document.body, { childList: true, subtree: true }, () => {
    if (pending) return;
    pending = window.setTimeout(() => {
      pending = 0;
      placeSidebar();
    }, 150);
  });
  lifecycle.track("sidebar timer", () => window.clearTimeout(pending));

  const scheduleView = onViewChange(lifecycle, () => void controller.checkView());
  scheduleView();
  lifecycle.track(
    "settings listener",
    store.subscribe((key) => {
      if (key === SCHEMA.mode.key) controller.render();
      if (key === SCHEMA.sync.key) controller.reload();
    }),
  );

  const s = STRINGS.en;
  registerPalette(extensionAPI, lifecycle, [
    { label: `Pane Zoom: ${s.main} — ${s.zoomIn}`, run: () => controller.change("main", 1) },
    { label: `Pane Zoom: ${s.main} — ${s.zoomOut}`, run: () => controller.change("main", -1) },
    { label: `Pane Zoom: ${s.main} — ${s.reset}`, run: () => controller.reset("main") },
    { label: `Pane Zoom: ${s.sidebar} — ${s.zoomIn}`, run: () => controller.change("sidebar", 1) },
    { label: `Pane Zoom: ${s.sidebar} — ${s.zoomOut}`, run: () => controller.change("sidebar", -1) },
    { label: `Pane Zoom: ${s.sidebar} — ${s.reset}`, run: () => controller.reset("sidebar") },
    { label: `Pane Zoom: ${s.left} — ${s.zoomIn}`, run: () => controller.change("left", 1) },
    { label: `Pane Zoom: ${s.left} — ${s.zoomOut}`, run: () => controller.change("left", -1) },
    { label: `Pane Zoom: ${s.resetAll}`, run: () => controller.reset() },
    { label: "Pane Zoom: Preset — Writing", run: () => controller.preset("writing") },
    { label: "Pane Zoom: Preset — Reading", run: () => controller.preset("reading") },
    { label: "Pane Zoom: Preset — Dense", run: () => controller.preset("dense") },
  ]);

  void extensionAPI.settings.panel?.create({
    tabTitle: "Roam Power Pane Zoom",
    settings: [{ id: "pzm-panel", name: "Roam Power Pane Zoom", action: { type: "reactComponent", component: () => React.createElement(SettingsTab, { store, t }) } }],
  });

  const publicApi = {
    version: VERSION,
    state: () => ({ ...controller.state, pausedMain: controller.pausedMain }),
    set: (pane: Pane, value: number) => controller.set(pane, value),
    reset: (pane?: Pane) => controller.reset(pane),
  };
  (window as unknown as Record<string, unknown>)[API_NAME] = publicApi;
  lifecycle.track("public api", () => delete (window as unknown as Record<string, unknown>)[API_NAME]);
}

function onunload() {
  stopInstance(INSTANCE);
}

export default { onload, onunload };
