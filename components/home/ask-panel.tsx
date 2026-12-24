import { ArrowRightIcon } from "@/components/icons";
import { ChipLink, ChipRow } from "@/components/ui/chip";
import { askExamples } from "@/lib/ask/examples";
import { MAX_ASK_LENGTH } from "@/lib/ask/parse";
import type { Edition } from "@/lib/editions";

/** Home entry to "Ask zuu": works without JavaScript (plain GET form). */
export function AskPanel({ edition }: { edition: Edition }) {
  return (
    <section aria-labelledby="ask-home-h" className="bento grid grid-cols-1 gap-5 px-4 py-5 md:p-[30px] lg:grid-cols-2 lg:items-center lg:gap-12">
      <div>
        <h2 id="ask-home-h" className="text-split text-[26px] md:text-[40px]">
          No title in mind? <b>Ask zuu.</b>
        </h2>
        <p className="mt-2 max-w-md text-sm text-text-2 md:text-[15px]">A mood, a service, a language, how much time you have — in one sentence.</p>
      </div>
      <div className="min-w-0">
        <form action={edition.routes.ask} className="flex gap-2">
          <label htmlFor="ask-home-q" className="sr-only">
            What do you feel like watching?
          </label>
          <input
            id="ask-home-q"
            name="q"
            type="text"
            required
            maxLength={MAX_ASK_LENGTH}
            autoComplete="off"
            placeholder="A funny movie for the whole family…"
            className="h-[52px] min-w-0 flex-1 rounded-[14px] bg-surface px-4 text-base text-text ring-1 ring-hairline ring-inset placeholder:text-text-3 focus:ring-2 focus:ring-text focus:outline-none"
          />
          <button type="submit" aria-label="Ask zuu" className="inline-flex size-[52px] shrink-0 items-center justify-center rounded-button bg-orange text-[#111317] hover:bg-orange-hover">
            <ArrowRightIcon className="size-5" />
          </button>
        </form>
        <ChipRow className="mt-3">
          {askExamples(edition)
            .slice(0, 3)
            .map((x) => (
              <ChipLink key={x.text} href={`${edition.routes.ask}?q=${encodeURIComponent(x.text)}`}>
                <span lang={x.local ? edition.hreflang : "en"}>{x.text}</span>
              </ChipLink>
            ))}
        </ChipRow>
      </div>
    </section>
  );
}
