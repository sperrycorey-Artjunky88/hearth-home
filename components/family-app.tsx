"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { DayModeSwitcher } from "@/components/day-mode-switcher";
import {
  CHILDCARE_LABELS,
  PROJECT_STATUS_LABELS,
  SHOPPING_CATEGORIES,
  SPECIAL_LABELS,
} from "@/lib/domain";
import { useHearth } from "@/lib/use-hearth";
import type {
  ChildcareStatus,
  HearthView,
  ProjectStatus,
  ShoppingCategory,
  SpecialKind,
} from "@/lib/types";

type Tab = "today" | "school" | "rocky" | "home";

const TABS: { id: Tab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "school", label: "School" },
  { id: "rocky", label: "Rocky" },
  { id: "home", label: "Home" },
];

const SPECIALS: SpecialKind[] = ["library", "pe", "art", "music", "lead", "early_release"];
const CHILDCARE: ChildcareStatus[] = ["home_with_dad", "childcare_needed", "covered"];
const PROJECT_STATUSES: ProjectStatus[] = ["next", "in_progress", "on_hold", "done"];

export function FamilyApp() {
  const { payload, error, mutate } = useHearth();
  const [tab, setTab] = useState<Tab>("today");
  const view = payload?.view;

  return (
    <div className="app-root">
      <div className="app-frame">
        <div className="app-header">
          <div>
            <div className="brand-kicker">Hearth Home · PWA</div>
            <h1>{tab === "today" ? "Today" : tab === "school" ? "School & Break" : tab === "rocky" ? "Rocky" : "Home & Runs"}</h1>
          </div>
          <Link href="/" className="ghost-btn">
            Suite
          </Link>
        </div>

        {!view ? (
          <div className="glass card">{error ?? "Loading the household…"}</div>
        ) : (
          <>
            {tab === "today" && <TodayTab view={view} mutate={mutate} />}
            {tab === "school" && <SchoolTab view={view} mutate={mutate} />}
            {tab === "rocky" && <RockyTab view={view} mutate={mutate} />}
            {tab === "home" && <HomeTab view={view} mutate={mutate} />}
          </>
        )}
      </div>

      <nav className="tabbar" aria-label="App tabs">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? "active" : ""}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function TodayTab({
  view,
  mutate,
}: {
  view: HearthView;
  mutate: ReturnType<typeof useHearth>["mutate"];
}) {
  return (
    <>
      <section className="glass card">
        <div className="brand-kicker">{view.longDate}</div>
        <h2>{view.dayModeLabel}</h2>
        <DayModeSwitcher
          value={view.dayMode}
          onChange={(dayMode) => void mutate({ type: "setDayMode", dayMode })}
        />
      </section>

      <section className="glass card">
        <div className="brand-kicker">Library Day</div>
        <h2>{view.library.headline}</h2>
        <p className="muted">Always on Today, even when it is not library day.</p>
        {(view.library.status === "unknown" || view.library.status === "not") && (
          <label style={{ display: "block", marginTop: 10 }}>
            Set next library day
            <input
              className="field"
              type="date"
              value={view.library.nextLibraryDay ?? ""}
              onChange={(event) =>
                void mutate({
                  type: "setNextLibraryDay",
                  date: event.target.value || null,
                })
              }
            />
          </label>
        )}
        {view.library.books.map((book) => (
          <label key={book.id} className="check-row">
            <input
              type="checkbox"
              checked={book.returned}
              onChange={() => void mutate({ type: "toggleBook", id: book.id })}
            />
            <span>
              {book.title} {book.returned ? "returned" : "still in the backpack"}
            </span>
          </label>
        ))}
      </section>

      <section className="glass card">
        <div className="brand-kicker">Morning leave-the-house</div>
        <h2>
          Pack {view.morning.checked}/{view.morning.total}
        </h2>
        {view.morning.items.map((item) => (
          <label key={item.id} className="check-row">
            <input
              type="checkbox"
              checked={item.checked}
              onChange={() => void mutate({ type: "toggleMorning", id: item.id })}
            />
            <span>
              {item.label}
              {item.dynamic ? " · today" : ""}
            </span>
          </label>
        ))}
      </section>

      <section className="glass card">
        <div className="brand-kicker">After school · ~4:15 PM CT</div>
        <h2>Landing spot habit</h2>
        <p className="muted">{view.landing.reminder}</p>
        {view.landing.skippedToday ? (
          <p>No-school or sick day — landing is skipped and the streak stays intact.</p>
        ) : null}
        {view.landing.items.map((item) => (
          <label key={item.id} className="check-row">
            <input
              type="checkbox"
              checked={item.checked}
              onChange={() => void mutate({ type: "toggleLanding", id: item.id })}
            />
            <span>{item.label} — same spot</span>
          </label>
        ))}
        <div className="streak">
          {view.landing.strip.map((day) => (
            <span key={day.date} className={day.state}>
              {day.weekday}
              <br />
              {day.state === "done" ? "✓" : day.state === "skipped" ? "–" : day.state === "missed" ? "·" : "○"}
            </span>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 8 }}>
          {view.landing.streak}-day streak
        </p>
      </section>
    </>
  );
}

function SchoolTab({
  view,
  mutate,
}: {
  view: HearthView;
  mutate: ReturnType<typeof useHearth>["mutate"];
}) {
  return (
    <>
      <section className="glass card">
        <div className="brand-kicker">Upcoming dates & childcare</div>
        <h2>Lookahead</h2>
        {view.upcoming.map((event) => (
          <div key={event.id} className="list-row" style={{ alignItems: "flex-start", flexDirection: "column" }}>
            <strong>
              {event.title}
              {event.needsChildcarePlan ? " · plan 2+ days out" : ""}
            </strong>
            <span className="muted">
              {event.start}
              {event.end !== event.start ? ` → ${event.end}` : ""} · {event.detail}
            </span>
            {(event.kind === "no_school" || event.kind === "early_release") && (
              <select
                className="select"
                value={event.childcare ?? "home_with_dad"}
                onChange={(e) =>
                  void mutate({
                    type: "setChildcare",
                    date: event.start,
                    status: e.target.value as ChildcareStatus,
                  })
                }
              >
                {CHILDCARE.map((status) => (
                  <option key={status} value={status}>
                    {CHILDCARE_LABELS[status]}
                  </option>
                ))}
              </select>
            )}
            {event.id === "classes-resume" && (
              <label style={{ width: "100%" }}>
                Next library day
                <input
                  className="field"
                  type="date"
                  value={view.library.nextLibraryDay ?? ""}
                  onChange={(e) =>
                    void mutate({ type: "setNextLibraryDay", date: e.target.value || null })
                  }
                />
              </label>
            )}
          </div>
        ))}
      </section>

      <section className="glass card">
        <div className="brand-kicker">Specials & library schedule</div>
        <h2>Set the next newsletter in seconds</h2>
        <div className="special-grid">
          {view.scheduleDays.map((day) => (
            <div key={day.date} className="special-day">
              <div>
                <strong>{day.weekday}</strong>
                <div className="muted">{day.label}</div>
              </div>
              <div className="special-toggles">
                {SPECIALS.map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    className={`chip ${day.specials[kind] ? "active" : ""}`}
                    onClick={() => void mutate({ type: "toggleSpecial", date: day.date, kind })}
                  >
                    {SPECIAL_LABELS[kind]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function RockyTab({
  view,
  mutate,
}: {
  view: HearthView;
  mutate: ReturnType<typeof useHearth>["mutate"];
}) {
  const rows = [
    ["morningFeed", "Morning feed"],
    ["eveningFeed", "Evening feed"],
    ["walk", "Walk / yard time"],
    ["freshWater", "Fresh water"],
  ] as const;

  return (
    <>
      <section className="glass card">
        <div className="brand-kicker">Daily care</div>
        <h2>
          Rocky · {view.rocky.doneCount}/{view.rocky.total}
        </h2>
        {rows.map(([field, label]) => (
          <label key={field} className="check-row">
            <input
              type="checkbox"
              checked={view.rocky[field]}
              onChange={() => void mutate({ type: "toggleRocky", field })}
            />
            <span>{label}</span>
          </label>
        ))}
        <label style={{ display: "block", marginTop: 10 }}>
          Quick care note
          <textarea
            className="textarea"
            rows={3}
            defaultValue={view.rocky.careNote}
            onBlur={(event) => void mutate({ type: "setRockyNote", note: event.target.value })}
          />
        </label>
      </section>
      <section className="glass card">
        <div className="brand-kicker">Upcoming vet / care</div>
        <textarea
          className="textarea"
          rows={4}
          defaultValue={view.rocky.upcomingNotes}
          onBlur={(event) => void mutate({ type: "setRockyUpcoming", note: event.target.value })}
        />
      </section>
    </>
  );
}

function HomeTab({
  view,
  mutate,
}: {
  view: HearthView;
  mutate: ReturnType<typeof useHearth>["mutate"];
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ShoppingCategory>("Groceries");
  const [amount, setAmount] = useState("");
  const summary = useMemo(() => budgetSummary(view), [view]);

  return (
    <>
      <section className="glass card">
        <div className="brand-kicker">Shopping & spending log</div>
        <h2>{view.shopping.openCount} open items</h2>
        <p className="muted">Read-only tracking. No purchasing from this app.</p>
        <div className="form-row">
          <input className="field" placeholder="Item" value={name} onChange={(e) => setName(e.target.value)} />
          <select
            className="select"
            value={category}
            onChange={(e) => setCategory(e.target.value as ShoppingCategory)}
          >
            {SHOPPING_CATEGORIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <input
            className="field"
            placeholder="$"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button
            className="solid-btn"
            type="button"
            onClick={() => {
              if (!name.trim()) return;
              const parsed = amount.trim() ? Number(amount) : null;
              void mutate({
                type: "addShopping",
                name,
                category,
                amount: parsed !== null && Number.isFinite(parsed) ? parsed : null,
              });
              setName("");
              setAmount("");
            }}
          >
            Add
          </button>
        </div>
        {view.shopping.items.map((item) => (
          <label key={item.id} className="check-row">
            <input
              type="checkbox"
              checked={item.checked}
              onChange={() => void mutate({ type: "toggleShopping", id: item.id })}
            />
            <span style={{ flex: 1 }}>
              {item.name} · {item.category}
              {item.amount != null ? ` · $${item.amount.toFixed(2)}` : ""}
            </span>
          </label>
        ))}
        <div style={{ marginTop: 12 }}>
          {SHOPPING_CATEGORIES.map((item) => (
            <div key={item} className="list-row">
              <span style={{ flex: 1 }}>{item}</span>
              <strong>${view.shopping.totals[item].toFixed(2)}</strong>
            </div>
          ))}
          <div className="list-row">
            <span style={{ flex: 1 }}>Total logged</span>
            <strong>${view.shopping.grandTotal.toFixed(2)}</strong>
          </div>
        </div>
        <button
          className="ghost-btn"
          type="button"
          style={{ marginTop: 10 }}
          onClick={() => void navigator.clipboard.writeText(summary)}
        >
          Copy budget summary
        </button>
      </section>

      <section className="glass card">
        <div className="brand-kicker">Home projects</div>
        <h2>Corey&apos;s priority queue</h2>
        {view.projects.map((project) => (
          <div key={project.id} className="list-row" style={{ alignItems: "flex-start", flexDirection: "column" }}>
            <div style={{ display: "flex", width: "100%", gap: 8, alignItems: "center" }}>
              <strong style={{ flex: 1 }}>
                {project.order}. {project.name}
              </strong>
              <span className="badge">{PROJECT_STATUS_LABELS[project.status]}</span>
            </div>
            <select
              className="select"
              value={project.status}
              onChange={(e) =>
                void mutate({
                  type: "setProjectStatus",
                  id: project.id,
                  status: e.target.value as ProjectStatus,
                })
              }
            >
              {PROJECT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {PROJECT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
            <textarea
              className="textarea"
              rows={2}
              defaultValue={project.notes}
              onBlur={(e) =>
                void mutate({ type: "setProjectNotes", id: project.id, notes: e.target.value })
              }
            />
          </div>
        ))}
      </section>
    </>
  );
}

function budgetSummary(view: HearthView): string {
  const lines = [
    "Hearth Home budget summary",
    ...SHOPPING_CATEGORIES.map((category) => `${category}: $${view.shopping.totals[category].toFixed(2)}`),
    `Total: $${view.shopping.grandTotal.toFixed(2)}`,
    `Open items: ${view.shopping.openCount}`,
  ];
  return lines.join("\n");
}
