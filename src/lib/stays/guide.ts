import "server-only";

import { createPublicClient } from "@/lib/supabase/public";

import { parseStayGuide, type StayGuide } from "./records";
import { isStayToken } from "./token";

/**
 * One guest's stay, read by its link token. Never cached: the door code depends on the
 * hour, and a deleted stay must stop opening at once. Null when the link does not open.
 */
export async function getStayGuide(token: string): Promise<StayGuide | null> {
  if (!isStayToken(token)) return null;
  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc("get_stay_guide", { p_token: token });
  if (error) {
    throw new Error(`get_stay_guide failed: ${error.message}`, { cause: error });
  }
  return parseStayGuide(data);
}
