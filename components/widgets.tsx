import type { HearthView } from "@/lib/types";

export type WidgetAppearance = "glass" | "tinted" | "light" | "dark";

function shortLibrary(view: HearthView): string {
  switch (view.library.status) {
    case "today":
      return "Return both books";
    case "tomorrow":
      return "Pack books tonight";
    case "unknown":
      return "Library day TBD";
    default:
      return "Not library day";
  }
}

export function WidgetSmall({ view }: { view: HearthView }) {
  return (
    <article className="widget small">
      <div className="widget-kicker">Library & School</div>
      <h3>{view.library.status === "today" ? "Library day" : view.dayModeLabel}</h3>
      <p>{shortLibrary(view)}</p>
      <p style={{ marginTop: 8, fontWeight: 700 }}>{view.library.returnedCount}/2 books</p>
      <p className="muted" style={{ marginTop: 6 }}>
        {view.breakCountdown ?? view.todaySpecialLabel}
      </p>
    </article>
  );
}

export function WidgetMedium({ view }: { view: HearthView }) {
  return (
    <article className="widget medium">
      <div className="widget-kicker">Today&apos;s Hearth</div>
      <h3>
        {view.dayModeLabel} · {view.weekday}
      </h3>
      <p>{view.library.headline}</p>
      <div className="widget-metrics">
        <div>
          <div className="widget-kicker">Pack</div>
          <strong>
            {view.morning.checked}/{view.morning.total}
          </strong>
        </div>
        <div>
          <div className="widget-kicker">Landing</div>
          <strong>
            {view.landing.skippedToday
              ? "Skipped"
              : `${view.landing.checked}/${view.landing.total}`}
          </strong>
        </div>
        <div>
          <div className="widget-kicker">Rocky</div>
          <strong>{view.rocky.morningFeed ? "AM fed" : "AM due"}</strong>
        </div>
      </div>
    </article>
  );
}

export function WidgetLarge({ view }: { view: HearthView }) {
  const next = view.upcoming.find(
    (event) => event.kind === "no_school" || event.kind === "early_release",
  );
  return (
    <article className="widget large">
      <div className="widget-kicker">Family Command</div>
      <h3>Hearth Home · {view.dayModeLabel}</h3>
      <p className="muted">{view.longDate}</p>
      <p style={{ marginTop: 10 }}>{view.library.headline}</p>
      <div className="widget-metrics">
        <div>
          <div className="widget-kicker">Pack</div>
          <strong>
            {view.morning.checked}/{view.morning.total}
          </strong>
        </div>
        <div>
          <div className="widget-kicker">Streak</div>
          <strong>{view.landing.streak} days</strong>
        </div>
        <div>
          <div className="widget-kicker">Rocky</div>
          <strong>
            {view.rocky.doneCount}/{view.rocky.total}
          </strong>
        </div>
      </div>
      <ul>
        <li>
          Landing:{" "}
          {view.landing.skippedToday
            ? "skipped on this no-school day"
            : view.landing.complete
              ? "same spot, done"
              : "coat, jacket, shoes, backpack"}
        </li>
        <li>
          Next no-school: {next ? `${next.title} · ${next.detail}` : "None flagged"}
          {next?.childcare ? ` · ${next.childcare.replaceAll("_", " ")}` : ""}
        </li>
        <li>{view.shopping.openCount} shopping items still open</li>
        <li>{view.breakCountdown ?? view.todaySpecialLabel}</li>
      </ul>
    </article>
  );
}

export function HomeScreenWidgets({
  view,
  appearance,
}: {
  view: HearthView;
  appearance: WidgetAppearance;
}) {
  return (
    <div className={`widget-canvas appearance-${appearance}`}>
      <div style={{ display: "flex", gap: 12 }}>
        <WidgetSmall view={view} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <div className="muted" style={{ fontSize: 12 }}>
            {view.timeLabel} CT
          </div>
          <strong style={{ fontSize: 28, lineHeight: 1 }}>{view.weekday}</strong>
        </div>
      </div>
      <WidgetMedium view={view} />
      <WidgetLarge view={view} />
    </div>
  );
}
