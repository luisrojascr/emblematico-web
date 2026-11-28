"use client";

import { useState } from "react";

import { cardClass } from "./styles";
import { JT, type JourneyTextKey } from "./text";

const ITEMS: readonly JourneyTextKey[] = ["checkLights", "checkKeys", "checkDoors", "checkTrash"];

/** Check-out list the guest can tick off, with progress. Kept on this device only. */
export function Checklist() {
  const [done, setDone] = useState<boolean[]>(() => ITEMS.map(() => false));
  const doneCount = done.filter(Boolean).length;
  const toggle = (index: number) =>
    setDone((current) => current.map((value, i) => (i === index ? !value : value)));

  return (
    <section className={cardClass}>
      <h2 className="mb-1 text-xl">
        <JT k="beforeLeaving" />
      </h2>
      <p className="text-ink-soft mb-2 text-sm" aria-live="polite">
        {doneCount === ITEMS.length ? (
          <JT k="allDone" />
        ) : (
          <JT k="progress" vars={{ done: doneCount, total: ITEMS.length }} />
        )}
      </p>
      <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-black/10" aria-hidden="true">
        <div
          className="h-full rounded-full transition-[width] motion-reduce:transition-none"
          style={{
            width: `${(doneCount / ITEMS.length) * 100}%`,
            backgroundColor: "var(--accent)",
          }}
        />
      </div>
      <ul>
        {ITEMS.map((key, index) => (
          <li key={key} className="border-t border-black/5 first:border-t-0">
            <button
              type="button"
              role="checkbox"
              aria-checked={done[index]}
              onClick={() => toggle(index)}
              className="flex min-h-12 w-full items-center gap-3 text-left text-sm focus-visible:outline-2"
            >
              <span
                aria-hidden="true"
                className="flex size-6 shrink-0 items-center justify-center rounded-lg border-2 text-xs"
                style={
                  done[index]
                    ? {
                        backgroundColor: "var(--accent)",
                        borderColor: "var(--accent)",
                        color: "var(--on-accent)",
                      }
                    : { borderColor: "var(--accent)" }
                }
              >
                {done[index] ? "✓" : ""}
              </span>
              <span className={done[index] ? "text-ink-soft line-through" : ""}>
                <JT k={key} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
