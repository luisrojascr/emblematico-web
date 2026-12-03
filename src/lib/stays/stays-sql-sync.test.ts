import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { MAX_NIGHTS } from "./form";
import { LINK_DAYS_AFTER_CHECKOUT, RETENTION_DAYS } from "./limits";
import { CHECKOUT_GRACE_MINUTES } from "./stage";
import { STAY_TOKEN_ALPHABET, STAY_TOKEN_LENGTH } from "./token";

/**
 * The database enforces link expiry, retention, the door code window and the token
 * format; src/lib/stays drives the UI. This test fails when the two drift.
 */
const sql = readFileSync(
  join(process.cwd(), "supabase/migrations/20261128000019_stays.sql"),
  "utf8",
);

function capture(pattern: RegExp): string {
  const match = pattern.exec(sql);
  if (!match) throw new Error(`pattern not found in migration: ${pattern}`);
  return match[1];
}

describe("src/lib/stays and the stays migration agree", () => {
  it("link expiry", () => {
    expect(Number(capture(/function public\.stay_link_days\(\)[\s\S]*?select (\d+)/))).toBe(
      LINK_DAYS_AFTER_CHECKOUT,
    );
  });

  it("retention", () => {
    expect(Number(capture(/function public\.stay_retention_days\(\)[\s\S]*?select (\d+)/))).toBe(
      RETENTION_DAYS,
    );
  });

  it("check-out grace for the door code", () => {
    expect(Number(capture(/p_check_out_at \+ interval '(\d+) hours'/)) * 60).toBe(
      CHECKOUT_GRACE_MINUTES,
    );
  });

  it("longest stay", () => {
    expect(Number(capture(/check_in_at \+ interval '(\d+) days'/))).toBe(MAX_NIGHTS + 1);
  });

  it("token format", () => {
    const pattern = new RegExp(capture(/token ~ '(\^\[[^']+\]\{\d+\}\$)'/));
    expect(pattern.source).toContain(`{${STAY_TOKEN_LENGTH}}`);
    for (const c of STAY_TOKEN_ALPHABET) expect(pattern.test(c.repeat(STAY_TOKEN_LENGTH))).toBe(true);
    for (const c of "lo01A-") expect(pattern.test(c.repeat(STAY_TOKEN_LENGTH))).toBe(false);
  });
});
