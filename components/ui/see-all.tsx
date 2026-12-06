import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

/** Round orange arrow button used on "See all" links. */
export function SeeAll({ href, label = "See all", tone = "light", showLabel = false }: { href: string; label?: string; tone?: "light" | "dark"; showLabel?: boolean }) {
  return (
    <Link href={href} className={`group/see inline-flex shrink-0 items-center gap-2 text-sm font-bold ${tone === "dark" ? "text-white hover:text-white" : "text-text hover:text-text"}`}>
      <span className={showLabel ? "" : "max-sm:sr-only"}>{label}</span>
      <span aria-hidden="true" className="inline-flex size-8 items-center justify-center rounded-full bg-orange text-[#111317] transition-transform duration-200 group-hover/see:translate-x-0.5">
        <ArrowRightIcon className="size-4" />
      </span>
    </Link>
  );
}
