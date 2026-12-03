/**
 * Personal link tokens. The panel makes them, so the host can copy or share the link in
 * the same click that creates the stay; the database checks the same alphabet and length.
 * No l, o, 0 or 1, so a token survives being read aloud or typed again.
 */
export const STAY_TOKEN_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
export const STAY_TOKEN_LENGTH = 20;

const TOKEN_PATTERN = new RegExp(`^[${STAY_TOKEN_ALPHABET}]{${STAY_TOKEN_LENGTH}}$`);

/** A random token: 20 characters from 32 symbols, 100 bits. */
export function newStayToken(): string {
  // 256 is a multiple of 32, so the modulo keeps every symbol equally likely.
  const bytes = crypto.getRandomValues(new Uint8Array(STAY_TOKEN_LENGTH));
  return Array.from(bytes, (byte) => STAY_TOKEN_ALPHABET[byte % STAY_TOKEN_ALPHABET.length]).join("");
}

export function isStayToken(value: unknown): value is string {
  return typeof value === "string" && TOKEN_PATTERN.test(value);
}
