"use client";

import type { DayMode } from "@/lib/types";

const MODES: { id: DayMode; label: string }[] = [
  { id: "winter_break", label: "Winter Break" },
  { id: "school_day", label: "School Day" },
  { id: "library_day", label: "Library Day" },
  { id: "sick_day", label: "Sick Day" },
];

export function DayModeSwitcher({
  value,
  onChange,
}: {
  value: DayMode;
  onChange: (mode: DayMode) => void;
}) {
  return (
    <div className="mode-row" role="tablist" aria-label="Day mode">
      {MODES.map((mode) => (
        <button
          key={mode.id}
          type="button"
          className={`chip ${value === mode.id ? "active" : ""}`}
          onClick={() => onChange(mode.id)}
        >
          {mode.label}
        </button>
      ))}
    </div>
  );
}
