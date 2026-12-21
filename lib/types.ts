export type DayMode = "winter_break" | "school_day" | "library_day" | "sick_day";

export type ChildcareStatus = "home_with_dad" | "childcare_needed" | "covered";

export type ProjectStatus = "next" | "in_progress" | "on_hold" | "done";

export type ShoppingCategory = "Groceries" | "Serenity" | "Rocky" | "House Projects";

export type SpecialKind = "library" | "pe" | "art" | "music" | "lead" | "early_release";

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  dynamic?: boolean;
}

export interface LibraryBook {
  id: string;
  title: string;
  returned: boolean;
}

export interface LandingHistoryEntry {
  date: string;
  complete: boolean;
  skipped: boolean;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: ShoppingCategory;
  checked: boolean;
  amount: number | null;
}

export interface ProjectItem {
  id: string;
  order: number;
  name: string;
  status: ProjectStatus;
  notes: string;
}

export interface DaySpecials {
  library?: boolean;
  pe?: boolean;
  art?: boolean;
  music?: boolean;
  lead?: boolean;
  early_release?: boolean;
}

export interface RockyState {
  date: string;
  morningFeed: boolean;
  eveningFeed: boolean;
  walk: boolean;
  freshWater: boolean;
  careNote: string;
  upcomingNotes: string;
}

export interface HearthState {
  version: number;
  updatedAt: string;
  dayMode: DayMode;
  nextLibraryDay: string | null;
  libraryBooks: [LibraryBook, LibraryBook];
  morning: {
    date: string;
    items: ChecklistItem[];
  };
  landing: {
    date: string;
    items: ChecklistItem[];
    history: LandingHistoryEntry[];
  };
  specials: Record<string, DaySpecials>;
  childcare: Record<string, ChildcareStatus>;
  rocky: RockyState;
  shopping: ShoppingItem[];
  projects: ProjectItem[];
}

export type HearthAction =
  | { type: "setDayMode"; dayMode: DayMode }
  | { type: "toggleMorning"; id: string }
  | { type: "toggleLanding"; id: string }
  | { type: "toggleBook"; id: string }
  | { type: "setNextLibraryDay"; date: string | null }
  | { type: "toggleRocky"; field: "morningFeed" | "eveningFeed" | "walk" | "freshWater" }
  | { type: "setRockyNote"; note: string }
  | { type: "setRockyUpcoming"; note: string }
  | { type: "addShopping"; name: string; category: ShoppingCategory; amount: number | null }
  | { type: "toggleShopping"; id: string }
  | { type: "removeShopping"; id: string }
  | { type: "setChildcare"; date: string; status: ChildcareStatus }
  | { type: "toggleSpecial"; date: string; kind: SpecialKind }
  | { type: "setProjectStatus"; id: string; status: ProjectStatus }
  | { type: "setProjectNotes"; id: string; notes: string };

export interface UpcomingEvent {
  id: string;
  start: string;
  end: string;
  title: string;
  detail: string;
  kind: "no_school" | "school" | "note" | "early_release";
  daysOut: number;
  childcare?: ChildcareStatus;
  needsChildcarePlan: boolean;
}

export interface ScheduleDay {
  date: string;
  weekday: string;
  label: string;
  specials: DaySpecials;
  isToday: boolean;
}

export interface LandingStripDay {
  date: string;
  weekday: string;
  state: "done" | "missed" | "skipped" | "pending";
}

export interface HearthView {
  today: string;
  weekday: string;
  longDate: string;
  timeLabel: string;
  timezone: "America/Chicago";
  dayMode: DayMode;
  dayModeLabel: string;
  isSchoolDay: boolean;
  isNoSchool: boolean;
  library: {
    status: "today" | "tomorrow" | "not" | "unknown";
    headline: string;
    books: [LibraryBook, LibraryBook];
    returnedCount: number;
    nextLibraryDay: string | null;
  };
  morning: {
    items: ChecklistItem[];
    checked: number;
    total: number;
  };
  landing: {
    items: ChecklistItem[];
    checked: number;
    total: number;
    complete: boolean;
    skippedToday: boolean;
    reminder: string;
    streak: number;
    strip: LandingStripDay[];
  };
  specialsToday: SpecialKind[];
  todaySpecialLabel: string;
  breakCountdown: string | null;
  classesResume: string;
  upcoming: UpcomingEvent[];
  scheduleDays: ScheduleDay[];
  rocky: RockyState & {
    doneCount: number;
    total: number;
  };
  shopping: {
    items: ShoppingItem[];
    openCount: number;
    totals: Record<ShoppingCategory, number>;
    grandTotal: number;
  };
  projects: ProjectItem[];
  glance: { id: string; label: string; value: string }[];
}

export interface SnapshotPayload {
  generatedAt: string;
  timezone: "America/Chicago";
  today: string;
  weekday: string;
  household: {
    dad: "Corey";
    child: "Serenity";
    childAge: 7;
    school: "Siegrist Elementary";
    dog: "Rocky";
  };
  dayMode: DayMode;
  dayModeLabel: string;
  library: HearthView["library"];
  school: {
    isSchoolDay: boolean;
    todaySpecial: string;
    breakCountdown: string | null;
    nextNoSchool: {
      date: string;
      title: string;
      childcare: ChildcareStatus | null;
      childcareLabel: string | null;
    } | null;
  };
  morningPack: HearthView["morning"];
  landingSpot: {
    complete: boolean;
    skippedToday: boolean;
    checked: number;
    total: number;
    streak: number;
    last5: LandingStripDay[];
  };
  rocky: {
    morningFeed: boolean;
    eveningFeed: boolean;
    walk: boolean;
    freshWater: boolean;
    careNote: string;
    doneCount: number;
    total: number;
  };
  shopping: {
    openCount: number;
  };
  glance: HearthView["glance"];
}

export interface HearthPayload {
  state: HearthState;
  view: HearthView;
}
