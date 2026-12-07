import Link from "next/link";
import { paths, type Edition } from "@/lib/editions";
import { PersonAvatar } from "@/components/ui/person-avatar";
import type { TitlePageData } from "@/lib/queries/title";

/**
 * Cast & crew: TMDB profile photo when we have one, otherwise an initials avatar.
 * `linked={false}`: no person pages in this edition (US) — the same rows without links.
 */
export function Cast({ data, edition, linked = true }: { data: TitlePageData; edition: Edition; linked?: boolean }) {
  const people = new Map<number, { name: string; slug: string; photoPath: string | null; roles: string[] }>();
  for (const c of data.title.credits) {
    const p = people.get(c.personId) ?? { name: c.person.name, slug: c.person.slug, photoPath: c.person.photoPath, roles: [] };
    p.roles.push(c.character ? `${c.character}${c.job === "Voice" ? " (voice)" : ""}` : c.job.toLowerCase());
    people.set(c.personId, p);
  }
  if (people.size === 0) return null;
  return (
    <ul className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
      {[...people.values()].slice(0, 10).map((p) => (
        <li key={p.slug} className="min-w-0">
          {linked ? (
            <Link href={paths.person(edition, p.slug)} className="flex items-center gap-3 rounded-[14px] p-2 text-text transition-colors hover:bg-surface-2 hover:text-text">
              <Person p={p} />
            </Link>
          ) : (
            <div className="flex items-center gap-3 p-2">
              <Person p={p} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function Person({ p }: { p: { name: string; photoPath: string | null; roles: string[] } }) {
  return (
    <>
      <PersonAvatar name={p.name} photoPath={p.photoPath} size={48} />
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold">{p.name}</span>
        <span className="block truncate text-xs text-text-3 capitalize">{p.roles.join(", ")}</span>
      </span>
    </>
  );
}
