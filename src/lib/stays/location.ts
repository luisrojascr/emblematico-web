export type Coordinates = { lat: number; lng: number };

const NUMBER = String.raw`[-+]?\d{1,3}(?:\.\d+)?`;
/** Two numbers with a comma, or whitespace, between them: "9.646, -85.17". */
const PAIR = new RegExp(String.raw`^\s*(${NUMBER})\s*(?:,|\s)\s*(${NUMBER})\s*$`);
/** Google Maps place links carry the exact pin as !3d<lat>!4d<lng>. */
const PIN = new RegExp(String.raw`!3d(${NUMBER})!4d(${NUMBER})`);
/** Other Maps and Waze links: @lat,lng or ?q= / query= / ll= lat,lng. */
const IN_URL = new RegExp(String.raw`(?:@|[?&](?:q|query|ll|destination)=)(${NUMBER}),(${NUMBER})`);

function valid(lat: number, lng: number): Coordinates | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  // 0,0 is in the ocean: it is always a mistake, never a property.
  if (lat === 0 && lng === 0) return null;
  return { lat, lng };
}

/**
 * The property's point from what the host pastes: plain coordinates copied from
 * Google Maps ("9.6460, -85.1700"), or a Google Maps or Waze link that contains them.
 * Short links (maps.app.goo.gl) hide the point and return null.
 */
export function parseCoordinates(input: string): Coordinates | null {
  const value = input.trim();
  if (!value) return null;
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // Keep the raw text when it is not valid percent-encoding.
  }
  const match = PAIR.exec(decoded) ?? PIN.exec(decoded) ?? IN_URL.exec(decoded);
  return match ? valid(Number(match[1]), Number(match[2])) : null;
}
