import "server-only";

import { createClient } from "@/lib/supabase/server";

import { hostRequestOf, hostStayOf, REQUEST_COLUMNS, STAY_COLUMNS } from "./records";
import type { HostRequest, HostStay, StayBoard } from "./types";

/**
 * Answered requests shown in the panel, newest first. Pending ones are always all loaded,
 * however old, so the host can still answer them.
 */
const ANSWERED_LIMIT = 200;

/**
 * The Estancias tab of one property, read with the member's session (RLS decides).
 * Returns null when the database cannot be read, so the page can say so.
 */
export async function loadStayBoard(businessId: string): Promise<StayBoard | null> {
  const supabase = await createClient();
  const [stays, pending, answered, access] = await Promise.all([
    supabase
      .from("stays")
      .select(STAY_COLUMNS)
      .eq("business_id", businessId)
      .order("check_in_at"),
    supabase
      .from("stay_requests")
      .select(REQUEST_COLUMNS)
      .eq("business_id", businessId)
      .eq("status", "pending")
      .order("created_at", { ascending: false }),
    supabase
      .from("stay_requests")
      .select(REQUEST_COLUMNS)
      .eq("business_id", businessId)
      .neq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(ANSWERED_LIMIT),
    supabase
      .from("property_access")
      .select("door_code")
      .eq("business_id", businessId)
      .maybeSingle(),
  ]);
  const error = stays.error ?? pending.error ?? answered.error ?? access.error;
  if (error) {
    console.error("stay board read failed", error.code, error.message);
    return null;
  }
  return {
    stays: (stays.data ?? []).map(hostStayOf).filter((s): s is HostStay => s !== null),
    requests: [...(pending.data ?? []), ...(answered.data ?? [])]
      .map(hostRequestOf)
      .filter((r): r is HostRequest => r !== null),
    doorCode: access.data?.door_code ?? "",
  };
}
