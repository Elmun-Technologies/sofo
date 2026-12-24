"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { track } from "@/lib/client/analytics";

/** Read-only code box; selecting it by hand always works, the button is a shortcut. */
export function CopyCode({ code }: { code: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
      track("widget_copy", {});
    } catch {
      setState("failed");
    }
  }
  return (
    <div className="min-w-0">
      <label htmlFor="embed-code" className="text-sm font-semibold">
        HTML
      </label>
      <textarea
        id="embed-code"
        readOnly
        value={code}
        rows={8}
        spellCheck={false}
        onFocus={(e) => e.currentTarget.select()}
        className="mt-2 block w-full resize-none rounded-[14px] bg-surface p-4 font-mono text-[13px] leading-relaxed text-text ring-1 ring-hairline ring-inset focus:ring-2 focus:ring-text focus:outline-none"
      />
      <div className="mt-3 flex items-center gap-3">
        <button type="button" onClick={copy} className={buttonClass("primary")}>
          Copy code
        </button>
        <span role="status" className="text-sm text-text-2">
          {state === "copied" ? "Copied" : state === "failed" ? "Could not copy — select the code and copy it" : ""}
        </span>
      </div>
    </div>
  );
}
