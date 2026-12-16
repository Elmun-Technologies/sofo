import Link from "next/link";
import { EditionLabel } from "@/components/admin/edition-label";
import { CreateListForm, PresetListForm } from "@/components/admin/list-forms";
import { AdminHeader, Panel, Tag } from "@/components/admin/ui";
import { adminEdition } from "@/lib/admin/edition";
import { MIN_LIST_ITEMS } from "@/lib/admin/list-presets";
import { getAdminLists, getListPresets } from "@/lib/admin/queries";
import { paths } from "@/lib/editions";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Lists" };

export default async function AdminLists({ searchParams }: PageProps<"/admin/lists">) {
  const e = adminEdition((await searchParams).edition);
  const [lists, presets] = await Promise.all([getAdminLists(e), getListPresets(e)]);

  return (
    <>
      <AdminHeader title="Lists" right={<EditionLabel edition={e} />} />
      <Panel title="New list" className="mb-3">
        <CreateListForm lang={e.contentLang} country={e.country} />
      </Panel>
      {presets.length > 0 ? (
        <Panel title="Starter lists (SEO plan)" className="mb-3">
          <p className="mb-2 text-sm text-text-3">
            Draft lists for the first search phrases. A draft gets today&apos;s matching titles (confirmed language only); check each title and write the
            intro yourself. Publish only with {MIN_LIST_ITEMS}+ titles.
          </p>
          <ul className="-my-1">
            {presets.map(({ preset, candidates, listId }) => (
              <li key={preset.slug} className="flex flex-col gap-3 border-b border-hairline py-4 last:border-0 sm:flex-row sm:items-center sm:gap-6">
                <div className="min-w-0 grow">
                  <div className="text-[15px] font-medium">{preset.name}</div>
                  <div className="mt-0.5 truncate text-xs text-text-3">
                    {paths.list(e, preset.slug)} · “{preset.query}”
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="tnum text-xs text-text-3">{candidates} matching</span>
                  {candidates >= MIN_LIST_ITEMS ? <Tag tone="good">Enough titles</Tag> : <Tag>Too few titles</Tag>}
                  {listId ? (
                    <Link href={`/admin/lists/${listId}`} className="inline-flex h-9 items-center rounded-full bg-text/10 px-4 text-[13px] font-medium transition-colors duration-200 hover:bg-text/16">
                      Open
                    </Link>
                  ) : (
                    <PresetListForm lang={e.contentLang} country={e.country} preset={preset.slug} />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      <Panel title={`Lists · ${lists.length}`}>
        {lists.length === 0 ? <p className="py-2 text-sm text-text-3">No lists yet — create the first one above.</p> : null}
        <ul className="-my-1">
          {lists.map((l) => (
            <li key={l.id} className="flex flex-col gap-3 border-b border-hairline py-4 last:border-0 sm:flex-row sm:items-center sm:gap-6">
              <div className="min-w-0 grow">
                <Link href={`/admin/lists/${l.id}`} className="text-[15px] font-medium">
                  {l.name}
                </Link>
                <div className="mt-0.5 truncate text-xs text-text-3">{paths.list(e, l.slug)}</div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="tnum text-xs text-text-3">
                  {l._count.items} items · updated {formatDate(l.updatedAt, { day: "numeric", month: "short" })}
                </span>
                {l.isPublished ? <Tag tone="good">Published</Tag> : <Tag>Draft</Tag>}
                <Link href={`/admin/lists/${l.id}`} className="ml-auto inline-flex h-9 items-center rounded-full bg-text/10 px-4 text-[13px] font-medium transition-colors duration-200 hover:bg-text/16">
                  Edit
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
