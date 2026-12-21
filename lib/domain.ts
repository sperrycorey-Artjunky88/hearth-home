import {
  addDays,
  diffDays,
  formatShort,
  isWeekend,
  longDateCT,
  shortWeekdayCT,
  timeLabelCT,
  todayCT,
  weekdayCT,
} from "./dates";
import { BASE_MORNING_ITEMS, LANDING_ITEMS } from "./seed";
import type {
  ChildcareStatus,
  DayMode,
  DaySpecials,
  HearthState,
  HearthView,
  LandingStripDay,
  ShoppingCategory,
  SnapshotPayload,
  SpecialKind,
  UpcomingEvent,
} from "./types";

export const DAY_MODE_LABELS: Record<DayMode, string> = {
  winter_break: "Winter Break",
  school_day: "School Day",
  library_day: "Library Day",
  sick_day: "Sick Day",
};

export const CHILDCARE_LABELS: Record<ChildcareStatus, string> = {
  home_with_dad: "Home with Dad",
  childcare_needed: "Childcare Needed",
  covered: "Covered",
};

export const PROJECT_STATUS_LABELS = {
  next: "Next",
  in_progress: "In Progress",
  on_hold: "On Hold",
  done: "Done",
} as const;

export const SHOPPING_CATEGORIES: ShoppingCategory[] = [
  "Groceries",
  "Serenity",
  "Rocky",
  "House Projects",
];

export const SPECIAL_LABELS: Record<SpecialKind, string> = {
  library: "Library",
  pe: "PE",
  art: "Art",
  music: "Music",
  lead: "LEAD",
  early_release: "Early Release",
};

const CLASSES_RESUME = "2027-01-05";
const WINTER_BREAK_START = "2026-12-19";
const WINTER_BREAK_END = "2027-01-03";
const TEACHER_WORK_DAY = "2027-01-04";

export function calendarNoSchool(date: string): boolean {
  if (date >= WINTER_BREAK_START && date <= WINTER_BREAK_END) return true;
  if (date === TEACHER_WORK_DAY) return true;
  return isWeekend(date);
}

export function isNoSchoolDay(state: HearthState, date: string, today = todayCT()): boolean {
  if (date === today) {
    if (state.dayMode === "school_day" || state.dayMode === "library_day") return false;
    if (state.dayMode === "winter_break" || state.dayMode === "sick_day") return true;
  }
  return calendarNoSchool(date);
}

export function specialsFor(state: HearthState, date: string): DaySpecials {
  return state.specials[date] ?? {};
}

export function isLibraryToday(state: HearthState, today = todayCT()): boolean {
  if (state.dayMode === "library_day") return true;
  if (state.dayMode === "winter_break" || state.dayMode === "sick_day") return false;
  if (state.nextLibraryDay === today) return true;
  return Boolean(specialsFor(state, today).library);
}

export function earliestLibraryDay(state: HearthState, today = todayCT()): string | null {
  const dates = new Set<string>();
  if (state.nextLibraryDay) dates.add(state.nextLibraryDay);
  for (const [date, specials] of Object.entries(state.specials)) {
    if (specials.library) dates.add(date);
  }
  const upcoming = [...dates].filter((date) => date >= today).sort();
  return upcoming[0] ?? null;
}

export function syncMorningItems(state: HearthState, today = todayCT()): void {
  const previous = new Map(state.morning.items.map((item) => [item.id, item.checked]));
  const items = BASE_MORNING_ITEMS.map((item) => ({
    ...item,
    checked: previous.get(item.id) ?? false,
  }));

  const schoolDay = !isNoSchoolDay(state, today, today);
  const specials = specialsFor(state, today);

  if (schoolDay && isLibraryToday(state, today)) {
    items.push({
      id: "library_books",
      label: "Both library books",
      checked: previous.get("library_books") ?? false,
      dynamic: true,
    });
  }
  if (schoolDay && specials.pe) {
    items.push({
      id: "tennis_shoes",
      label: "Tennis shoes",
      checked: previous.get("tennis_shoes") ?? false,
      dynamic: true,
    });
  }
  if (schoolDay && specials.lead) {
    items.push({
      id: "siegrist_shirt",
      label: "Siegrist shirt",
      checked: previous.get("siegrist_shirt") ?? false,
      dynamic: true,
    });
  }

  state.morning.items = items;
}

export function rolloverIfNeeded(state: HearthState, today = todayCT()): boolean {
  let changed = false;

  if (state.morning.date !== today) {
    state.morning = {
      date: today,
      items: BASE_MORNING_ITEMS.map((item) => ({ ...item, checked: false })),
    };
    changed = true;
  }

  if (state.landing.date !== today) {
    const previousDate = state.landing.date;
    const skipped = isNoSchoolDay(state, previousDate, previousDate);
    const complete = state.landing.items.every((item) => item.checked);
    const already = state.landing.history.some((entry) => entry.date === previousDate);
    if (!already) {
      state.landing.history.push({
        date: previousDate,
        complete: skipped ? false : complete,
        skipped,
      });
    }
    state.landing.history = state.landing.history
      .filter((entry) => diffDays(entry.date, today) <= 30)
      .sort((a, b) => a.date.localeCompare(b.date));
    state.landing = {
      date: today,
      items: LANDING_ITEMS.map((item) => ({ ...item, checked: false })),
      history: state.landing.history,
    };
    changed = true;
  }

  if (state.rocky.date !== today) {
    state.rocky = {
      ...state.rocky,
      date: today,
      morningFeed: false,
      eveningFeed: false,
      walk: false,
      freshWater: false,
      careNote: "",
    };
    changed = true;
  }

  const before = JSON.stringify(state.morning.items);
  syncMorningItems(state, today);
  if (JSON.stringify(state.morning.items) !== before) changed = true;

  return changed;
}

function libraryHeadline(status: HearthView["library"]["status"]): string {
  switch (status) {
    case "today":
      return "LIBRARY DAY today — return both library books";
    case "tomorrow":
      return "Library day is tomorrow — pack both books tonight";
    case "unknown":
      return "Next library day unknown — tap to set";
    default:
      return "Not library day";
  }
}

function todaySpecialLabel(state: HearthState, today: string): string {
  if (state.dayMode === "winter_break") return "Winter Break";
  if (state.dayMode === "sick_day") return "Sick Day";
  const specials = specialsFor(state, today);
  const labels = (Object.keys(SPECIAL_LABELS) as SpecialKind[])
    .filter((kind) => specials[kind])
    .map((kind) => SPECIAL_LABELS[kind]);
  if (state.dayMode === "library_day" && !labels.includes("Library")) {
    labels.unshift("Library");
  }
  if (labels.length > 0) return labels.join(" · ");
  return state.dayMode === "library_day" ? "Library Day" : "School Day";
}

function breakCountdown(today: string): string | null {
  if (today < CLASSES_RESUME) {
    const days = diffDays(today, CLASSES_RESUME);
    if (days === 1) return "Classes resume tomorrow";
    return `Classes resume in ${days} days`;
  }
  return null;
}

function landingStrip(state: HearthState, today: string): LandingStripDay[] {
  const days: LandingStripDay[] = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const date = addDays(today, offset);
    const skipped = isNoSchoolDay(state, date, today);
    if (date === today) {
      if (skipped) {
        days.push({ date, weekday: shortWeekdayCT(date), state: "skipped" });
      } else if (state.landing.items.every((item) => item.checked)) {
        days.push({ date, weekday: shortWeekdayCT(date), state: "done" });
      } else {
        days.push({ date, weekday: shortWeekdayCT(date), state: "pending" });
      }
      continue;
    }
    const history = state.landing.history.find((entry) => entry.date === date);
    if (skipped || history?.skipped) {
      days.push({ date, weekday: shortWeekdayCT(date), state: "skipped" });
    } else if (history?.complete) {
      days.push({ date, weekday: shortWeekdayCT(date), state: "done" });
    } else {
      days.push({ date, weekday: shortWeekdayCT(date), state: "missed" });
    }
  }
  return days;
}

function landingStreak(state: HearthState, today: string): number {
  let streak = 0;
  const todaySkipped = isNoSchoolDay(state, today, today);
  const todayComplete = state.landing.items.every((item) => item.checked);
  if (!todaySkipped && todayComplete) streak += 1;

  for (let offset = 1; offset <= 30; offset += 1) {
    const date = addDays(today, -offset);
    const skipped = isNoSchoolDay(state, date, today);
    const history = state.landing.history.find((entry) => entry.date === date);
    if (skipped || history?.skipped) continue;
    if (history?.complete) {
      streak += 1;
      continue;
    }
    break;
  }
  return streak;
}

function upcomingEvents(state: HearthState, today: string): UpcomingEvent[] {
  const events: UpcomingEvent[] = [
    {
      id: "winter-break",
      start: today <= "2026-12-21" ? "2026-12-21" : today,
      end: "2027-01-03",
      title: "Winter Break",
      detail: "No School",
      kind: "no_school",
      daysOut: Math.max(0, diffDays(today, "2026-12-21")),
      childcare: state.childcare[today] ?? state.childcare["2026-12-21"],
      needsChildcarePlan: true,
    },
    {
      id: "teacher-work",
      start: "2027-01-04",
      end: "2027-01-04",
      title: "Teacher Work Day",
      detail: "No School",
      kind: "no_school",
      daysOut: diffDays(today, "2027-01-04"),
      childcare: state.childcare["2027-01-04"] ?? "childcare_needed",
      needsChildcarePlan: diffDays(today, "2027-01-04") >= 2,
    },
    {
      id: "classes-resume",
      start: "2027-01-05",
      end: "2027-01-05",
      title: "Classes Resume",
      detail: state.nextLibraryDay
        ? `Next library day ${formatShort(state.nextLibraryDay)}`
        : "Next library day TBD — editable right here",
      kind: "school",
      daysOut: diffDays(today, "2027-01-05"),
      needsChildcarePlan: false,
    },
    {
      id: "report-cards",
      start: "2027-01-15",
      end: "2027-01-15",
      title: "Q2 Report Cards Emailed",
      detail: "Watch for the Q2 report card email",
      kind: "note",
      daysOut: diffDays(today, "2027-01-15"),
      needsChildcarePlan: false,
    },
  ];

  for (const [date, specials] of Object.entries(state.specials)) {
    if (specials.early_release && date >= today) {
      events.push({
        id: `early-${date}`,
        start: date,
        end: date,
        title: "Early Release",
        detail: "Early release day",
        kind: "early_release",
        daysOut: diffDays(today, date),
        childcare: state.childcare[date],
        needsChildcarePlan: diffDays(today, date) >= 2,
      });
    }
  }

  return events
    .filter((event) => event.end >= today)
    .sort((a, b) => a.start.localeCompare(b.start));
}

export function buildView(state: HearthState, now = new Date()): HearthView {
  const today = todayCT(now);
  const tomorrow = addDays(today, 1);
  const nextLibrary = earliestLibraryDay(state, today);
  const libraryToday = isLibraryToday(state, today);
  const libraryTomorrow =
    !libraryToday &&
    (nextLibrary === tomorrow || Boolean(specialsFor(state, tomorrow).library));

  let libraryStatus: HearthView["library"]["status"] = "not";
  if (libraryToday) libraryStatus = "today";
  else if (libraryTomorrow) libraryStatus = "tomorrow";
  else if (!nextLibrary) libraryStatus = "unknown";

  const morningChecked = state.morning.items.filter((item) => item.checked).length;
  const landingChecked = state.landing.items.filter((item) => item.checked).length;
  const skippedToday = isNoSchoolDay(state, today, today);
  const shoppingTotals = {
    Groceries: 0,
    Serenity: 0,
    Rocky: 0,
    "House Projects": 0,
  } satisfies Record<ShoppingCategory, number>;
  for (const item of state.shopping) {
    if (item.amount) shoppingTotals[item.category] += item.amount;
  }
  const grandTotal = Object.values(shoppingTotals).reduce((sum, value) => sum + value, 0);
  const rockyDone = [
    state.rocky.morningFeed,
    state.rocky.eveningFeed,
    state.rocky.walk,
    state.rocky.freshWater,
  ].filter(Boolean).length;

  const specialsToday = (Object.keys(SPECIAL_LABELS) as SpecialKind[]).filter(
    (kind) => specialsFor(state, today)[kind],
  );

  const scheduleDays = Array.from({ length: 21 }, (_, index) => {
    const date = addDays(today, index);
    return {
      date,
      weekday: shortWeekdayCT(date),
      label: formatShort(date),
      specials: specialsFor(state, date),
      isToday: date === today,
    };
  });

  const view: HearthView = {
    today,
    weekday: weekdayCT(today),
    longDate: longDateCT(today),
    timeLabel: timeLabelCT(now),
    timezone: "America/Chicago",
    dayMode: state.dayMode,
    dayModeLabel: DAY_MODE_LABELS[state.dayMode],
    isSchoolDay: !skippedToday,
    isNoSchool: skippedToday,
    library: {
      status: libraryStatus,
      headline: libraryHeadline(libraryStatus),
      books: state.libraryBooks,
      returnedCount: state.libraryBooks.filter((book) => book.returned).length,
      nextLibraryDay: nextLibrary,
    },
    morning: {
      items: state.morning.items,
      checked: morningChecked,
      total: state.morning.items.length,
    },
    landing: {
      items: state.landing.items,
      checked: landingChecked,
      total: state.landing.items.length,
      complete: landingChecked === state.landing.items.length,
      skippedToday,
      reminder: "One calm reminder max, then move on. Habit over perfection.",
      streak: landingStreak(state, today),
      strip: landingStrip(state, today),
    },
    specialsToday,
    todaySpecialLabel: todaySpecialLabel(state, today),
    breakCountdown: breakCountdown(today),
    classesResume: CLASSES_RESUME,
    upcoming: upcomingEvents(state, today),
    scheduleDays,
    rocky: {
      ...state.rocky,
      doneCount: rockyDone,
      total: 4,
    },
    shopping: {
      items: state.shopping,
      openCount: state.shopping.filter((item) => !item.checked).length,
      totals: shoppingTotals,
      grandTotal,
    },
    projects: [...state.projects].sort((a, b) => a.order - b.order),
    glance: [],
  };

  view.glance = [
    { id: "mode", label: "Day mode", value: view.dayModeLabel },
    { id: "library", label: "Library", value: view.library.headline },
    { id: "pack", label: "Morning pack", value: `${view.morning.checked}/${view.morning.total}` },
    {
      id: "landing",
      label: "Landing spot",
      value: view.landing.skippedToday
        ? "Skipped today"
        : `${view.landing.checked}/${view.landing.total}`,
    },
    {
      id: "rocky",
      label: "Rocky",
      value: `${view.rocky.doneCount}/${view.rocky.total} care`,
    },
    { id: "shop", label: "Shopping", value: `${view.shopping.openCount} open` },
  ];

  return view;
}

export function buildSnapshot(state: HearthState, now = new Date()): SnapshotPayload {
  const view = buildView(state, now);
  const nextFlag = view.upcoming.find(
    (event) =>
      (event.kind === "no_school" || event.kind === "early_release") && event.end >= view.today,
  );

  return {
    generatedAt: now.toISOString(),
    timezone: "America/Chicago",
    today: view.today,
    weekday: view.weekday,
    household: {
      dad: "Corey",
      child: "Serenity",
      childAge: 7,
      school: "Siegrist Elementary",
      dog: "Rocky",
    },
    dayMode: view.dayMode,
    dayModeLabel: view.dayModeLabel,
    library: view.library,
    school: {
      isSchoolDay: view.isSchoolDay,
      todaySpecial: view.todaySpecialLabel,
      breakCountdown: view.breakCountdown,
      nextNoSchool: nextFlag
        ? {
            date: nextFlag.start,
            title: nextFlag.title,
            childcare: nextFlag.childcare ?? null,
            childcareLabel: nextFlag.childcare ? CHILDCARE_LABELS[nextFlag.childcare] : null,
          }
        : null,
    },
    morningPack: view.morning,
    landingSpot: {
      complete: view.landing.complete,
      skippedToday: view.landing.skippedToday,
      checked: view.landing.checked,
      total: view.landing.total,
      streak: view.landing.streak,
      last5: view.landing.strip.slice(-5),
    },
    rocky: {
      morningFeed: view.rocky.morningFeed,
      eveningFeed: view.rocky.eveningFeed,
      walk: view.rocky.walk,
      freshWater: view.rocky.freshWater,
      careNote: view.rocky.careNote,
      doneCount: view.rocky.doneCount,
      total: view.rocky.total,
    },
    shopping: {
      openCount: view.shopping.openCount,
    },
    glance: view.glance,
  };
}

export function recomputeNextLibraryDay(state: HearthState, today = todayCT()): void {
  state.nextLibraryDay = earliestLibraryDay(state, today);
}
