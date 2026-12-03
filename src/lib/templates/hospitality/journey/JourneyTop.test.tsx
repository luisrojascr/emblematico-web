import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DEMO_CONFIG, buildDemoStay } from "@/lib/stays/demo";
import { doorCodeVisible } from "@/lib/stays/stage";
import { STAGES, type StageOrAfter } from "@/lib/stays/types";

import { JourneyTop } from "./JourneyTop";

const CODE = "7391";

function render(stage: StageOrAfter, doorCode: string | null) {
  const stay = buildDemoStay(stage, "couple", new Date("2026-11-28T18:00:00Z"));
  return renderToStaticMarkup(
    <JourneyTop stay={stay} stage={stage} config={DEMO_CONFIG} doorCode={doorCode} />,
  );
}

const count = (html: string, text: string) => html.split(text).length - 1;

describe("JourneyTop door code", () => {
  it("shows the code on every stage that may show it", () => {
    for (const stage of STAGES) {
      if (!doorCodeVisible(stage)) continue;
      expect(render(stage, CODE), stage).toContain(CODE);
    }
  });

  it("says when the code shows up before the check-in day", () => {
    expect(render("before", null)).toContain("Door code");
  });

  it("leaves the card out from the check-in day when there is no code", () => {
    for (const stage of ["arrival", "during", "departure"] as const) {
      expect(render(stage, null), stage).not.toContain("Door code");
    }
  });
});

describe("JourneyTop stages", () => {
  it("renders every stage as a tab, opening the current one", () => {
    const html = render("during", CODE);
    expect(count(html, 'role="tab"')).toBe(STAGES.length);
    expect(count(html, 'role="tabpanel"')).toBe(STAGES.length);
    expect(html).toMatch(/id="journey-tab-during"[^>]*aria-selected="true"|aria-selected="true"[^>]*id="journey-tab-during"/);
    // Only the current stage's panel is visible.
    expect(count(html, 'role="tabpanel" id="journey-panel-during"')).toBe(1);
    expect(html).not.toMatch(/id="journey-panel-during"[^>]*hidden/);
    expect(html).toMatch(/id="journey-panel-departure"[^>]*hidden/);
  });

  it("only offers early check-in until the arrival day", () => {
    expect(render("before", null)).toContain("Early check-in");
    expect(render("arrival", CODE)).toContain("Early check-in");
    expect(render("during", CODE)).not.toContain("Early check-in");
  });

  it("shows a plain progress bar after the stay", () => {
    const html = render("after", null);
    expect(html).not.toContain('role="tab"');
    expect(html).not.toContain("Door code");
  });
});
