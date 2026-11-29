import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DEMO_CONFIG, buildDemoStay } from "@/lib/stays/demo";
import { doorCodeVisible } from "@/lib/stays/stage";
import { STAGES } from "@/lib/stays/types";

import { JourneyTop } from "./JourneyTop";

const CODE = "7391";

function render(stage: (typeof STAGES)[number], doorCode: string | null) {
  const stay = buildDemoStay(stage, "couple", new Date("2026-11-28T18:00:00Z"));
  return renderToStaticMarkup(
    <JourneyTop stay={stay} stage={stage} config={DEMO_CONFIG} doorCode={doorCode} />,
  );
}

describe("JourneyTop door code", () => {
  it("shows the code on every stage that may show it", () => {
    for (const stage of STAGES) {
      if (!doorCodeVisible(stage)) continue;
      expect(render(stage, CODE), stage).toContain(CODE);
    }
  });

  it("leaves the card out after arrival when there is no code", () => {
    expect(render("arrival", null)).toContain("Door code");
    expect(render("during", null)).not.toContain("Door code");
    expect(render("departure", null)).not.toContain("Door code");
  });
});
