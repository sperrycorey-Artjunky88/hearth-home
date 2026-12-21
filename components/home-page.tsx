"use client";

import Image from "next/image";
import Link from "next/link";
import { withBase } from "@/lib/site";
import { DayModeSwitcher } from "@/components/day-mode-switcher";
import { HomeScreenWidgets, WidgetMedium, WidgetSmall } from "@/components/widgets";
import { useHearth } from "@/lib/use-hearth";

export function HomePage() {
  const { payload, error, mutate } = useHearth();
  const view = payload?.view;

  return (
    <div className="site-shell">
      <header className="topbar">
        <Link href="/" className="brand-mark">
          <Image src={withBase("/icons/icon.svg")} alt="" width={42} height={42} />
          <span>
            <span className="brand-kicker">Core-OS family suite</span>
            <span className="brand-name">Hearth Home</span>
          </span>
        </Link>
        <nav className="nav-pills">
          <Link href="/app">Open app</Link>
          <Link href="/widgets">Widget studio</Link>
        </nav>
      </header>

      <section className="hero">
        <div>
          <div className="brand-kicker">Monday · Winter light · America/Chicago</div>
          <h1>Hearth Home</h1>
          <p>
            Home & family execution — one live system across webpage, iPhone app, and iOS 27
            widgets.
          </p>
        </div>
        <div className="glass panel">
          <div className="brand-kicker">Household</div>
          <p style={{ margin: "8px 0 0", fontSize: 18 }}>
            Corey, Serenity, and Rocky. One calm command center for school mornings, landing-spot
            habits, dog care, and the home list.
          </p>
        </div>
      </section>

      {!view ? (
        <div className="glass panel">{error ?? "Warming the hearth…"}</div>
      ) : (
        <>
          <section className="glass panel">
            <div className="brand-kicker">Today at a glance · live</div>
            <h2 className="section-title">{view.longDate}</h2>
            <p className="muted">
              {view.dayModeLabel}
              {view.breakCountdown ? ` · ${view.breakCountdown}` : ""} · synced from the shared
              store
            </p>
            <div className="glance-bar">
              {view.glance.map((item) => (
                <div key={item.id} className="glance-item glass">
                  <small>{item.label}</small>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
            <DayModeSwitcher
              value={view.dayMode}
              onChange={(dayMode) => void mutate({ type: "setDayMode", dayMode })}
            />
          </section>

          <section className="preview-grid">
            <div>
              <div className="brand-kicker">iPhone 16 Pro Max · App</div>
              <h2 className="section-title">Live family app</h2>
              <p className="muted">
                The same persisted state drives this preview and the installable PWA at /app.
              </p>
              <div className="phone" style={{ marginTop: 16 }}>
                <div className="phone-screen">
                  <div className="phone-island" />
                  <div className="phone-scroll">
                    <div className="brand-kicker">Today</div>
                    <h3 className="serif" style={{ margin: "4px 0 10px", fontSize: 28 }}>
                      {view.dayModeLabel}
                    </h3>
                    <div className="glass card">
                      <strong>{view.library.headline}</strong>
                      <p className="muted" style={{ margin: "6px 0 0" }}>
                        Books returned {view.library.returnedCount}/2
                      </p>
                    </div>
                    <div className="glass card">
                      Morning pack {view.morning.checked}/{view.morning.total}
                    </div>
                    <div className="glass card">
                      Landing spot{" "}
                      {view.landing.skippedToday
                        ? "skipped today"
                        : `${view.landing.checked}/${view.landing.total}`}
                    </div>
                    <WidgetSmall view={view} />
                    <div style={{ height: 10 }} />
                    <WidgetMedium view={view} />
                  </div>
                </div>
              </div>
              <p style={{ marginTop: 14 }}>
                <Link className="solid-btn" href="/app">
                  Open the iPhone app
                </Link>
              </p>
            </div>

            <div>
              <div className="brand-kicker">iOS 27 · Liquid Glass</div>
              <h2 className="section-title">Home Screen widgets</h2>
              <p className="muted">
                Small, medium, and large widgets read `/api/widgets/snapshot.json` and update with the
                rest of the suite.
              </p>
              <div className="phone appearance-glass" style={{ marginTop: 16 }}>
                <div className="phone-screen">
                  <div className="phone-island" />
                  <HomeScreenWidgets view={view} appearance="glass" />
                </div>
              </div>
              <p style={{ marginTop: 14 }}>
                <Link className="solid-btn" href="/widgets">
                  Open widget studio
                </Link>
              </p>
            </div>
          </section>

          <section>
            <div className="brand-kicker">Architecture</div>
            <h2 className="section-title">Three surfaces, one live snapshot</h2>
            <div className="pillars">
              <article className="glass pillar">
                <div className="brand-kicker">01 · Webpage</div>
                <h3 className="serif">Showcase & command</h3>
                <p className="muted">
                  Editorial home for the household, with a live glance bar and day-mode testing.
                </p>
              </article>
              <article className="glass pillar">
                <div className="brand-kicker">02 · App</div>
                <h3 className="serif">Pocket execution</h3>
                <p className="muted">
                  Installable PWA for checklists, school lookahead, Rocky, shopping, and projects.
                </p>
              </article>
              <article className="glass pillar">
                <div className="brand-kicker">03 · Widgets</div>
                <h3 className="serif">/api/widgets/snapshot.json</h3>
                <p className="muted">
                  Webpage, app, and Scriptable widgets all read and write the same server store, then
                  refresh from the snapshot JSON.
                </p>
              </article>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
