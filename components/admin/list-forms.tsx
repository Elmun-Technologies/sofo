"use client";
import { addListItem, createList, createListFromPreset, moveListItem, removeListItem, saveBlurb, saveList } from "@/lib/admin/actions";
import { slugify } from "@/lib/slug";
import { useState } from "react";
import { ChevronDownIcon, PlusIcon, XIcon } from "@/components/icons";
import { ActionForm, SubmitButton } from "./action-form";

const input = "field";
const label = "mb-2 block text-[13px] font-medium text-text-2";

export function CreateListForm({ lang, country }: { lang: string; country: string }) {
  return (
    <ActionForm action={createList} className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center" messageClassName="sm:basis-full">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="country" value={country} />
      <label htmlFor="new-list" className="sr-only">
        New list name
      </label>
      <input id="new-list" name="name" required minLength={3} maxLength={160} placeholder="New list name, e.g. Türkçe dublaj Pixar filmleri" className={`${input} sm:!w-auto sm:flex-1`} />
      <SubmitButton variant="primary" className="!h-[46px] !px-5 !text-sm">
        <PlusIcon className="size-4" />
        Create list
      </SubmitButton>
    </ActionForm>
  );
}

/** One button per starter list: creates an unpublished draft filled with today's matching titles. */
export function PresetListForm({ lang, country, preset }: { lang: string; country: string; preset: string }) {
  return (
    <ActionForm action={createListFromPreset} className="flex flex-col items-end gap-1" messageClassName="text-right">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="country" value={country} />
      <input type="hidden" name="preset" value={preset} />
      <SubmitButton className="!h-9 !px-4 !text-[13px]">
        <PlusIcon className="size-4" />
        Create draft
      </SubmitButton>
    </ActionForm>
  );
}

/** Main list form (name, slug auto from name, intro, published). Submitted from the Publish panel too (form attr). */
export function ListMetaForm({
  id,
  name,
  slug,
  intro,
  published,
  pathPrefix,
}: {
  id: number;
  name: string;
  slug: string;
  intro: string;
  published: boolean;
  pathPrefix: string;
}) {
  const [nameVal, setName] = useState(name);
  const [slugVal, setSlug] = useState(slug);
  const [auto, setAuto] = useState(slug === slugify(name));
  return (
    <ActionForm action={saveList} className="space-y-5">
      <input type="hidden" name="id" value={id} />
      <label className="block">
        <span className={label}>Title (edition language)</span>
        <input
          name="name"
          required
          minLength={3}
          maxLength={160}
          value={nameVal}
          onChange={(ev) => {
            setName(ev.target.value);
            if (auto) setSlug(slugify(ev.target.value));
          }}
          className={input}
        />
      </label>
      <label className="block">
        <span className="mb-2 flex items-center justify-between text-[13px] font-medium text-text-2">
          Slug
          <label className="flex items-center gap-2 text-xs font-normal text-text-3">
            <input type="checkbox" checked={auto} onChange={(ev) => setAuto(ev.target.checked)} className="size-3.5 accent-white" /> auto from title
          </label>
        </span>
        <div className="flex h-[46px] items-center rounded-input border border-hairline-strong bg-text/[0.03] transition duration-150 focus-within:border-text/60 focus-within:shadow-[0_0_0_4px_rgb(255_255_255/0.08)] hover:border-text/22">
          <span className="max-w-[55%] shrink-0 truncate pl-4 text-[15px] text-text-3">{pathPrefix}/</span>
          <input
            name="slug"
            value={slugVal}
            readOnly={auto}
            onChange={(ev) => setSlug(ev.target.value)}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            maxLength={120}
            className="h-full min-w-0 grow bg-transparent pr-4 text-[15px] font-medium focus:outline-none read-only:text-text-2"
          />
        </div>
      </label>
      <label className="block">
        <span className={label}>Intro — human-written</span>
        <textarea name="intro" defaultValue={intro} rows={4} maxLength={3000} className={`${input} !h-auto py-3 leading-relaxed !font-normal`} />
        <span className="mt-1.5 block text-xs text-text-3">No AI or machine-translated text (SEO rules). 40+ characters to publish.</span>
      </label>
      <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm font-medium">
        <input type="checkbox" name="published" defaultChecked={published} className="size-4 accent-white" /> Published
      </label>
      <SubmitButton variant="primary" className="!h-11 w-full !px-5 !text-sm sm:w-auto">
        Save list
      </SubmitButton>
    </ActionForm>
  );
}

export function MoveButtons({ listId, titleId, first, last }: { listId: number; titleId: number; first: boolean; last: boolean }) {
  return (
    <div className="flex shrink-0 flex-col gap-1">
      {(["up", "down"] as const).map((dir) => (
        <ActionForm key={dir} action={moveListItem}>
          <input type="hidden" name="listId" value={listId} />
          <input type="hidden" name="titleId" value={titleId} />
          <input type="hidden" name="dir" value={dir} />
          <SubmitButton variant="ghost" className={`!size-7 !px-0 ${(dir === "up" ? first : last) ? "invisible" : ""}`} title={dir === "up" ? `Move up ${titleId}` : `Move down ${titleId}`}>
            <ChevronDownIcon className={`size-3.5 ${dir === "up" ? "rotate-180" : ""}`} />
          </SubmitButton>
        </ActionForm>
      ))}
    </div>
  );
}

export function RemoveButton({ listId, titleId }: { listId: number; titleId: number }) {
  return (
    <ActionForm action={removeListItem}>
      <input type="hidden" name="listId" value={listId} />
      <input type="hidden" name="titleId" value={titleId} />
      <SubmitButton variant="danger" className="!size-9 !px-0" title={`Remove from list ${titleId}`}>
        <XIcon className="size-4" />
      </SubmitButton>
    </ActionForm>
  );
}

export function BlurbForm({ listId, titleId, blurb }: { listId: number; titleId: number; blurb: string | null }) {
  return (
    <ActionForm action={saveBlurb} className="mt-1.5 flex w-full flex-wrap items-center gap-2" messageClassName="basis-full">
      <input type="hidden" name="listId" value={listId} />
      <input type="hidden" name="titleId" value={titleId} />
      <label className="sr-only" htmlFor={`blurb-${titleId}`}>
        Blurb
      </label>
      <input
        id={`blurb-${titleId}`}
        name="blurb"
        defaultValue={blurb ?? ""}
        maxLength={280}
        placeholder="Short human-written blurb…"
        className="-ml-2.5 h-8 min-w-0 grow rounded-full border border-transparent bg-transparent px-2.5 text-[13px] text-text-2 transition-colors duration-150 placeholder:text-text-3 hover:border-hairline-strong focus:border-text/60 focus:text-text focus:outline-none"
      />
      <SubmitButton variant="ghost" className="!h-8 !px-3 !text-xs">
        Save
      </SubmitButton>
    </ActionForm>
  );
}

export function AddTitleButton({ listId, titleId }: { listId: number; titleId: number }) {
  return (
    <ActionForm action={addListItem} className="flex items-center gap-2" messageClassName="whitespace-nowrap">
      <input type="hidden" name="listId" value={listId} />
      <input type="hidden" name="titleId" value={titleId} />
      <SubmitButton variant="primary" className="!h-8 !px-3 !text-xs">
        <PlusIcon className="size-3.5" />
        Add
      </SubmitButton>
    </ActionForm>
  );
}
