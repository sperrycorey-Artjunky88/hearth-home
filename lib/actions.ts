import { todayCT } from "./dates";
import { recomputeNextLibraryDay, syncMorningItems } from "./domain";
import type { HearthAction, HearthState } from "./types";

export function applyAction(state: HearthState, action: HearthAction): void {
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

