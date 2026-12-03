"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";

import {
  answerRequest,
  createStay as createStayAction,
  deleteStay as deleteStayAction,
  markStayShared,
  saveDoorCode as saveDoorCodeAction,
  saveStayLocation,
  setStayLanguage,
  updateStay as updateStayAction,
  type StayActionResult,
} from "@/app/(panel)/panel/[businessId]/estancias/actions";

import { usePanelI18n } from "@/components/panel/PanelLanguageProvider";
import {
  panelCardClass,
  panelInputClass,
  panelPrimaryButtonClass,
  panelSecondaryButtonClass,
} from "@/components/panel/ui";
import { formatUsd } from "@/lib/plans";
import { blankStayForm, formToStay, stayToForm, type StayFormValues } from "@/lib/stays/form";
import { groupStays, hostStatus, initials, stayNights } from "@/lib/stays/host";
import { parseCoordinates } from "@/lib/stays/location";
import { shareMessage } from "@/lib/stays/message";
import { localMoment } from "@/lib/stays/stage";
import { newStayToken } from "@/lib/stays/token";
import {
  DEFAULT_TIMEZONE,
  type HostRequest,
  type HostStay,
  type StayBoard,
  type RequestPolicy,
  type RequestStatus,
  type StageOrAfter,
} from "@/lib/stays/types";
import { mapsHref, wazeHref, whatsappHref } from "@/lib/templates/common";
import type { GuideLanguage } from "@/lib/templates/i18n";

import { LANGUAGE_NAMES, LANGUAGE_TAGS, OCCASION_LABELS, POLICY_LABELS, REQUEST_LABELS } from "./labels";
import { ShareDialog } from "./ShareDialog";
import { StayFormDialog, type CreateAction } from "./StayFormDialog";
import { useCanShare } from "./useCanShare";

export type JourneySummary = {
  early: RequestPolicy;
  late: RequestPolicy;
  reviewGoogle: boolean;
  reviewAirbnb: boolean;
};

type DialogState =
  | { type: "new" }
  | { type: "edit"; id: string }
  | { type: "share"; id: string; intro?: string }
  | null;

type Toast = { text: string; action?: { label: string; onClick: () => void } };

/** Clipboard write that also fails cleanly where the clipboard is unavailable (plain http). */
function copyText(text: string): Promise<void> {
  return navigator.clipboard
    ? navigator.clipboard.writeText(text)
    : Promise.reject(new Error("Clipboard unavailable"));
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

function formatHm(hm: string, locale: string): string {
  const [hours, minutes] = hm.split(":").map(Number);
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(
    new Date(Date.UTC(2000, 0, 1, hours, minutes)),
  );
}

function timeAgo(iso: string, now: Date, locale: string): string {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const minutes = Math.round((Date.parse(iso) - now.getTime()) / 60_000);
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(hours, "hour");
  return rtf.format(Math.round(hours / 24), "day");
}

const STATUS_TONE: Record<StageOrAfter, string> = {
  before: "bg-cream-dark text-ink",
  arrival: "bg-teal text-white",
  during: "bg-teal-deep text-white",
  departure: "bg-sand text-ink",
  after: "bg-ink/5 text-ink-soft",
};

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="m13.5 6.5 4 4" />
    </svg>
  );
}

export function StaysBoard({
  businessId,
  slug,
  property,
  guideUrl,
  initial,
  now: nowIso,
  defaults,
  summary,
  location: initialLocation,
  canEdit,
  lockedMessage,
}: {
  businessId: string;
  slug: string;
  property: string;
  /** Public guide URL; the personal link is `${guideUrl}/e/${token}`. */
  guideUrl: string;
  initial: StayBoard;
  /** Server time, so the server and browser render the same stages. */
  now: string;
  defaults: { checkIn: string; checkOut: string; language: GuideLanguage };
  summary: JourneySummary;
  /** The property's location as saved in the guide (coordinates or a Maps link). */
  location: string;
  canEdit: boolean;
  lockedMessage?: string;
}) {
  const { t, locale } = usePanelI18n();
  const router = useRouter();
  const canShare = useCanShare();
  const now = useMemo(() => new Date(nowIso), [nowIso]);
  const today = localMoment(now, DEFAULT_TIMEZONE).date;
  const [stays, setStays] = useState(initial.stays);
  const [requests, setRequests] = useState(initial.requests);
  const [doorCode, setDoorCode] = useState(initial.doorCode);
  const [doorDraft, setDoorDraft] = useState(initial.doorCode);
  const [location, setLocation] = useState(initialLocation);
  const [locationDraft, setLocationDraft] = useState(initialLocation);
  const [locationError, setLocationError] = useState("");
  const point = parseCoordinates(location);
  // The setup card stays on screen until the host closes it, also once it is complete.
  const [setupOpen, setSetupOpen] = useState(!point || !initial.doorCode);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [lastLanguage, setLastLanguage] = useState(defaults.language);
  /** Saves of stays created in this visit; later changes to a stay wait for its save. */
  const saving = useRef(new Map<string, Promise<boolean>>());

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.action ? 7000 : 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (text: string, action?: Toast["action"]) =>
    setToast({ text, action });

  const groups = groupStays(stays, now);
  const stayById = new Map(stays.map((stay) => [stay.id, stay]));
  const pendingByStay = new Map<string, number>();
  for (const request of requests) {
    if (request.status === "pending") {
      pendingByStay.set(request.stayId, (pendingByStay.get(request.stayId) ?? 0) + 1);
    }
  }
  const sortedRequests = [...requests]
    .filter((request) => stayById.has(request.stayId))
    .sort(
      (a, b) =>
        Number(b.status === "pending") - Number(a.status === "pending") ||
        Date.parse(b.createdAt) - Date.parse(a.createdAt),
    );
  const pendingCount = sortedRequests.filter((r) => r.status === "pending").length;

  const linkOf = (stay: HostStay) => `${guideUrl}/e/${stay.token}`;
  const previewOf = (stay: HostStay) => `/negocio/${slug}/e/${stay.token}`;

  const updateStay = (id: string, change: (stay: HostStay) => HostStay) =>
    setStays((current) => current.map((stay) => (stay.id === id ? change(stay) : stay)));

  /**
   * Sends a change to the server once the stay itself is saved, and undoes it on screen
   * when the server refuses (the screen already shows it).
   */
  function persist(id: string, send: () => Promise<StayActionResult>, undo: () => void) {
    const saved = saving.current.get(id) ?? Promise.resolve(true);
    void saved
      .then((ok) => (ok ? send() : null))
      .then(
        (result) => {
          if (result && !result.ok) {
            undo();
            showToast(t(result.message));
          }
        },
        () => {
          undo();
          showToast(t("No pudimos guardar los cambios. Inténtalo de nuevo."));
        },
      );
  }

  const markShared = (id: string) => {
    const before = stayById.get(id)?.sharedAt ?? null;
    updateStay(id, (stay) => ({ ...stay, sharedAt: new Date().toISOString() }));
    persist(
      id,
      () => markStayShared(businessId, id),
      () => updateStay(id, (stay) => ({ ...stay, sharedAt: before })),
    );
  };

  function createStay(values: StayFormValues, action: CreateAction) {
    const stay = formToStay(values, {
      id: crypto.randomUUID(),
      token: newStayToken(),
      timezone: DEFAULT_TIMEZONE,
      sharedAt: null,
    });
    setStays((current) => [...current, stay]);
    setLastLanguage(stay.language);
    // Saved in the background: copying or sharing must happen inside this click.
    const forget = () => {
      setStays((current) => current.filter((s) => s.id !== stay.id));
      setDialog((open) => (open && open.type !== "new" && open.id === stay.id ? null : open));
      showToast(
        t("No pudimos guardar la estancia de {name}. Vuelve a crearla; el enlace anterior no funciona.", {
          name: stay.guestName,
        }),
      );
    };
    saving.current.set(
      stay.id,
      createStayAction(businessId, { id: stay.id, token: stay.token, form: values, sharedAt: null }).then(
        (result) => {
          if (!result.ok) forget();
          return result.ok;
        },
        () => {
          forget();
          return false;
        },
      ),
    );
    const name = firstName(stay.guestName);
    const openShare = (intro: string) => setDialog({ type: "share", id: stay.id, intro });
    const viewMessage = { label: t("Ver mensaje"), onClick: () => setDialog({ type: "share", id: stay.id }) };

    if (action === "save") {
      setDialog(null);
      showToast(t("Estancia guardada. La encuentras en Por enviar."));
      return;
    }
    // Both calls must happen in the same click that created the stay (browser rule).
    const text = shareMessage(stay.language, { ...stay, property, link: linkOf(stay) });
    if (action === "share") {
      setDialog(null);
      navigator.share({ text }).then(
        () => {
          markShared(stay.id);
          showToast(t("Enlace enviado a {name}.", { name }));
        },
        () => openShare(t("Estancia creada. Comparte el mensaje cuando quieras.")),
      );
      return;
    }
    copyText(text).then(
      () => {
        markShared(stay.id);
        setDialog(null);
        showToast(
          t("Mensaje para {name} copiado. Pégalo en el chat de Airbnb o Booking.", { name }),
          viewMessage,
        );
      },
      () => openShare(t("Estancia creada. Copia el mensaje para enviárselo a {name}.", { name })),
    );
  }

  function saveStay(id: string, values: StayFormValues) {
    const before = stayById.get(id);
    if (!before) return;
    updateStay(id, (stay) => formToStay(values, stay));
    setDialog(null);
    showToast(t("Estancia guardada."));
    persist(
      id,
      () => updateStayAction(businessId, id, values),
      () => updateStay(id, () => before),
    );
  }

  function deleteStay(id: string) {
    const stay = stayById.get(id);
    if (!stay) return;
    if (
      !window.confirm(
        t("¿Eliminar la estancia de {name}? Su enlace dejará de funcionar.", {
          name: stay.guestName,
        }),
      )
    ) {
      return;
    }
    const removedRequests = requests.filter((r) => r.stayId === id);
    setStays((current) => current.filter((s) => s.id !== id));
    setRequests((current) => current.filter((r) => r.stayId !== id));
    setDialog(null);
    showToast(t("Estancia eliminada."));
    persist(
      id,
      () => deleteStayAction(businessId, id),
      () => {
        setStays((current) => [...current, stay]);
        setRequests((current) => [...current, ...removedRequests]);
      },
    );
  }

  function respond(request: HostRequest, status: Exclude<RequestStatus, "pending">) {
    setRequests((current) =>
      current.map((r) => (r.id === request.id ? { ...r, status } : r)),
    );
    showToast(t(status === "approved" ? "Solicitud aprobada." : "Solicitud rechazada."));
    persist(
      request.stayId,
      () => answerRequest(businessId, request.id, status),
      () =>
        setRequests((current) =>
          current.map((r) => (r.id === request.id ? { ...r, status: request.status } : r)),
        ),
    );
  }

  function saveDoorCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = doorDraft.trim();
    const before = doorCode;
    setDoorCode(code);
    setDoorDraft(code);
    showToast(t(code ? "Código guardado." : "Código borrado."));
    persist(
      "door-code",
      () => saveDoorCodeAction(businessId, code),
      () => {
        setDoorCode(before);
        setDoorDraft(before);
      },
    );
  }

  function saveLocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = locationDraft.trim();
    if (value && !parseCoordinates(value)) {
      setLocationError("No encontramos coordenadas. Pega dos números, por ejemplo 9.6460, -85.1700");
      return;
    }
    setLocationError("");
    const before = location;
    setLocation(value);
    showToast(t("Ubicación guardada. Publica la guía para que tus huéspedes la vean."), {
      label: t("Ir al editor"),
      onClick: () => router.push(`/panel/${businessId}#experiencia-huesped`),
    });
    persist(
      "location",
      () => saveStayLocation(businessId, value),
      () => {
        setLocation(before);
        setLocationDraft(before);
      },
    );
  }

  const policyText = (policy: RequestPolicy) =>
    policy.mode === "paid" ? formatUsd(policy.price) : t(POLICY_LABELS[policy.mode]);
  const reviewText =
    summary.reviewGoogle && summary.reviewAirbnb
      ? t("Google y Airbnb")
      : summary.reviewGoogle
        ? "Google"
        : summary.reviewAirbnb
          ? "Airbnb"
          : t("Sin enlaces");

  const current = dialog && dialog.type !== "new" ? stayById.get(dialog.id) : undefined;
  const setupDone = Number(Boolean(point)) + Number(Boolean(doorCode));

  const doorForm = (id: string) => (
    <form onSubmit={saveDoorCode} className="flex gap-2">
      <label htmlFor={id} className="sr-only">
        {t("Código de la puerta")}
      </label>
      <input
        id={id}
        value={doorDraft}
        maxLength={40}
        autoComplete="off"
        disabled={!canEdit}
        placeholder={t("Ejemplo: 4821#")}
        onChange={(e) => setDoorDraft(e.target.value)}
        className={`${panelInputClass} min-w-0 font-mono tracking-widest placeholder:font-sans placeholder:tracking-normal`}
      />
      <button
        type="submit"
        disabled={!canEdit || doorDraft.trim() === doorCode}
        className={`${panelSecondaryButtonClass} shrink-0`}
      >
        {t("Guardar")}
      </button>
    </form>
  );

  const editButton = (stay: HostStay, className: string) => (
    <button
      type="button"
      disabled={!canEdit}
      onClick={() => setDialog({ type: "edit", id: stay.id })}
      aria-label={t("Editar la estancia de {name}", { name: stay.guestName })}
      title={t("Editar")}
      className={`text-teal-deep hover:bg-cream size-9 shrink-0 items-center justify-center rounded-full disabled:opacity-50 ${className}`}
    >
      <PencilIcon />
    </button>
  );

  const row = (stay: HostStay, toSend: boolean) => {
    const status = hostStatus(stay, now);
    const nights = stayNights(stay);
    const pending = pendingByStay.get(stay.id) ?? 0;
    const range = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      timeZone: stay.timezone,
    }).formatRange(new Date(stay.checkInAt), new Date(stay.checkOutAt));
    return (
      <li
        key={stay.id}
        className={`${panelCardClass} flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${
          toSend ? "!border-sand/80 border-2" : ""
        }`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
          <span
            aria-hidden="true"
            className="bg-cream text-teal-deep flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold"
          >
            {initials(stay.guestName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
              <span className="truncate">{stay.guestName}</span>
              {stay.occasion !== "other" ? (
                <span className="bg-sand/25 rounded-full px-2 py-0.5 text-xs font-bold">
                  {t(OCCASION_LABELS[stay.occasion])}
                </span>
              ) : null}
            </p>
            <p className="text-ink-soft text-sm" suppressHydrationWarning>
              {range} · {t(nights === 1 ? "1 noche" : "{count} noches", { count: nights })} ·{" "}
              {t(stay.guests === 1 ? "1 huésped" : "{count} huéspedes", { count: stay.guests })} ·{" "}
              <abbr title={LANGUAGE_NAMES[stay.language]} className="no-underline">
                {LANGUAGE_TAGS[stay.language]}
              </abbr>
            </p>
          </div>
          {editButton(stay, "flex sm:hidden")}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_TONE[status.stage]}`}>
            {t(status.text, status.values)}
          </span>
          {pending ? (
            <a href="#solicitudes" className="bg-sand/30 text-ink rounded-full px-2.5 py-1 text-xs font-bold">
              {t(pending === 1 ? "1 solicitud" : "{count} solicitudes", { count: pending })}
            </a>
          ) : null}
          {status.stage !== "after" ? (
            <button
              type="button"
              onClick={() => setDialog({ type: "share", id: stay.id })}
              className={`${toSend ? panelPrimaryButtonClass : panelSecondaryButtonClass} ml-auto !px-4 !py-2 sm:ml-0`}
            >
              {t("Enviar enlace")}
            </button>
          ) : null}
          {editButton(stay, "hidden sm:flex")}
        </div>
      </li>
    );
  };

  return (
    <div className="space-y-6">
      {lockedMessage ? (
        <p role="status" className="text-sm text-red-700">
          {lockedMessage}
        </p>
      ) : null}

      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-xl">
          <h2 className="text-xl">{t("Estancias")}</h2>
          <p className="text-ink-soft text-sm">
            {t("Crea una estancia por reserva y envíale a tu huésped su enlace personal.")}
          </p>
        </div>
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => setDialog({ type: "new" })}
          className={`${panelPrimaryButtonClass} w-full sm:w-auto`}
        >
          {t("+ Nueva estancia")}
        </button>
      </header>

      {setupOpen ? (
        <section
          aria-labelledby="setup-title"
          className="border-sand/70 space-y-4 rounded-3xl border-2 bg-white p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="setup-title" className="text-lg">
              {setupDone === 2 ? t("Todo listo para enviar enlaces") : t("Antes de enviar enlaces")}
            </h2>
            {setupDone === 2 ? (
              <button
                type="button"
                onClick={() => setSetupOpen(false)}
                className="text-teal-deep text-sm font-semibold underline"
              >
                {t("Cerrar")}
              </button>
            ) : (
              <p className="text-ink-soft text-sm">{t("{done} de {total} listos", { done: setupDone, total: 2 })}</p>
            )}
          </div>
          <p className="text-ink-soft -mt-2 text-sm">
            {t("Con esto tus huéspedes llegan y entran sin tener que escribirte.")}
          </p>
          <ol className="space-y-3">
            <SetupItem
              done={Boolean(point)}
              title={t("Ubicación para Waze y Google Maps")}
              doneDetail={
                point ? (
                  <a
                    href={wazeHref(point.lat, point.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-deep font-semibold underline"
                  >
                    {t("Probar en Waze ↗")}
                  </a>
                ) : null
              }
            >
              <form onSubmit={saveLocation} className="space-y-1" noValidate>
                <label htmlFor="setup-location" className="sr-only">
                  {t("Ubicación del hospedaje")}
                </label>
                <div className="flex gap-2">
                  <input
                    id="setup-location"
                    value={locationDraft}
                    disabled={!canEdit}
                    placeholder="9.6460, -85.1700"
                    aria-invalid={locationError ? true : undefined}
                    aria-describedby="setup-location-hint"
                    onChange={(e) => {
                      setLocationDraft(e.target.value);
                      setLocationError("");
                    }}
                    className={`${panelInputClass} min-w-0`}
                  />
                  <button
                    type="submit"
                    disabled={!canEdit || !locationDraft.trim()}
                    className={`${panelSecondaryButtonClass} shrink-0`}
                  >
                    {t("Guardar")}
                  </button>
                </div>
                <p id="setup-location-hint" className={`text-xs ${locationError ? "text-red-700" : "text-ink-soft"}`}>
                  {t(
                    locationError ||
                      "En Google Maps, mantén presionado el punto del hospedaje y copia los números que aparecen. También puedes pegar un enlace de Google Maps.",
                  )}
                </p>
              </form>
            </SetupItem>
            <SetupItem
              done={Boolean(doorCode)}
              title={t("Código de la puerta")}
              doneDetail={<span className="font-mono tracking-widest">{doorCode}</span>}
            >
              {doorForm("setup-door-code")}
              <p className="text-ink-soft mt-1 text-xs">
                {t("Privado: solo aparece en el enlace personal, desde el día de llegada.")}
              </p>
            </SetupItem>
          </ol>
        </section>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-8">
          {sortedRequests.length ? (
            <section id="solicitudes" aria-labelledby="solicitudes-title" className="scroll-mt-24 space-y-3">
              <h2 id="solicitudes-title" className="flex items-center gap-2 text-lg">
                {t("Solicitudes")}
                {pendingCount ? (
                  <span className="bg-sand text-ink rounded-full px-2 py-0.5 text-xs font-bold">
                    {t(pendingCount === 1 ? "1 pendiente" : "{count} pendientes", {
                      count: pendingCount,
                    })}
                  </span>
                ) : null}
              </h2>
              <ul className="space-y-2">
                {sortedRequests.map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    stay={stayById.get(request.stayId)!}
                    price={
                      request.kind === "early"
                        ? summary.early
                        : request.kind === "late"
                          ? summary.late
                          : null
                    }
                    now={now}
                    canEdit={canEdit}
                    onRespond={(status) => respond(request, status)}
                  />
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-label={t("Estancias")} className="space-y-5">
            {stays.length === 0 ? (
              <div className="border-ink/15 rounded-2xl border-2 border-dashed p-6 text-center">
                <p className="font-semibold">{t("Aún no tienes estancias.")}</p>
                <p className="text-ink-soft text-sm">
                  {t("Crea la primera con el nombre del huésped y las fechas de la reserva.")}
                </p>
              </div>
            ) : (
              <>
                {groups.toSend.length ? (
                  <Group
                    title={t("Por enviar ({count})", { count: groups.toSend.length })}
                    hint={t("Estos huéspedes todavía no tienen su enlace.")}
                    accent
                  >
                    {groups.toSend.map((stay) => row(stay, true))}
                  </Group>
                ) : null}
                <Group title={t("Ahora")} empty={t("Nadie hospedado hoy.")}>
                  {groups.now.map((stay) => row(stay, false))}
                </Group>
                <Group title={t("Próximas")} empty={t("No hay llegadas próximas.")}>
                  {groups.upcoming.map((stay) => row(stay, false))}
                </Group>
                {groups.past.length ? (
                  <details className="space-y-2">
                    <summary className="text-ink-soft hover:text-ink cursor-pointer text-xs font-bold tracking-wider">
                      {t("TERMINADAS ({count})", { count: groups.past.length })}
                    </summary>
                    <ul className="mt-2 space-y-2">{groups.past.map((stay) => row(stay, false))}</ul>
                  </details>
                ) : null}
              </>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          {setupOpen ? null : (
            <section className={`${panelCardClass} space-y-3 p-4`} aria-labelledby="door-title">
              <h2 id="door-title" className="text-base font-semibold">
                {t("Código de la puerta")}
              </h2>
              <p className="text-ink-soft text-sm">
                {t(
                  "Privado. Solo aparece en el enlace personal, desde el día de llegada hasta la salida. Nunca en la guía pública.",
                )}
              </p>
              {doorForm("door-code")}
            </section>
          )}

          <section className={`${panelCardClass} space-y-3 p-4`} aria-labelledby="journey-title">
            <h2 id="journey-title" className="text-base font-semibold">
              {t("Ajustes del recorrido")}
            </h2>
            <dl className="space-y-2 text-sm">
              <SummaryRow label={t("Llegada temprana")} value={policyText(summary.early)} />
              <SummaryRow label={t("Salida tardía")} value={policyText(summary.late)} />
              <SummaryRow
                label={t("Cómo llegar")}
                value={point ? t("Waze y Google Maps") : t("Falta la ubicación")}
                warn={!point}
              />
              <SummaryRow label={t("Reseñas")} value={reviewText} />
            </dl>
            {point ? (
              <a
                href={mapsHref(point.lat, point.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-soft block text-xs underline"
              >
                {t("Ver la ubicación en Google Maps ↗")}
              </a>
            ) : null}
            <Link
              href={`/panel/${businessId}#experiencia-huesped`}
              className="text-teal-deep inline-block text-sm font-semibold underline"
            >
              {t("Cambiar ajustes")}
            </Link>
          </section>
        </aside>
      </div>

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center lg:bottom-6"
      >
        {toast ? (
          <div
            className="bg-ink text-cream pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-sm shadow-lg"
          >
            <span>{toast.text}</span>
            {toast.action ? (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  setToast(null);
                }}
                className="text-aqua shrink-0 font-semibold underline"
              >
                {toast.action.label}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {dialog?.type === "new" ? (
        <StayFormDialog
          mode="new"
          initial={blankStayForm({ ...defaults, language: lastLanguage })}
          today={today}
          canShare={canShare}
          onCreate={createStay}
          onClose={() => setDialog(null)}
        />
      ) : null}
      {dialog?.type === "edit" && current ? (
        <StayFormDialog
          mode="edit"
          initial={stayToForm(current)}
          today={today}
          canShare={canShare}
          onSave={(values) => saveStay(current.id, values)}
          onDelete={() => deleteStay(current.id)}
          onClose={() => setDialog(null)}
        />
      ) : null}
      {dialog?.type === "share" && current ? (
        <ShareDialog
          stay={current}
          link={linkOf(current)}
          previewHref={previewOf(current)}
          property={property}
          canShare={canShare}
          intro={dialog.intro}
          onShared={() => markShared(current.id)}
          onLanguage={(language) => {
            const before = current.language;
            const id = current.id;
            updateStay(id, (stay) => ({ ...stay, language }));
            setLastLanguage(language);
            persist(
              id,
              () => setStayLanguage(businessId, id, language),
              () => updateStay(id, (stay) => ({ ...stay, language: before })),
            );
          }}
          onClose={() => setDialog(null)}
        />
      ) : null}
    </div>
  );
}

function SetupItem({
  done,
  title,
  doneDetail,
  children,
}: {
  done: boolean;
  title: string;
  doneDetail?: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <span
        aria-hidden="true"
        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${
          done ? "bg-teal text-white" : "bg-sand/30 text-ink"
        }`}
      >
        {done ? <CheckIcon /> : <span className="text-xs font-bold">!</span>}
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="flex flex-wrap items-baseline gap-x-3 font-semibold">
          {title}
          {done ? <span className="text-sm font-normal">{doneDetail}</span> : null}
        </p>
        {done ? null : children}
      </div>
    </li>
  );
}

function Group({
  title,
  hint,
  empty,
  accent,
  children,
}: {
  title: string;
  hint?: string;
  empty?: string;
  accent?: boolean;
  children: ReactNode[];
}) {
  return (
    <div className="space-y-2">
      <h3 className={`text-xs font-bold tracking-wider uppercase ${accent ? "text-ink" : "text-ink-soft"}`}>
        {title}
      </h3>
      {hint ? <p className="text-ink-soft -mt-1 text-sm">{hint}</p> : null}
      {children.length ? (
        <ul className="space-y-2">{children}</ul>
      ) : (
        <p className="text-ink-soft text-sm">{empty}</p>
      )}
    </div>
  );
}

function SummaryRow({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-ink-soft">{label}</dt>
      <dd className={`text-right font-semibold ${warn ? "text-red-700" : ""}`}>{value}</dd>
    </div>
  );
}

function RequestCard({
  request,
  stay,
  price,
  now,
  canEdit,
  onRespond,
}: {
  request: HostRequest;
  stay: HostStay;
  price: RequestPolicy | null;
  now: Date;
  canEdit: boolean;
  onRespond: (status: Exclude<RequestStatus, "pending">) => void;
}) {
  const { t, locale } = usePanelI18n();
  const pending = request.status === "pending";
  const cost =
    price?.mode === "paid"
      ? t("{price} · lo cobras tú aparte", { price: formatUsd(price.price) })
      : price?.mode === "free"
        ? t("Gratis")
        : null;
  return (
    <li className={`rounded-2xl border-2 bg-white p-4 ${pending ? "border-sand/80" : "border-cream-dark"}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="font-semibold">
          {t(REQUEST_LABELS[request.kind])}
          {request.time ? (
            <span suppressHydrationWarning>
              {" · "}
              {formatHm(request.time, locale)}
            </span>
          ) : null}
        </p>
        <p className="text-ink-soft text-xs" suppressHydrationWarning>
          {timeAgo(request.createdAt, now, locale)}
        </p>
      </div>
      <p className="text-ink-soft text-sm">
        {stay.guestName}
        {cost ? ` · ${cost}` : ""}
      </p>
      {request.note ? (
        <p className="border-cream-dark mt-2 border-l-2 pl-3 text-sm italic">“{request.note}”</p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {pending ? (
          <>
            <button
              type="button"
              disabled={!canEdit}
              onClick={() => onRespond("approved")}
              className={`${panelPrimaryButtonClass} !px-5 !py-2`}
            >
              {t("Aprobar")}
            </button>
            <button
              type="button"
              disabled={!canEdit}
              onClick={() => onRespond("declined")}
              className={`${panelSecondaryButtonClass} !px-4 !py-2`}
            >
              {t("Rechazar")}
            </button>
          </>
        ) : (
          <>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                request.status === "approved" ? "bg-teal/15 text-teal-deep" : "bg-ink/5 text-ink-soft"
              }`}
            >
              {t(request.status === "approved" ? "Aprobada" : "Rechazada")}
            </span>
            <span className="text-ink-soft text-xs">
              {t("Avísale a {name} por el chat donde hablan.", { name: firstName(stay.guestName) })}
            </span>
          </>
        )}
        {stay.phone ? (
          <a
            href={whatsappHref(stay.phone, "")}
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-deep ml-auto text-sm font-semibold underline"
          >
            {t("Escribir por WhatsApp")}
          </a>
        ) : null}
      </div>
    </li>
  );
}
