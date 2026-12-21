// Static GitHub Pages build is served under /hearth-home.
export const BASE_PATH = "/hearth-home";
export const PAGES_ORIGIN = "https://sperrycorey-artjunky88.github.io";
export const SNAPSHOT_PATH = `${BASE_PATH}/api/widgets/snapshot.json`;
export const SNAPSHOT_URL = `${PAGES_ORIGIN}${SNAPSHOT_PATH}`;

export function withBase(path: string): string {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}
