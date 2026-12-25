"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            console.log("[QuranPulse PWA] Service Worker registered with scope:", registration.scope);
          })
          .catch((error) => {
            console.error("[QuranPulse PWA] Service Worker registration failed:", error);
          });
      });
    }
  }, []);

  return null;
}
