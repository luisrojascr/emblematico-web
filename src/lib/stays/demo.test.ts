import { describe, expect, it } from "vitest";

import { hospitalityContentSchema } from "@/lib/templates/hospitality/schema";

import {
  buildDemoStay,
  DEMO_GUIDE_SLUG,
  DEMO_SAMPLE_GUIDE,
  DEMO_STAGES,
  isDemoAllowed,
  parseDemoOccasion,
  parseDemoStage,
} from "./demo";
import { computeStage } from "./stage";

describe("demo stay", () => {
  // Midday in Costa Rica: the stage is not near a boundary.
  const now = new Date("2026-12-01T18:00:00Z");

  it("produces dates whose real stage matches for the first stages", () => {
    for (const stage of ["before", "arrival", "during"] as const) {
      const stay = buildDemoStay(stage, "birthday", now);
      expect(computeStage(stay, now)).toBe(stage);
    }
  });

  it("keeps check-out after check-in", () => {
    for (const stage of DEMO_STAGES) {
      const stay = buildDemoStay(stage, "family", now);
      expect(Date.parse(stay.checkOutAt)).toBeGreaterThan(Date.parse(stay.checkInAt));
    }
  });

  it("falls back to safe defaults for unknown query values", () => {
    expect(parseDemoStage("nope")).toBe("before");
    expect(parseDemoStage(["during", "x"])).toBe("during");
    expect(parseDemoOccasion("nope")).toBe("birthday");
    expect(parseDemoOccasion("couple")).toBe("couple");
  });
});

describe("isDemoAllowed", () => {
  it("allows only the demo guide in production", () => {
    expect(DEMO_GUIDE_SLUG).toBe("casa-nebora");
    expect(isDemoAllowed("casa-nebora", true)).toBe(true);
    expect(isDemoAllowed("hotel-real", true)).toBe(false);
    expect(isDemoAllowed("hotel-real", false)).toBe(true);
  });
});

describe("DEMO_SAMPLE_GUIDE", () => {
  it("is valid hospitality content", () => {
    expect(hospitalityContentSchema.safeParse(DEMO_SAMPLE_GUIDE.content).success).toBe(true);
  });
});
