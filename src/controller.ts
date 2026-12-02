import type { SettingsStore } from "./core/settings-store";
import type { StyleSlots } from "./core/style-slots";
import type { Settings } from "./settings";
import { initialState, readLocal, writeLocal } from "./storage";
import { clamp, DEFAULT_STATE, PRESETS, step, zoomCss, type Pane, type ZoomState } from "./zoom";

export class ZoomController {
  state: ZoomState;
  pausedMain = false;
  private readonly listeners = new Set<() => void>();

  constructor(
    private readonly store: SettingsStore<Settings>,
    private readonly slots: StyleSlots,
    private readonly graphName: string,
  ) {
    this.state = this.load();
  }

  load(): ZoomState {
    return initialState(this.store.get("sync") ? this.store.get("synced") : readLocal(this.graphName));
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private commit(next: ZoomState): void {
    this.state = next;
    if (this.store.get("sync")) this.store.set("synced", next);
    else writeLocal(this.graphName, next);
    this.render();
  }

  render(): void {
    const css = zoomCss(this.state, this.store.get("mode"), this.pausedMain);
    this.slots.set("zoom", css);
    document.documentElement.classList.toggle("pzm-on", !!css);
    for (const listener of [...this.listeners]) listener();
  }

  set(pane: Pane, value: number): void {
    this.commit({ ...this.state, [pane]: clamp(value) });
  }

  change(pane: Pane, delta: 1 | -1): void {
    this.set(pane, step(this.state[pane], delta, Number(this.store.get("step"))));
  }

  reset(pane?: Pane): void {
    this.commit(pane ? { ...this.state, [pane]: 100 } : { ...DEFAULT_STATE });
  }

  preset(name: keyof typeof PRESETS): void {
    this.commit({ ...DEFAULT_STATE, ...PRESETS[name] });
  }

  /** Pauses the main pane in coordinate-sensitive views (Roam's PDF reader). */
  async checkView(): Promise<void> {
    let paused: boolean;
    try {
      paused = (await window.roamAlphaAPI?.ui.mainWindow.getOpenView?.())?.type === "pdf";
    } catch {
      paused = false;
    }
    if (paused !== this.pausedMain) {
      this.pausedMain = paused;
      this.render();
    }
  }

  /** Re-reads storage after the sync setting changes. */
  reload(): void {
    this.state = this.load();
    this.render();
  }
}
