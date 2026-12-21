# Hearth Home

Home & family execution — one live system across webpage, iPhone app, and iOS 27 widgets.

## Surfaces

- `/` — editorial showcase and live command center
- `/app` — installable mobile-first PWA
- `/widgets` — iOS 27 Liquid Glass / Tinted widget studio
- `/api/widgets/snapshot` — live JSON for Scriptable widgets

## Run

```bash
npm install
npm run dev
```

The household store is a file-backed JSON document at `data/hearth-state.json`. Toggles in `/app` persist across reload and update `/`, `/widgets`, and the snapshot endpoint.

## iPhone widgets without a Mac

1. Install Scriptable from the App Store.
2. Open `/widgets` on the published host, then Copy Script or Download `.js`.
3. Add a Scriptable widget to the Home Screen.

A WidgetKit reference file is available at `/api/widgets/swift?download=1`.
