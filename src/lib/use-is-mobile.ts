"use client";

import { useEffect, useState } from "react";

// True below Tailwind's md breakpoint (768px). False on the server and on first render, so
// hydration matches; it updates right after.
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return isMobile;
}
