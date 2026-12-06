"use client";

import { useEffect, useState } from "react";

export type TitleTab = { id: string; label: string };

/**
 * santehnika product-page tabs: a sticky row of anchors under the hero. All sections stay rendered
 * (SEO, no hidden content); the active tab follows the scroll position.
 */
export function TitleTabs({ tabs, action }: { tabs: TitleTab[]; action?: React.ReactNode }) {
  const [active, setActive] = useState(tabs[0]?.id);
  useEffect(() => {
    const els = tabs.map((t) => document.getElementById(t.id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((en) => en.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-200px 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [tabs]);

  return (
    <nav aria-label="On this page" className="sticky top-[72px] z-30 md:top-[128px]">
      <div className="bento flex items-center gap-2 p-1.5 shadow-[0_1px_0_#e3e5e9] md:p-2">
        <ul className="no-scrollbar flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <li key={t.id} className="shrink-0">
              <a
                href={`#${t.id}`}
                onClick={() => setActive(t.id)}
                aria-current={active === t.id ? "true" : undefined}
                className={`flex h-9 items-center rounded-[12px] px-3.5 text-[13px] font-bold whitespace-nowrap transition-colors md:h-10 md:px-4 md:text-sm ${
                  active === t.id ? "bg-[#111317] text-white hover:text-white" : "text-text hover:bg-[#f1f2f4] hover:text-text"
                }`}
              >
                {t.label}
              </a>
            </li>
          ))}
        </ul>
        {action ? <div className="hidden shrink-0 lg:block">{action}</div> : null}
      </div>
    </nav>
  );
}
