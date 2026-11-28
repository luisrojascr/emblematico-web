import type { CSSProperties } from "react";

/** Shared look of the guest-journey blocks, matching the guide's cards and buttons. */
export const cardClass = "rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5";

export const accentStyle: CSSProperties = {
  backgroundColor: "var(--accent)",
  color: "var(--on-accent)",
};

export const primaryBtn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold shadow-sm ring-1 ring-black/10 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2";

export const outlineBtn =
  "border-ink/30 inline-flex min-h-11 items-center justify-center rounded-full border bg-white px-4 text-sm font-semibold transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2";

export const chipClass =
  "bg-cream-dark inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold";
