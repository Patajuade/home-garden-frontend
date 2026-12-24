"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function FocusNewPage() {
  const pathname = usePathname();

  useEffect(() => {
    function focusNewPage() {
      document.querySelector("main")?.focus({ preventScroll: true });
    }
    // A cleanup runs when the address changes, but not on the first page.
    return focusNewPage;
  }, [pathname]);

  return null;
}
