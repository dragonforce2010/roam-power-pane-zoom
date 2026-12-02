/**
 * Zoom levels are saved per device by default (a comfortable zoom depends on the screen),
 * in localStorage keyed by graph; "sync" stores them in the extension settings instead.
 */
import { DEFAULT_STATE, isZoomState, type ZoomState } from "./zoom";

export const localKey = (graph: string) => `pzm:${graph}`;

export function readLocal(graph: string): ZoomState | null {
  try {
    const raw = localStorage.getItem(localKey(graph));
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return isZoomState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeLocal(graph: string, state: ZoomState): void {
  try {
    localStorage.setItem(localKey(graph), JSON.stringify(state));
  } catch {
    // storage unavailable (private mode): keep the in-memory value
  }
}

export const initialState = (stored: ZoomState | null): ZoomState => ({ ...DEFAULT_STATE, ...(stored ?? {}) });
