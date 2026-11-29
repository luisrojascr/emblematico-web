import "server-only";

import { createClient } from "@/lib/supabase/server";

import { hostRequestOf, hostStayOf, REQUEST_COLUMNS, STAY_COLUMNS } from "./records";
import type { HostRequest, HostStay, StayBoard } from "./types";

/** Latest requests shown in the panel; older ones are answered or gone with their stay. */
const REQUEST_LIMIT = 200;

/**
 * The Estancias tab of one property, read with the member's session (RLS decides).
 * Returns null when the database cannot be read, so the page can say so.
 */
export async function loadStayBoard(businessId: string): Promise<StayBoard | null> {
  const supabase = await createClient();
  const [stays, requests, access] = await Promise.all([
    supabase
      .from("stays")
      .select(STAY_COLUMNS)
      .eq("business_id", businessId)
      .order("check_in_at"),
    supabase
      .from("stay_requests")
      .select(REQUEST_COLUMNS)
      .eq("business_id", businessId)
      .order("created_at", { ascending: false })
      .limit(REQUEST_LIMIT),
    supabase
      .from("property_access")
      .select("door_code")
      .eq("business_id", businessId)
      .maybeSingle(),
  ]);
  const error = stays.error ?? requests.error ?? access.error;
  if (error) {
    console.error("stay board read failed", error.code, error.message);
    return null;
  }
  return {
    stays: (stays.data ?? []).map(hostStayOf).filter((s): s is HostStay => s !== null),
    requests: (requests.data ?? [])
      .map(hostRequestOf)
      .filter((r): r is HostRequest => r !== null),
    doorCode: access.data?.door_code ?? "",
  };
}
