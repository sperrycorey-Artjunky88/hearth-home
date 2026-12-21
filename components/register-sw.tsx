"use client";

import { useEffect } from "react";
import { withBase } from "@/lib/site";

export function RegisterSW() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    void navigator.serviceWorker.register(withBase("/sw.js"), { scope: withBase("/") });
  }, []);
  return null;
}
