export type ScriptableSize = "small" | "medium" | "large";

export function buildScriptableSource(size: ScriptableSize, snapshotUrl: string): string {
  const family = size === "small" ? "small" : size === "medium" ? "medium" : "large";
  return `// Hearth Home · ${family} widget
// Paste into Scriptable, then add a Scriptable widget to the Home Screen.
// Live data: ${snapshotUrl}

const SNAPSHOT_URL = ${JSON.stringify(snapshotUrl)};
const SIZE = ${JSON.stringify(size)};

const C = {
  ink: new Color("#2C2118"),
  muted: new Color("#6F6256"),
  cream: new Color("#FFF8F0"),
  linen: new Color("#F3E6D4"),
  terracotta: new Color("#C45C3E"),
  amber: new Color("#D4924A"),
  espresso: new Color("#3A2A20"),
  good: new Color("#3F6B4A"),
};

async function loadSnapshot() {
  const req = new Request(SNAPSHOT_URL);
  req.timeoutInterval = 12;
  return await req.loadJSON();
}

function paintBackground(widget) {
  const gradient = new LinearGradient();
  gradient.colors = [C.cream, C.linen];
  gradient.locations = [0, 1];
  widget.backgroundGradient = gradient;
  widget.setPadding(14, 14, 14, 14);
}

function addKicker(stack, text) {
  const label = stack.addText(text.toUpperCase());
  label.font = Font.semiboldSystemFont(10);
  label.textColor = C.terracotta;
  label.lineLimit = 1;
}

function addTitle(stack, text, size) {
  const label = stack.addText(text);
  label.font = Font.boldSystemFont(size);
  label.textColor = C.ink;
  label.lineLimit = 2;
  label.minimumScaleFactor = 0.8;
}

function addBody(stack, text) {
  const label = stack.addText(text);
  label.font = Font.systemFont(12);
  label.textColor = C.muted;
  label.lineLimit = 2;
}

function addMetric(row, label, value) {
  const cell = row.addStack();
  cell.layoutVertically();
  const k = cell.addText(label.toUpperCase());
  k.font = Font.semiboldSystemFont(9);
  k.textColor = C.terracotta;
  const v = cell.addText(value);
  v.font = Font.semiboldSystemFont(13);
  v.textColor = C.ink;
  v.lineLimit = 1;
  v.minimumScaleFactor = 0.7;
}

function libraryLine(data) {
  return data.library.headline;
}

function packLine(data) {
  return data.morningPack.checked + "/" + data.morningPack.total + " packed";
}

function landingLine(data) {
  if (data.landingSpot.skippedToday) return "Landing skipped";
  return data.landingSpot.checked + "/" + data.landingSpot.total + " landing";
}

function rockyLine(data) {
  return data.rocky.morningFeed ? "Rocky AM fed" : "Rocky AM feed due";
}

async function createWidget(data) {
  const widget = new ListWidget();
  paintBackground(widget);
  widget.url = SNAPSHOT_URL.replace(/\/api\/widgets\/snapshot(\.json)?$/, "/app/");

  if (SIZE === "small") {
    addKicker(widget, "Library & School");
    widget.addSpacer(6);
    addTitle(widget, data.library.status === "today" ? "Library day" : data.dayModeLabel, 16);
    widget.addSpacer(4);
    addBody(widget, libraryLine(data));
    widget.addSpacer(8);
    const badge = widget.addText(data.library.returnedCount + "/2 books");
    badge.font = Font.semiboldSystemFont(12);
    badge.textColor = C.espresso;
    widget.addSpacer(4);
    addBody(widget, data.school.breakCountdown || data.school.todaySpecial);
  }

  if (SIZE === "medium") {
    addKicker(widget, "Today's Hearth");
    widget.addSpacer(4);
    addTitle(widget, data.dayModeLabel + " · " + data.weekday, 16);
    widget.addSpacer(8);
    addBody(widget, libraryLine(data));
    widget.addSpacer(10);
    const row = widget.addStack();
    row.layoutHorizontally();
    addMetric(row, "Pack", packLine(data));
    row.addSpacer();
    addMetric(row, "Landing", landingLine(data));
    row.addSpacer();
    addMetric(row, "Rocky", rockyLine(data));
  }

  if (SIZE === "large") {
    addKicker(widget, "Family Command");
    widget.addSpacer(4);
    addTitle(widget, "Hearth Home · " + data.dayModeLabel, 18);
    widget.addSpacer(4);
    addBody(widget, data.longDate || (data.weekday + " · " + data.today));
    widget.addSpacer(10);
    addBody(widget, libraryLine(data));
    widget.addSpacer(8);
    const row = widget.addStack();
    row.layoutHorizontally();
    addMetric(row, "Pack", packLine(data));
    row.addSpacer();
    addMetric(row, "Landing", data.landingSpot.skippedToday ? "Skipped" : data.landingSpot.streak + "-day streak");
    row.addSpacer();
    addMetric(row, "Rocky", data.rocky.doneCount + "/" + data.rocky.total);
    widget.addSpacer(10);
    const next = data.school.nextNoSchool;
    addBody(
      widget,
      next
        ? "Next no-school: " + next.title + (next.childcareLabel ? " · " + next.childcareLabel : "")
        : "No upcoming no-school flag"
    );
    widget.addSpacer(4);
    addBody(widget, data.shopping.openCount + " shopping items still open");
    widget.addSpacer(4);
    addBody(widget, data.school.breakCountdown || data.school.todaySpecial);
  }

  widget.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);
  return widget;
}

const data = await loadSnapshot();
const widget = await createWidget(data);
if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  if (SIZE === "small") await widget.presentSmall();
  else if (SIZE === "medium") await widget.presentMedium();
  else await widget.presentLarge();
}
Script.complete();
`;
}

export function buildSwiftReference(snapshotUrl: string): string {
  return `// HearthWidgets.swift
// WidgetKit reference for cloud-build workflows.
// Point snapshotURL at your live Hearth Home host.

import WidgetKit
import SwiftUI

private let snapshotURL = URL(string: ${JSON.stringify(snapshotUrl)})!

struct HearthSnapshot: Decodable {
    struct Library: Decodable {
        let headline: String
        let returnedCount: Int
        let status: String
    }
    struct School: Decodable {
        let todaySpecial: String
        let breakCountdown: String?
    }
    struct Pack: Decodable {
        let checked: Int
        let total: Int
    }
    struct Landing: Decodable {
        let checked: Int
        let total: Int
        let streak: Int
        let skippedToday: Bool
    }
    struct Rocky: Decodable {
        let morningFeed: Bool
        let doneCount: Int
        let total: Int
    }
    struct Shopping: Decodable { let openCount: Int }

    let dayModeLabel: String
    let weekday: String
    let today: String
    let library: Library
    let school: School
    let morningPack: Pack
    let landingSpot: Landing
    let rocky: Rocky
    let shopping: Shopping
}

struct HearthEntry: TimelineEntry {
    let date: Date
    let snapshot: HearthSnapshot?
}

struct HearthProvider: TimelineProvider {
    func placeholder(in context: Context) -> HearthEntry {
        HearthEntry(date: Date(), snapshot: nil)
    }

    func getSnapshot(in context: Context, completion: @escaping (HearthEntry) -> Void) {
        Task { completion(HearthEntry(date: Date(), snapshot: try? await fetch())) }
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<HearthEntry>) -> Void) {
        Task {
            let snap = try? await fetch()
            let entry = HearthEntry(date: Date(), snapshot: snap)
            let next = Calendar.current.date(byAdding: .minute, value: 15, to: Date()) ?? Date()
            completion(Timeline(entries: [entry], policy: .after(next)))
        }
    }

    private func fetch() async throws -> HearthSnapshot {
        let (data, _) = try await URLSession.shared.data(from: snapshotURL)
        return try JSONDecoder().decode(HearthSnapshot.self, from: data)
    }
}

struct HearthWidgetView: View {
    var entry: HearthEntry
    @Environment(\\.widgetFamily) var family

    var body: some View {
        let snap = entry.snapshot
        VStack(alignment: .leading, spacing: 6) {
            Text("HEARTH HOME")
                .font(.caption2.weight(.semibold))
                .foregroundStyle(Color(red: 0.77, green: 0.36, blue: 0.24))
            Text(snap?.dayModeLabel ?? "Hearth Home")
                .font(.headline)
            Text(snap?.library.headline ?? "Loading live snapshot…")
                .font(.caption)
                .foregroundStyle(.secondary)
            if family != .systemSmall {
                Text("Pack \\(snap?.morningPack.checked ?? 0)/\\(snap?.morningPack.total ?? 0)  ·  Rocky \\(snap?.rocky.doneCount ?? 0)/\\(snap?.rocky.total ?? 4)")
                    .font(.caption.weight(.semibold))
            }
            if family == .systemLarge {
                Text("Landing streak \\(snap?.landingSpot.streak ?? 0)  ·  \\(snap?.shopping.openCount ?? 0) shopping items")
                    .font(.caption)
            }
            Spacer()
            Text(snap?.school.breakCountdown ?? snap?.school.todaySpecial ?? "")
                .font(.caption2)
        }
        .padding()
        .containerBackground(for: .widget) {
            LinearGradient(
                colors: [Color(red: 1.0, green: 0.97, blue: 0.94), Color(red: 0.95, green: 0.90, blue: 0.83)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        }
    }
}

struct HearthHomeWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "HearthHomeWidget", provider: HearthProvider()) { entry in
            HearthWidgetView(entry: entry)
        }
        .configurationDisplayName("Hearth Home")
        .description("Live family snapshot from /api/widgets/snapshot.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}
`;
}
