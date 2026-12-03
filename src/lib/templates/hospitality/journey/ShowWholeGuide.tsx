"use client";

import { useRef, useState } from "react";

import { outlineBtn } from "./styles";
import { JT } from "./text";

/**
 * On a guest's personal link only the sections of the stage being shown are listed.
 * This button brings back the whole guide (and hides it again).
 */
export function ShowWholeGuide() {
  const ref = useRef<HTMLButtonElement>(null);
  const [all, setAll] = useState(false);

  const toggle = () => {
    const next = !all;
    setAll(next);
    ref.current?.closest<HTMLElement>("[data-journey-stage]")?.toggleAttribute("data-journey-all", next);
  };

  return (
    <button ref={ref} type="button" onClick={toggle} aria-pressed={all} className={`${outlineBtn} w-full`}>
      <JT k={all ? "showStageOnly" : "showWholeGuide"} />
    </button>
  );
}
