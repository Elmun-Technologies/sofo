"use client";

import { useId, useState } from "react";

type Tone = "dark" | "light";

/**
 * Small segmented tabs over server-rendered panels (all panels ship in the HTML; only one is shown).
 * Arrow keys move between tabs (WAI-ARIA tabs pattern, automatic activation).
 */
export function SegmentTabs({ labels, panels, tone = "light", label, className = "", headClassName = "", head }: { labels: string[]; panels: React.ReactNode[]; tone?: Tone; label: string; className?: string; headClassName?: string; head?: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const on = tone === "dark" ? "bg-white text-[#0d0e11]" : "bg-[#111317] text-white";
  const off = tone === "dark" ? "bg-[#25262c] text-[#c7cad1] hover:text-white" : "bg-[#f1f2f4] text-[#4b5263] hover:text-[#111317]";

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + labels.length) % labels.length;
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <div className={className}>
      <div className={headClassName}>
        {head}
        <div role="tablist" aria-label={label} className="no-scrollbar flex gap-1.5 overflow-x-auto" onKeyDown={onKey}>
          {labels.map((l, i) => (
            <button
              key={l}
              id={`${id}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls={`${id}-panel-${i}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`h-8 shrink-0 rounded-[9px] px-3 text-[13px] font-bold whitespace-nowrap transition-colors md:h-9 md:rounded-[10px] md:px-3.5 ${i === active ? on : off}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      {panels.map((p, i) => (
        <div key={i} id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={i !== active}>
          {p}
        </div>
      ))}
    </div>
  );
}
