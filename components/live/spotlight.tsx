"use client";

import { useEffect } from "react";

/**
 * Pointer spotlight for bento panels (desktop, fine pointer only): a soft light follows the cursor
 * across the panel under it. One passive listener for the page; CSS draws the light (`.bento` in globals.css).
 */
export function Spotlight() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const el = (e.target as Element | null)?.closest?.<HTMLElement>(".bento, .bento-stack > .wrap");
        if (last && last !== el) last.style.removeProperty("--spot");
        last = el ?? null;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--spot", `${e.clientX - r.left}px ${e.clientY - r.top}px`);
      });
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
