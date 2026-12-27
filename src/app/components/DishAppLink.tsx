"use client";

import { useEffect, useRef } from "react";

export default function DishAppLink({ href }: { href: string }) {
  const opened = useRef(false);
  useEffect(() => {
    // Keep the native handoff for direct iOS shares. Browsing the gallery stays on the web.
    const navigation = performance.getEntriesByType("navigation")[0];
    const ios =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (!opened.current && ios && navigation?.name.split("#")[0] === location.href.split("#")[0]) {
      opened.current = true;
      location.href = href;
    }
  }, [href]);

  return (
    <a className="button" href={href}>
      Open in FoodieLog
    </a>
  );
}
