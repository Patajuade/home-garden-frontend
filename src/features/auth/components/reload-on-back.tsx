"use client";

import { useEffect } from "react";

export function ReloadOnBack() {
  useEffect(() => {
    function reload(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", reload);
    return () => window.removeEventListener("pageshow", reload);
  }, []);

  return null;
}
