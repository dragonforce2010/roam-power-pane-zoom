import { LANGUAGE_SETTINGS } from "./core/i18n";
import { def } from "./core/settings-store";
import { DEFAULT_STATE, isZoomState, type ZoomState } from "./zoom";

export const MODES = ["zoom", "text"] as const;
export const STEPS = ["10", "5"] as const;

export const SCHEMA = {
  sync: def.bool("pzm-sync", false),
  synced: def.json<ZoomState>("pzm-zoom", DEFAULT_STATE, isZoomState),
  mode: def.choice("pzm-mode", "zoom", MODES),
  step: def.choice("pzm-step", "10", STEPS),
  topbar: def.bool("pzm-topbar", true),
  sidebarControl: def.bool("pzm-sidebar-control", true),
  language: def.choice("pzm-language", "auto", LANGUAGE_SETTINGS),
};

export type Settings = typeof SCHEMA;
