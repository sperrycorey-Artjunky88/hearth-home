import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { todayCT } from "./dates";
import { recomputeNextLibraryDay, rolloverIfNeeded, syncMorningItems } from "./domain";
import { createSeed } from "./seed";
import type { HearthAction, HearthState } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "hearth-state.json");

let queue: Promise<unknown> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function readState(): Promise<HearthState> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as HearthState;
  } catch {
    const seed = createSeed();
    await persist(seed);
    return seed;
  }
}

async function persist(state: HearthState): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const temp = `${DATA_FILE}.${process.pid}.tmp`;
  state.updatedAt = new Date().toISOString();
  await writeFile(temp, JSON.stringify(state, null, 2), "utf8");
  await rename(temp, DATA_FILE);
}

function applyAction(state: HearthState, action: HearthAction): void {
  const today = todayCT();

  switch (action.type) {
    case "setDayMode":
      state.dayMode = action.dayMode;
      syncMorningItems(state, today);
      break;
    case "toggleMorning": {
      const item = state.morning.items.find((entry) => entry.id === action.id);
      if (item) item.checked = !item.checked;
      break;
    }
    case "toggleLanding": {
      const item = state.landing.items.find((entry) => entry.id === action.id);
      if (item) item.checked = !item.checked;
      break;
    }
    case "toggleBook": {
      const book = state.libraryBooks.find((entry) => entry.id === action.id);
      if (book) book.returned = !book.returned;
      break;
    }
    case "setNextLibraryDay":
      if (action.date) {
        state.specials[action.date] = { ...state.specials[action.date], library: true };
        state.nextLibraryDay = action.date;
      } else {
        if (state.nextLibraryDay) {
          const current = state.specials[state.nextLibraryDay];
          if (current) current.library = false;
        }
        state.nextLibraryDay = null;
      }
      recomputeNextLibraryDay(state, today);
      syncMorningItems(state, today);
      break;
    case "toggleRocky":
      state.rocky[action.field] = !state.rocky[action.field];
      break;
    case "setRockyNote":
      state.rocky.careNote = action.note;
      break;
    case "setRockyUpcoming":
      state.rocky.upcomingNotes = action.note;
      break;
    case "addShopping":
      state.shopping.unshift({
        id: `shop-${Date.now()}`,
        name: action.name.trim(),
        category: action.category,
        checked: false,
        amount: action.amount,
      });
      break;
    case "toggleShopping": {
      const item = state.shopping.find((entry) => entry.id === action.id);
      if (item) item.checked = !item.checked;
      break;
    }
    case "removeShopping":
      state.shopping = state.shopping.filter((entry) => entry.id !== action.id);
      break;
    case "setChildcare":
      state.childcare[action.date] = action.status;
      break;
    case "toggleSpecial": {
      const current = { ...(state.specials[action.date] ?? {}) };
      current[action.kind] = !current[action.kind];
      state.specials[action.date] = current;
      if (action.kind === "library") recomputeNextLibraryDay(state, today);
      syncMorningItems(state, today);
      break;
    }
    case "setProjectStatus": {
      const project = state.projects.find((entry) => entry.id === action.id);
      if (project) project.status = action.status;
      break;
    }
    case "setProjectNotes": {
      const project = state.projects.find((entry) => entry.id === action.id);
      if (project) project.notes = action.notes;
      break;
    }
    default:
      break;
  }
}

export async function getState(): Promise<HearthState> {
  return withLock(async () => {
    const state = await readState();
    if (rolloverIfNeeded(state)) await persist(state);
    return state;
  });
}

export async function mutateState(action: HearthAction): Promise<HearthState> {
  return withLock(async () => {
    const state = await readState();
    rolloverIfNeeded(state);
    applyAction(state, action);
    await persist(state);
    return state;
  });
}
