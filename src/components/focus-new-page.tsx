"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function FocusNewPage() {
  const pathname = usePathname();

  useEffect(() => {
    function focusNewPage() {
      document.querySelector("main")?.focus({ preventScroll: true });
    }
    return focusNewPage;
  }, [pathname]);

  return null;
}
