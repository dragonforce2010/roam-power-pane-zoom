import React from "react";
import { LANGUAGE_SETTINGS } from "../core/i18n";
import type { SettingsStore } from "../core/settings-store";
import { MODES, STEPS, type Settings } from "../settings";
import type { Strings } from "../strings";
import { ErrorBoundary } from "./error-boundary";
import { SettingsPanel } from "./settings-panel";

export function SettingsTab({ store, t }: { store: SettingsStore<Settings>; t: () => Strings }) {
  return (
    <ErrorBoundary name="Pane Zoom settings">
      <SettingsPanel
        store={store}
        prefix="pzm"
        intro={t().settingsIntro}
        fields={() => {
          const s = t();
          return [
            { kind: "select", name: "mode", label: s.mode, description: s.modeHelp, options: MODES.map((v) => ({ value: v, label: v === "zoom" ? s.modeZoom : s.modeText })) },
            { kind: "select", name: "step", label: s.step, options: STEPS.map((v) => ({ value: v, label: `${v}%` })) },
            { kind: "switch", name: "sync", label: s.sync, description: s.syncHelp },
            { kind: "switch", name: "topbar", label: s.topbar },
            { kind: "switch", name: "sidebarControl", label: s.sidebarControl },
            { kind: "select", name: "language", label: s.language, options: LANGUAGE_SETTINGS.map((v) => ({ value: v, label: v === "auto" ? s.langAuto : v === "en" ? "English" : "简体中文" })) },
          ];
        }}
      />
    </ErrorBoundary>
  );
}
