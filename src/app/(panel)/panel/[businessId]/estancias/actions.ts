"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { draftForBusiness } from "@/lib/panel/draft";
import { loadPanelPage } from "@/lib/panel/load";
import { stayFormSchema, type StayFormInput } from "@/lib/stays/form";
import { parseCoordinates } from "@/lib/stays/location";
import { stayFieldsOf, stayInsertOf } from "@/lib/stays/records";
import { isStayToken } from "@/lib/stays/token";
import { DEFAULT_TIMEZONE, REQUEST_STATUSES } from "@/lib/stays/types";
import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { GUIDE_LANGUAGES, type GuideLanguage } from "@/lib/templates/i18n";
import { defaultContent, parsePageContent } from "@/lib/templates/registry";

/** Every message is a Spanish key of the panel dictionary; the board translates it. */
export type StayActionResult = { ok: true } | { ok: false; message: string };

const SAVE_FAILED = "No pudimos guardar los cambios. Inténtalo de nuevo.";
const NOT_FOUND = "No encontramos esta estancia. Recarga la página.";
const NOT_ALLOWED =
  "No puedes cambiar estancias en esta guía. Revisa tu plan o el estado de la guía.";

const uuid = z.uuid();

function fail(message: string): StayActionResult {
  return { ok: false, message };
}

/** A database error as the host should read it. RLS refusals mean plan or guide state. */
function failure(error: { code?: string; message: string }, context: string): StayActionResult {
  console.error(context, error.code, error.message);
  if (error.code === "42501") return fail(NOT_ALLOWED);
  if (error.code === "23514") return fail("Revisa las fechas de la estancia.");
  return fail(SAVE_FAILED);
}

function formValues(form: StayFormInput) {
  const parsed = stayFormSchema.safeParse(form);
  if (!parsed.success) {
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? SAVE_FAILED };
  }
  return { ok: true as const, values: parsed.data };
}

/**
 * Saves a stay the host just created. The panel made its id and token, and may already
 * have copied the link: the save happens in the background of that same click.
 */
export async function createStay(
  businessId: string,
  input: { id: string; token: string; form: StayFormInput; sharedAt: string | null },
): Promise<StayActionResult> {
  if (!uuid.safeParse(businessId).success || !uuid.safeParse(input.id).success) {
    return fail(NOT_FOUND);
  }
  if (!isStayToken(input.token)) return fail(SAVE_FAILED);
  const form = formValues(input.form);
  if (!form.ok) return fail(form.message);
  const sharedAt =
    input.sharedAt && !Number.isNaN(Date.parse(input.sharedAt))
      ? new Date(input.sharedAt).toISOString()
      : null;

  const supabase = await createClient();
  const { error } = await supabase
    .from("stays")
    .insert(
      stayInsertOf(businessId, { id: input.id, token: input.token }, form.values, DEFAULT_TIMEZONE, sharedAt),
    );
  if (error) {
    if (error.code === "23505") {
      console.error("stay insert conflict", error.message);
      return fail(SAVE_FAILED);
    }
    return failure(error, "stay insert failed");
  }
  return { ok: true };
}

export async function updateStay(
  businessId: string,
  id: string,
  input: StayFormInput,
): Promise<StayActionResult> {
  if (!uuid.safeParse(businessId).success || !uuid.safeParse(id).success) return fail(NOT_FOUND);
  const form = formValues(input);
  if (!form.ok) return fail(form.message);

  const supabase = await createClient();
  // The form shows dates on the stay's own calendar, so they are read back in its zone.
  const { data: stored, error: readError } = await supabase
    .from("stays")
    .select("timezone")
    .eq("id", id)
    .eq("business_id", businessId)
    .maybeSingle();
  if (readError) return failure(readError, "stay read failed");
  if (!stored) return fail(NOT_FOUND);

  const { data, error } = await supabase
    .from("stays")
    .update(stayFieldsOf(form.values, stored.timezone))
    .eq("id", id)
    .eq("business_id", businessId)
    .select("id");
  if (error) return failure(error, "stay update failed");
  // RLS filters a stay the member may no longer edit (plan or guide state) without an error.
  if (!data?.length) return fail(NOT_ALLOWED);
  return { ok: true };
}

/** The share dialog's language switch: the message and the guide follow the guest's language. */
export async function setStayLanguage(
  businessId: string,
  id: string,
  language: GuideLanguage,
): Promise<StayActionResult> {
  if (!uuid.safeParse(businessId).success || !uuid.safeParse(id).success) return fail(NOT_FOUND);
  if (!GUIDE_LANGUAGES.includes(language)) return fail(SAVE_FAILED);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stays")
    .update({ language })
    .eq("id", id)
    .eq("business_id", businessId)
    .select("id");
  if (error) return failure(error, "stay language update failed");
  if (!data?.length) return fail(NOT_ALLOWED);
  return { ok: true };
}

/** Moves a stay out of "Por enviar" once its link was copied or shared. */
export async function markStayShared(businessId: string, id: string): Promise<StayActionResult> {
  if (!uuid.safeParse(businessId).success || !uuid.safeParse(id).success) return fail(NOT_FOUND);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stays")
    .update({ link_shared_at: new Date().toISOString() })
    .eq("id", id)
    .eq("business_id", businessId)
    .select("id");
  if (error) return failure(error, "stay share mark failed");
  if (!data?.length) return fail(NOT_ALLOWED);
  return { ok: true };
}

export async function deleteStay(businessId: string, id: string): Promise<StayActionResult> {
  if (!uuid.safeParse(businessId).success || !uuid.safeParse(id).success) return fail(NOT_FOUND);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stays")
    .delete()
    .eq("id", id)
    .eq("business_id", businessId)
    .select("id");
  if (error) return failure(error, "stay delete failed");
  if (!data?.length) return fail(NOT_FOUND);
  return { ok: true };
}

/** The property's door code. An empty code removes it. */
export async function saveDoorCode(businessId: string, code: string): Promise<StayActionResult> {
  if (!uuid.safeParse(businessId).success) return fail(NOT_FOUND);
  const value = typeof code === "string" ? code.trim() : "";
  if (value.length > 40) return fail("Máximo 40 caracteres");

  const supabase = await createClient();
  if (value === "") {
    const { error } = await supabase.from("property_access").delete().eq("business_id", businessId);
    return error ? failure(error, "door code delete failed") : { ok: true };
  }
  const { data, error } = await supabase
    .from("property_access")
    .upsert({ business_id: businessId, door_code: value }, { onConflict: "business_id" })
    .select("business_id");
  if (error) return failure(error, "door code save failed");
  if (!data?.length) return fail(NOT_ALLOWED);
  return { ok: true };
}

const answer = z.enum(REQUEST_STATUSES).exclude(["pending"]);

export async function answerRequest(
  businessId: string,
  requestId: string,
  status: "approved" | "declined",
): Promise<StayActionResult> {
  if (!uuid.safeParse(businessId).success || !uuid.safeParse(requestId).success) {
    return fail(NOT_FOUND);
  }
  if (!answer.safeParse(status).success) return fail(SAVE_FAILED);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stay_requests")
    .update({ status })
    .eq("id", requestId)
    .eq("business_id", businessId)
    .eq("status", "pending")
    .select("id");
  if (error) return failure(error, "request answer failed");
  if (!data?.length) return fail("Esta solicitud ya fue respondida o ya no existe.");
  return { ok: true };
}

/**
 * The setup card's location. It lives in the guide content (it is public), so it is saved
 * to the draft like any other guide change and reaches guests when the guide is published.
 */
export async function saveStayLocation(
  businessId: string,
  location: string,
): Promise<StayActionResult> {
  if (!uuid.safeParse(businessId).success) return fail(NOT_FOUND);
  const value = typeof location === "string" ? location.trim() : "";
  if (value.length > 500 || (value !== "" && !parseCoordinates(value))) {
    return fail("No encontramos coordenadas. Pega dos números, por ejemplo 9.6460, -85.1700");
  }

  const page = await loadPanelPage(businessId);
  if (!page || page.templateKey !== "hospitality") return fail(NOT_FOUND);
  if (page.status !== "active" || page.pausedByPlan) return fail(NOT_ALLOWED);
  const current = parsePageContent("hospitality", page.draft) ?? defaultContent("hospitality");
  if (current.templateKey !== "hospitality") return fail(NOT_FOUND);

  const next = draftForBusiness(
    "hospitality",
    { ...current.content, journey: { ...current.content.journey, location: value } },
    businessId,
  );
  if (!next.ok) return fail(next.message);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pages")
    .update({ draft_content: next.page.content as NonNullable<Json> })
    .eq("business_id", businessId)
    .select("id");
  if (error) return failure(error, "location save failed");
  if (!data?.length) return fail(NOT_ALLOWED);

  revalidatePath(`/panel/${businessId}`);
  revalidatePath(`/panel/${businessId}/vista-previa`);
  return { ok: true };
}
