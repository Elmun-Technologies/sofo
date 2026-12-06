"use client";

import { useState } from "react";

type Tab = { key: string; label: string; count: number; content: React.ReactNode };

/** Stream / Rent / Buy tabs. Content is server-rendered; this only switches visibility. */
export function WhereToWatchTabs({ heading, where, tabs, footer }: { heading: string; where?: string; tabs: Tab[]; footer: React.ReactNode }) {
  const available = tabs.filter((t) => t.count > 0);
  const [active, setActive] = useState(available[0]?.key ?? tabs[0]?.key);
  return (
    <section aria-labelledby="wtw" className="h-fit rounded-[20px] bg-[#0d0e11]/85 p-3.5 ring-1 ring-[#25262c] backdrop-blur-xl ring-inset md:rounded-[22px] md:p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="wtw" className="text-[17px] font-extrabold md:text-lg">
          {heading}
        </h2>
        {where ? <span className="text-xs text-[#9aa0ab]">{where}</span> : null}
      </div>
      <div role="tablist" aria-label="Offer type" className="mt-3 mb-2 flex gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            type="button"
            aria-selected={active === t.key}
            disabled={t.count === 0}
            onClick={() => setActive(t.key)}
            className={`h-8 rounded-[9px] px-3 text-xs font-bold transition-colors disabled:opacity-35 ${active === t.key ? "bg-white text-[#0d0e11]" : "bg-[#25262c] text-white hover:bg-[#30323a]"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.key} role="tabpanel" hidden={active !== t.key}>
          {t.content}
        </div>
      ))}
      <div className="mt-2 border-t border-[#25262c] pt-3">{footer}</div>
    </section>
  );
}
