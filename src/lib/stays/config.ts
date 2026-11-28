import { mapsHref, wazeHref } from "@/lib/templates/common";
import type { JourneySettings } from "@/lib/templates/hospitality/schema";

import { parseCoordinates } from "./location";
import type { JourneyConfig, RequestPolicy } from "./types";

function policyOf(policy: JourneySettings["early_check_in"]): RequestPolicy {
  if (policy.mode !== "paid") return { mode: policy.mode, price: 0 };
  return { mode: "paid", price: Math.round(policy.price * 100) / 100 };
}

/** What the stay link needs from the journey settings the host saved in the guide. */
export function journeyConfigOf(settings: JourneySettings): JourneyConfig {
  const point = parseCoordinates(settings.location);
  return {
    earlyCheckIn: policyOf(settings.early_check_in),
    lateCheckOut: policyOf(settings.late_check_out),
    wazeUrl: point ? wazeHref(point.lat, point.lng) : "",
    mapsUrl: point ? mapsHref(point.lat, point.lng) : "",
    reviewGoogleUrl: settings.review_google_url,
    reviewAirbnbUrl: settings.review_airbnb_url,
  };
}

/** True once the host changed anything in the journey settings. */
export function hasJourneySettings(settings: JourneySettings): boolean {
  return (
    settings.early_check_in.mode !== "off" ||
    settings.late_check_out.mode !== "off" ||
    settings.location.trim() !== "" ||
    settings.review_google_url !== "" ||
    settings.review_airbnb_url !== ""
  );
}
