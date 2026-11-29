"use server";

import { headers } from "next/headers";
import { z } from "zod";

import { quoteRateLimitIdentity } from "@/lib/quotes/identity";
import { REQUEST_KINDS, type RequestKind } from "@/lib/stays/requests";
import { isStayToken } from "@/lib/stays/token";
import { createAdminClient } from "@/lib/supabase/admin";

/** Why a guest's request did not go through; the guide shows a message for each. */
export type GuestSendResult = { ok: true } | { ok: false; error: "rate" | "failed" };

const requestSchema = z.object({
  kind: z.enum(REQUEST_KINDS),
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .or(z.literal("")),
  note: z.string().max(2000),
});

/**
 * Sends a request from the guest's personal guide. create_stay_request() checks the
 * stay, what the guide offers and the limits; the identity is the same salted IP hash
 * as the contact form, so the raw IP is never stored.
 */
export async function sendStayRequest(
  token: string,
  kind: RequestKind,
  time: string,
  note: string,
): Promise<GuestSendResult> {
  const parsed = requestSchema.safeParse({ kind, time, note });
  if (!isStayToken(token) || !parsed.success) return { ok: false, error: "failed" };

  let identity: string;
  try {
    identity = quoteRateLimitIdentity(await headers());
  } catch (error) {
    console.error("stay request: rate-limit identity unavailable", error);
    return { ok: false, error: "failed" };
  }

  const supabase = createAdminClient();
  const { error } = await supabase.rpc("create_stay_request", {
    p_token: token,
    p_kind: parsed.data.kind,
    p_time: parsed.data.time,
    // The guide limits the note to 500 characters; the database keeps at most that.
    p_note: parsed.data.note.trim().slice(0, 500),
    p_ip_hash: identity,
  });
  if (error) {
    if (error.code === "P0001") return { ok: false, error: "rate" };
    console.error("stay request failed", error.code, error.message);
    return { ok: false, error: "failed" };
  }
  // The email to the host comes with the request notifications (Resend).
  return { ok: true };
}
