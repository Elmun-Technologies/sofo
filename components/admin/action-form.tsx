"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useEffect, useRef } from "react";
import type { ActionState } from "@/lib/admin/validate";

type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

/** Form bound to an admin server action; shows the returned ok/error message. */
export function ActionForm({
  action,
  children,
  className = "",
  messageClassName = "",
}: {
  action: Action;
  children: React.ReactNode;
  className?: string;
  messageClassName?: string;
}) {
  const [state, formAction] = useActionState(action, null);
  return (
    <form action={formAction} className={className}>
      {children}
      {state?.message ? (
        <p role="status" className={`text-xs font-medium ${state.ok ? "text-available" : "text-leaving"} ${messageClassName}`}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

const VARIANT = {
  // White pill = the main action of a form (DS3: orange is reserved for outbound "Watch on …" links).
  primary: "bg-text text-ink hover:bg-text/85",
  secondary: "bg-text/10 text-text hover:bg-text/16",
  ghost: "text-text-2 ring-1 ring-inset ring-hairline-strong hover:bg-text/6 hover:text-text hover:ring-text/30",
  danger: "text-text-2 ring-1 ring-inset ring-hairline-strong hover:text-red-300 hover:ring-red-400/60",
} as const;

export function SubmitButton({
  children,
  variant = "secondary",
  className = "",
  name,
  value,
  title,
}: {
  children: React.ReactNode;
  variant?: keyof typeof VARIANT;
  className?: string;
  name?: string;
  value?: string;
  title?: string;
}) {
  const { pending } = useFormStatus();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const clicked = useRef(false);
  // The button is disabled while pending, which drops keyboard focus to <body> (and RSC re-renders
  // can reorder the row). Restore focus to the same button after the action completes so keyboard
  // users keep their place; no-op when the node unmounted (row removed) or the user moved on.
  useEffect(() => {
    if (!pending && clicked.current) {
      clicked.current = false;
      const el = buttonRef.current;
      if (el?.isConnected && document.activeElement === document.body) el.focus();
    }
  }, [pending]);
  return (
    <button
      ref={buttonRef}
      type="submit"
      name={name}
      value={value}
      title={title}
      aria-label={title}
      disabled={pending}
      onClick={() => {
        clicked.current = true;
      }}
      className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-medium whitespace-nowrap transition duration-200 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 ${VARIANT[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
