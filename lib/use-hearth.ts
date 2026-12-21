"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LOCAL_EVENT, STORAGE_KEY, localMutate, localPayload } from "./local-store";
import { withBase } from "./site";
import type { HearthAction, HearthPayload } from "./types";

type Mode = "unknown" | "server" | "local";

async function serverAvailable(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4000);
    const response = await fetch(withBase("/api/state"), { cache: "no-store", signal: controller.signal });
    window.clearTimeout(timer);
    if (!response.ok) return false;
    const type = response.headers.get("content-type") ?? "";
    if (!type.includes("application/json")) return false;
    const data = (await response.json()) as Partial<HearthPayload>;
    return !!data && typeof data === "object" && "state" in data && "view" in data;
  } catch {
    return false;
  }
}

export function useHearth(pollMs = 1600) {
  const [payload, setPayload] = useState<HearthPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mode = useRef<Mode>("unknown");

  const refresh = useCallback(async () => {
    if (mode.current === "unknown") {
      mode.current = (await serverAvailable()) ? "server" : "local";
    }
    if (mode.current === "server") {
      try {
        const response = await fetch(withBase("/api/state"), { cache: "no-store" });
        if (!response.ok) throw new Error("server unavailable");
        const data = (await response.json()) as HearthPayload;
        setPayload(data);
        setError(null);
        return;
      } catch {
        mode.current = "local";
      }
    }
    try {
      setPayload(localPayload());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load Hearth Home");
    }
  }, []);

  const mutate = useCallback(async (action: HearthAction) => {
    if (mode.current !== "local") {
      try {
        const response = await fetch(withBase("/api/state"), {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(action),
        });
        if (response.ok) {
          const data = (await response.json()) as HearthPayload;
          if (data && "state" in data) {
            mode.current = "server";
            setPayload(data);
            return data;
          }
        }
      } catch {
        // fall through to local
      }
      mode.current = "local";
    }
    const data = localMutate(action);
    setPayload(data);
    return data;
  }, []);

  useEffect(() => {
    void refresh();
    const id = window.setInterval(() => {
      void refresh();
    }, pollMs);
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) void refresh();
    };
    const onLocal = () => void refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener(LOCAL_EVENT, onLocal);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(LOCAL_EVENT, onLocal);
    };
  }, [pollMs, refresh]);

  return { payload, error, refresh, mutate };
}
