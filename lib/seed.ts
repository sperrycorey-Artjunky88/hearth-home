import { addDays, todayCT } from "./dates";
import type { ChecklistItem, HearthState } from "./types";

export const LANDING_ITEMS: Omit<ChecklistItem, "checked">[] = [
  { id: "coat", label: "Coat" },
  { id: "jacket", label: "Jacket" },
  { id: "shoes", label: "Shoes" },
  { id: "backpack", label: "Backpack" },
];

export const BASE_MORNING_ITEMS: Omit<ChecklistItem, "checked">[] = [
  { id: "water", label: "Water bottle" },
  { id: "snack", label: "Peanut-free snack" },
  { id: "folder", label: "Orange folder" },
];

export function createSeed(today = todayCT()): HearthState {
  const historyDates = [
    { offset: -6, complete: true, skipped: false },
    { offset: -5, complete: true, skipped: false },
    { offset: -4, complete: true, skipped: false },
    { offset: -3, complete: true, skipped: false },
    { offset: -2, complete: false, skipped: true },
    { offset: -1, complete: false, skipped: true },
  ];

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    dayMode: today >= "2026-12-19" && today <= "2027-01-04" ? "winter_break" : "school_day",
    nextLibraryDay: null,
    libraryBooks: [
      { id: "book-1", title: "Library book 1", returned: false },
      { id: "book-2", title: "Library book 2", returned: false },
    ],
    morning: {
      date: today,
      items: BASE_MORNING_ITEMS.map((item) => ({ ...item, checked: false })),
    },
    landing: {
      date: today,
      items: LANDING_ITEMS.map((item) => ({ ...item, checked: false })),
      history: historyDates.map((entry) => ({
        date: addDays(today, entry.offset),
        complete: entry.complete,
        skipped: entry.skipped,
      })),
    },
    specials: {},
    childcare: {
      "2026-12-21": "home_with_dad",
      "2026-12-22": "home_with_dad",
      "2026-12-23": "home_with_dad",
      "2026-12-24": "home_with_dad",
      "2026-12-25": "home_with_dad",
      "2026-12-26": "home_with_dad",
      "2026-12-27": "home_with_dad",
      "2026-12-28": "home_with_dad",
      "2026-12-29": "home_with_dad",
      "2026-12-30": "home_with_dad",
      "2026-12-31": "home_with_dad",
      "2027-01-01": "home_with_dad",
      "2027-01-02": "home_with_dad",
      "2027-01-03": "home_with_dad",
      "2027-01-04": "childcare_needed",
    },
    rocky: {
      date: today,
      morningFeed: false,
      eveningFeed: false,
      walk: false,
      freshWater: false,
      careNote: "",
      upcomingNotes: "Annual wellness visit after winter break. Keep the leash by the door and restock waste bags this week.",
    },
    shopping: [
      { id: "shop-1", name: "Milk", category: "Groceries", checked: false, amount: 4.29 },
      { id: "shop-2", name: "Peanut-free granola bars", category: "Serenity", checked: false, amount: 6.49 },
      { id: "shop-3", name: "Dog treats", category: "Rocky", checked: false, amount: 8.99 },
      { id: "shop-4", name: "Furnace filter", category: "House Projects", checked: false, amount: 18.5 },
      { id: "shop-5", name: "Orange folders", category: "Serenity", checked: true, amount: 3.25 },
    ],
    projects: [
      { id: "proj-1", order: 1, name: "Yard, fence & outside", status: "next", notes: "Walk the fence line and note winter damage." },
      { id: "proj-2", order: 2, name: "Repairs", status: "on_hold", notes: "Queue after the yard walk." },
      { id: "proj-3", order: 3, name: "Cleaning & organizing", status: "in_progress", notes: "Keep the landing spot clear by the door." },
      { id: "proj-4", order: 4, name: "Serenity's room", status: "on_hold", notes: "Winter-break tidy, one bin at a time." },
      { id: "proj-5", order: 5, name: "Winter prep", status: "in_progress", notes: "Check salt, ice melt, and extra blankets." },
      { id: "proj-6", order: 6, name: "HOA items", status: "on_hold", notes: "Review the next neighborhood notice when it arrives." },
    ],
  };
}
