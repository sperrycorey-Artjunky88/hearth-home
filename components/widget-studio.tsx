"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DayModeSwitcher } from "@/components/day-mode-switcher";
import { HomeScreenWidgets, type WidgetAppearance } from "@/components/widgets";
import { useHearth } from "@/lib/use-hearth";
import { buildScriptableSource, buildSwiftReference, type ScriptableSize } from "@/lib/scriptable";
import { SNAPSHOT_PATH, SNAPSHOT_URL, withBase } from "@/lib/site";

const APPEARANCES: { id: WidgetAppearance; label: string }[] = [
  { id: "glass", label: "Liquid Glass" },
  { id: "tinted", label: "Tinted" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

export function WidgetStudio() {
  const { payload, error, mutate } = useHearth();
  const [appearance, setAppearance] = useState<WidgetAppearance>("glass");
  const [scripts, setScripts] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<string | null>(null);
  const view = payload?.view;

  useEffect(() => {
    const entries = (["small", "medium", "large"] as const).map(
      (size) => [size, buildScriptableSource(size, SNAPSHOT_URL)] as const,
    );
    setScripts(Object.fromEntries(entries));
  }, []);

  function downloadText(filename: string, text: string, type: string) {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyScript(size: string) {
    const text = scripts[size] ?? buildScriptableSource(size as ScriptableSize, SNAPSHOT_URL);
    await navigator.clipboard.writeText(text);
    setCopied(size);
    window.setTimeout(() => setCopied(null), 1600);
  }

  return (
    <div className="site-shell">
      <header className="topbar">
        <Link href="/" className="brand-mark">
          <Image src={withBase("/icons/icon.svg")} alt="" width={42} height={42} />
          <span>
            <span className="brand-kicker">iOS 27 studio</span>
            <span className="brand-name">Hearth Widgets</span>
          </span>
        </Link>
        <nav className="nav-pills">
          <Link href="/">Webpage</Link>
          <Link href="/app">App</Link>
        </nav>
      </header>

      <section className="hero">
        <div>
          <div className="brand-kicker">Live Home Screen Studio</div>
          <h1>Liquid Glass widgets</h1>
          <p>
            Preview Small, Medium, and Large widgets on an iPhone 16 Pro Max canvas, then install
            the real no-Mac Scriptable versions from the same snapshot.
          </p>
        </div>
        <div className="glass panel">
          <div className="mode-row">
            {APPEARANCES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip ${appearance === item.id ? "active" : ""}`}
                onClick={() => setAppearance(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {!view ? (
        <div className="glass panel">{error ?? "Loading widgets…"}</div>
      ) : (
        <div className="studio-layout">
          <div className={`phone appearance-${appearance}`}>
            <div className="phone-screen">
              <div className="phone-island" />
              <HomeScreenWidgets view={view} appearance={appearance} />
            </div>
          </div>

          <div>
            <section className="glass panel" style={{ marginBottom: 16 }}>
              <div className="brand-kicker">Quick test toggles</div>
              <h2 className="section-title">Watch all 3 widgets update</h2>
              <DayModeSwitcher
                value={view.dayMode}
                onChange={(dayMode) => void mutate({ type: "setDayMode", dayMode })}
              />
              <div className="mode-row" style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="chip"
                  onClick={() => void mutate({ type: "setDayMode", dayMode: "library_day" })}
                >
                  Flip to Library Day
                </button>
                <button
                  type="button"
                  className="chip"
                  onClick={() => void mutate({ type: "toggleRocky", field: "morningFeed" })}
                >
                  {view.rocky.morningFeed ? "Uncheck Rocky AM feed" : "Check Rocky morning feed"}
                </button>
                <button
                  type="button"
                  className="chip"
                  onClick={() => void mutate({ type: "toggleMorning", id: "water" })}
                >
                  Toggle water bottle
                </button>
              </div>
              <p className="muted" style={{ marginTop: 12 }}>
                Snapshot: <a href={SNAPSHOT_PATH}>/hearth-home/api/widgets/snapshot.json</a>
              </p>
            </section>

            <section className="glass panel script-card">
              <div className="brand-kicker">Real no-Mac iPhone delivery</div>
              <h2 className="section-title">Scriptable widgets</h2>
              <ol className="install-steps">
                <li>Install free Scriptable from the App Store.</li>
                <li>Paste the script for Small, Medium, or Large.</li>
                <li>Add a Scriptable widget to the Home Screen and choose that script.</li>
              </ol>
              {(["small", "medium", "large"] as const).map((size) => (
                <article key={size} className="card glass">
                  <h3 style={{ textTransform: "capitalize" }}>{size} widget</h3>
                  <div className="mode-row">
                    <button type="button" className="solid-btn" onClick={() => void copyScript(size)}>
                      {copied === size ? "Copied" : "Copy Script"}
                    </button>
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() =>
                        downloadText(
                          "hearth-" + size + ".js",
                          scripts[size] ?? buildScriptableSource(size, SNAPSHOT_URL),
                          "text/javascript",
                        )
                      }
                    >
                      Download .js
                    </button>
                  </div>
                  <pre>{scripts[size] ?? "Preparing script…"}</pre>
                </article>
              ))}
              <button
                type="button"
                className="solid-btn"
                onClick={() => downloadText("HearthWidgets.swift", buildSwiftReference(SNAPSHOT_URL), "text/plain")}
              >
                Download HearthWidgets.swift
              </button>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
