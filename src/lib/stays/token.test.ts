import { describe, expect, it } from "vitest";

import { STAY_TOKEN_ALPHABET, STAY_TOKEN_LENGTH, isStayToken, newStayToken } from "./token";

describe("stay link tokens", () => {
  it("are 20 characters from the readable alphabet", () => {
    for (let i = 0; i < 200; i++) {
      const token = newStayToken();
      expect(token).toHaveLength(STAY_TOKEN_LENGTH);
      expect([...token].every((c) => STAY_TOKEN_ALPHABET.includes(c))).toBe(true);
      expect(isStayToken(token)).toBe(true);
    }
  });

  it("do not repeat", () => {
    const tokens = new Set(Array.from({ length: 1000 }, newStayToken));
    expect(tokens.size).toBe(1000);
  });

  it("leave out look-alike characters", () => {
    expect(STAY_TOKEN_ALPHABET).toHaveLength(32);
    for (const c of "lo01") expect(STAY_TOKEN_ALPHABET).not.toContain(c);
  });

  it("rejects anything else", () => {
    expect(isStayToken("demo")).toBe(false);
    expect(isStayToken("aaaaaaaaaaaaaaaaaaa1")).toBe(false);
    expect(isStayToken("AAAAAAAAAAAAAAAAAAAA")).toBe(false);
    expect(isStayToken("aaaaaaaaaaaaaaaaaaaaa")).toBe(false);
    expect(isStayToken(null)).toBe(false);
  });
});
