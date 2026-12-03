"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { STAGES, type Stage, type StageOrAfter } from "@/lib/stays/types";

import { JT, type JourneyTextKey } from "./text";

const STEP_KEY: Record<Stage, JourneyTextKey> = {
  before: "stepBefore",
  arrival: "stepArrival",
  during: "stepDuring",
  departure: "stepDeparture",
};

/**
 * The four stages of the stay. The dates decide which one opens; the guest can tap the
 * others to plan ahead or look back. Panels are rendered on the server, so each one only
 * holds what this guest may see today (no door code before the check-in day).
 * After the stay the steps are a plain progress bar and there are no panels.
 */
export function StageTabs({
  stage,
  label,
  panels,
}: {
  stage: StageOrAfter;
  label: string;
  panels: Record<Stage, ReactNode>;
}) {
  const [selected, setSelected] = useState<Stage>(stage === "after" ? "departure" : stage);
  const tabs = useRef<Partial<Record<Stage, HTMLButtonElement | null>>>({});
  const current = stage === "after" ? STAGES.length : STAGES.indexOf(stage);

  if (stage === "after") {
    return (
      <nav aria-label={label} className="px-1">
        <ol className="flex gap-1.5">
          {STAGES.map((step) => (
            <li key={step} className="min-w-0 flex-1">
              <Bar progress="done" />
              <span className="text-ink-soft mt-1.5 block truncate text-xs">
                <JT k={STEP_KEY[step]} />
              </span>
            </li>
          ))}
        </ol>
      </nav>
    );
  }

  // The guide's own sections follow the stage being shown (CSS on the guide root).
  const show = (step: Stage) => {
    setSelected(step);
    const root = tabs.current[step]?.closest<HTMLElement>("[data-journey-stage]");
    if (root) root.dataset.journeyStage = step;
  };

  const pick = (step: Stage) => {
    show(step);
    tabs.current[step]?.focus();
  };

  // Arrow keys move between stages, as in any tab list.
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = STAGES.indexOf(selected);
    const next =
      event.key === "ArrowRight"
        ? STAGES[(index + 1) % STAGES.length]
        : event.key === "ArrowLeft"
          ? STAGES[(index - 1 + STAGES.length) % STAGES.length]
          : event.key === "Home"
            ? STAGES[0]
            : event.key === "End"
              ? STAGES[STAGES.length - 1]
              : null;
    if (!next) return;
    event.preventDefault();
    pick(next);
  };

  return (
    <>
      <div role="tablist" aria-label={label} className="flex gap-1.5 px-1">
        {STAGES.map((step, index) => {
          const active = step === selected;
          return (
            <button
              key={step}
              ref={(node) => {
                tabs.current[step] = node;
              }}
              type="button"
              role="tab"
              id={`journey-tab-${step}`}
              aria-selected={active}
              aria-controls={`journey-panel-${step}`}
              tabIndex={active ? 0 : -1}
              onClick={() => show(step)}
              onKeyDown={onKeyDown}
              className="min-w-0 flex-1 rounded-md pt-1 pb-1.5 text-left focus-visible:outline-2"
            >
              <Bar progress={index < current ? "done" : index === current ? "now" : "todo"} />
              <span
                className={`mt-1.5 block truncate text-xs ${active ? "text-ink font-semibold underline decoration-2 underline-offset-4" : "text-ink-soft"}`}
              >
                <JT k={STEP_KEY[step]} />
                {index === current ? (
                  <span className="sr-only">
                    {" "}
                    <JT k="stepNow" />
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {STAGES.map((step) => (
        <div
          key={step}
          role="tabpanel"
          id={`journey-panel-${step}`}
          aria-labelledby={`journey-tab-${step}`}
          hidden={step !== selected}
          className="space-y-4"
        >
          {step !== stage ? (
            <p className="bg-cream-dark/70 flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-sm">
              <span className="text-ink-soft">
                <JT k={STAGES.indexOf(step) < current ? "viewingPast" : "viewingNext"} />
              </span>
              <button
                type="button"
                onClick={() => pick(stage)}
                className="shrink-0 font-semibold underline underline-offset-4"
              >
                <JT k="backToToday" />
              </button>
            </p>
          ) : null}
          {panels[step]}
        </div>
      ))}
    </>
  );
}

/** One segment of the progress bar: lived stages are dimmed, today's is solid. */
function Bar({ progress }: { progress: "done" | "now" | "todo" }) {
  return (
    <span
      aria-hidden="true"
      className={`block h-1.5 rounded-full ${progress === "todo" ? "bg-black/10" : ""}`}
      style={
        progress === "todo"
          ? undefined
          : { backgroundColor: "var(--accent)", opacity: progress === "done" ? 0.55 : 1 }
      }
    />
  );
}
