// Generates the static widget snapshot for GitHub Pages from the same seed the server uses.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { buildSnapshot } from "../lib/domain";
import { createSeed } from "../lib/seed";

const snapshot = buildSnapshot(createSeed());
const out = path.join(process.cwd(), "public", "api", "widgets", "snapshot.json");
await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
console.log("wrote", out, snapshot.today, snapshot.dayMode);
