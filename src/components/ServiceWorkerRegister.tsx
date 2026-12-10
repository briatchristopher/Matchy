"use client";

import { useEffect } from "react";

/** Enregistre le service worker (nécessaire pour l'installation PWA et, plus tard, les notifications). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch(() => {
        // Pas bloquant : l'appli fonctionne sans service worker.
      });
  }, []);
  return null;
}
