import Link from "next/link";
import { EditionLabel } from "@/components/admin/edition-label";
import { AdminHeader, Panel, TableScroll, tableClass, tdClass, thClass, trClass } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { adminEdition, adminHref } from "@/lib/admin/edition";
import { loadMonth, parseMonth, summarizeMonth, type ReportEvent } from "@/lib/admin/report";
import { paths, type Edition } from "@/lib/editions";
import { formatDate } from "@/lib/format";
import { langName } from "@/lib/lang";

export const metadata = { title: "Monthly report" };
export const dynamic = "force-dynamic";

const LIST = 25;

/** V8 — what changed on the services in one month. Raw material for a press post; an editor writes the text. */
export default async function AdminReport({ searchParams }: PageProps<"/admin/report">) {
  const sp = await searchParams;
  const e = adminEdition(sp.edition);
  const month = parseMonth(sp.month);
  const r = summarizeMonth(await loadMonth(e, month.from, month.to), e.contentLang);
  const label = formatDate(month.from, { month: "long", year: "numeric" });

  return (
    <>
      <AdminHeader title="Monthly report" right={<EditionLabel edition={e} />} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Link href={adminHref("/admin/report", e, { month: month.prev })} className={buttonClass("ghost", "sm")}>
          ← {month.prev}
        </Link>
        {month.next ? (
          <Link href={adminHref("/admin/report", e, { month: month.next })} className={buttonClass("ghost", "sm")}>
            {month.next} →
          </Link>
        ) : null}
        <a href={adminHref("/admin/report/csv", e, { month: month.key })} className={`${buttonClass("primary", "sm")} ml-auto`}>
          Download CSV
        </a>
      </div>
      <Panel title={`${label} · ${e.countryName}`}>
        {r.rows.length === 0 ? (
          <p className="py-2 text-sm text-text-3">No recorded changes in this month.</p>
        ) : (
          <TableScroll>
            <table className={tableClass}>
              <thead>
                <tr>
                  <th className={thClass}>Service</th>
                  <th className={thClass}>Titles added</th>
                  <th className={thClass}>Titles removed</th>
                  <th className={thClass}>New {langName(e.contentLang)} dubs</th>
                  <th className={thClass}>Price changes</th>
                </tr>
              </thead>
              <tbody className="tnum">
                {r.rows.map((x) => (
                  <tr key={x.service} className={trClass}>
                    <td className={`${tdClass} font-medium`}>{x.service}</td>
                    <td className={tdClass}>{x.added}</td>
                    <td className={tdClass}>{x.removed}</td>
                    <td className={tdClass}>{x.dubs}</td>
                    <td className={tdClass}>{x.priceChanges}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
        <p className="mt-4 text-xs text-text-3">
          Counts what our daily check recorded, once per title and service. Titles that were already there on the first import are not counted as added. Internal numbers: do not
          publish them as the size of a service&apos;s catalogue.
        </p>
      </Panel>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <EventList e={e} title={`New ${langName(e.contentLang)} dubs`} items={r.newDubs} />
        <EventList e={e} title="Arrived" items={r.arrivals} />
        <EventList e={e} title="Left" items={r.departures} />
      </div>
    </>
  );
}

function EventList({ e, title, items }: { e: Edition; title: string; items: ReportEvent[] }) {
  return (
    <Panel title={title}>
      {items.length === 0 ? <p className="text-sm text-text-3">None recorded.</p> : null}
      <ul className="divide-y divide-hairline text-sm">
        {items.slice(0, LIST).map((x) => (
          <li key={`${x.titleId}:${x.service}`} className="flex items-baseline justify-between gap-3 py-2">
            {x.slug ? (
              <Link href={paths.title(e, x.titleType, x.slug)} target="_blank" lang={e.hreflang} className="min-w-0 truncate font-medium">
                {x.title}
              </Link>
            ) : (
              <span className="min-w-0 truncate">{x.title}</span>
            )}
            <span className="tnum shrink-0 text-xs text-text-3">
              {x.service} · {formatDate(x.occurredAt)}
            </span>
          </li>
        ))}
      </ul>
      {items.length > LIST ? <p className="mt-3 text-xs text-text-3">The {LIST} most popular; the CSV has all {items.length}.</p> : null}
    </Panel>
  );
}
