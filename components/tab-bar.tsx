"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { EditionRoutes } from "@/lib/editions";
import { BookmarkIcon, ClockIcon, GridIcon, HomeIcon, PlayIcon, SearchIcon } from "./icons";

/**
 * Mobile (xs/sm) bottom tab bar: Home, Catalogue, Search, New, My list.
 * `free` replaces My list with the free hub (US pages: no My list yet).
 */
export function TabBar({ routes, free }: { routes: EditionRoutes; free?: string }) {
  const pathname = usePathname();
  const tabs = [
    { href: routes.home, label: "Home", Icon: HomeIcon },
    { href: routes.catalog, label: "Catalogue", Icon: GridIcon },
    { href: routes.search, label: "Search", Icon: SearchIcon },
    { href: routes.newLeaving, label: "New", Icon: ClockIcon },
    free ? { href: free, label: "Free", Icon: PlayIcon } : { href: routes.myList, label: "My list", Icon: BookmarkIcon },
  ];

  return (
    <nav aria-label="Tabs" className="fixed inset-x-2.5 bottom-[calc(8px+env(safe-area-inset-bottom))] z-40 md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5 gap-0.5 rounded-[26px] bg-[#16171b]/80 p-1.5 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.8)] ring-1 ring-white/10 backdrop-blur-xl backdrop-saturate-150 ring-inset">
        {tabs.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-[54px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10.5px] font-semibold transition duration-200 ease-out active:scale-95 hover:text-text ${active ? "bg-white/[0.09] text-text" : "text-text-3"}`}
              >
                <Icon className={`size-[22px] transition-colors ${active ? "text-orange" : ""}`} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
