import { SeeAll } from "./see-all";

type Props = {
  /** Light part of the split heading. */
  title: React.ReactNode;
  /** The one bold word (800). */
  bold?: React.ReactNode;
  id?: string;
  sub?: React.ReactNode;
  href?: string;
  linkLabel?: string;
  dark?: boolean;
  as?: "h1" | "h2" | "h3";
  size?: "md" | "lg";
  action?: React.ReactNode;
  className?: string;
};

/** v3 panel heading: QClay split type (light + one bold word), optional sub line and round "See all" arrow. */
export function BentoHead({ title, bold, id, sub, href, linkLabel = "See all", dark, as: H = "h2", size = "md", action, className = "" }: Props) {
  return (
    <div className={`flex items-end justify-between gap-4 ${className}`}>
      <div className="min-w-0">
        <H id={id} className={`text-split scroll-mt-44 ${dark ? "text-white/75 [&_b]:text-white" : "text-text-2 [&_b]:text-text"} ${size === "lg" ? "text-[28px] md:text-[44px]" : "text-[22px] md:text-[30px]"}`}>
          {title}
          {bold ? (
            <>
              {" "}
              <b>{bold}</b>
            </>
          ) : null}
        </H>
        {sub ? <p className={`mt-1.5 text-[13px] md:text-sm ${dark ? "text-[#9aa0ab]" : "text-text-3"}`}>{sub}</p> : null}
      </div>
      {action}
      {href ? <SeeAll href={href} label={linkLabel} tone={dark ? "dark" : "light"} /> : null}
    </div>
  );
}
