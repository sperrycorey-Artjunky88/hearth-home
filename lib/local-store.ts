import { applyAction } from "./actions";
import { buildView, rolloverIfNeeded } from "./domain";
import { createSeed } from "./seed";
import type { HearthAction, HearthPayload, HearthState } from "./types";

export const STORAGE_KEY = "hearth-home-state-v1";
export const LOCAL_EVENT = "hearth-home-local-change";

function isState(value: unknown): value is HearthState {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<HearthState>;
  return (
    typeof v.dayMode === "string" &&
    Array.isArray(v.libraryBooks) &&
    !!v.morning &&
    !!v.landing &&
    !!v.rocky &&
    Array.isArray(v.shopping) &&
    Array.isArray(v.projects)
  );
}

export function loadLocalState(): HearthState {
  let state: HearthState | null = null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (isState(parsed)) state = parsed;
    }
  } catch {
    state = null;
  }
  if (!state) {
    state = createSeed();
    saveLocalState(state);
    return state;
  }
  if (rolloverIfNeeded(state)) saveLocalState(state);
  return state;
}

export function saveLocalState(state: HearthState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or storage full: keep working in memory.
  }
}

export function localPayload(): HearthPayload {
  const state = loadLocalState();
  return { state, view: buildView(state) };
}

export function localMutate(action: HearthAction): HearthPayload {
  const state = loadLocalState();
  rolloverIfNeeded(state);
  applyAction(state, action);
  state.updatedAt = new Date().toISOString();
  saveLocalState(state);
  window.dispatchEvent(new Event(LOCAL_EVENT));
  return { state, view: buildView(state) };
}
