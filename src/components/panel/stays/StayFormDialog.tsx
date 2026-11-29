"use client";

import { useState, type FormEvent, type ReactNode } from "react";

import { usePanelI18n } from "@/components/panel/PanelLanguageProvider";
import {
  panelInputClass,
  panelPrimaryButtonClass,
  panelSecondaryButtonClass,
} from "@/components/panel/ui";
import {
  stayFormErrors,
  stayFormSchema,
  type StayFormInput,
  type StayFormValues,
} from "@/lib/stays/form";
import { addDays } from "@/lib/stays/time";
import { OCCASIONS, type Occasion } from "@/lib/stays/types";
import { GUIDE_LANGUAGES } from "@/lib/templates/i18n";

import { DateRangePicker } from "./DateRangePicker";
import { Dialog } from "./Dialog";
import { LANGUAGE_NAMES, LANGUAGE_TAGS, OCCASION_LABELS } from "./labels";

type Errors = Partial<Record<keyof StayFormInput, string>>;

/** What happens after a new stay is created. */
export type CreateAction = "copy" | "share" | "save";

/** Fields that live under "Más detalles"; an error there opens it. */
const DETAIL_FIELDS: readonly (keyof StayFormInput)[] = [
  "check_in_time",
  "check_out_time",
  "guests",
  "occasion",
  "occasion_note",
  "email",
  "phone",
  "door_code",
];

/** Occasions in the order the host picks them; "other" reads as "nothing special". */
const OCCASION_ORDER: readonly Occasion[] = ["other", ...OCCASIONS.filter((o) => o !== "other")];

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  const { t } = usePanelI18n();
  return (
    <div className="min-w-0 space-y-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint ? <p className="text-ink-soft text-xs">{hint}</p> : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-red-700">
          {t(error)}
        </p>
      ) : null}
    </div>
  );
}

function formatHm(hm: string, locale: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(hm);
  if (!match) return hm;
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(
    new Date(Date.UTC(2000, 0, 1, Number(match[1]), Number(match[2]))),
  );
}

/**
 * Create or edit a stay. Creating asks only for the name and the dates; the rest has
 * sensible defaults under "Más detalles", and one button creates the stay and copies
 * (or shares) the message for the guest.
 */
export function StayFormDialog({
  mode,
  initial,
  today,
  canShare,
  onCreate,
  onSave,
  onDelete,
  onClose,
}: {
  mode: "new" | "edit";
  initial: StayFormInput;
  /** "YYYY-MM-DD" on the property's calendar. */
  today: string;
  canShare: boolean;
  onCreate?: (values: StayFormValues, action: CreateAction) => void;
  onSave?: (values: StayFormValues) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const { t, locale } = usePanelI18n();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [detailsOpen, setDetailsOpen] = useState(mode === "edit");
  const formId = "stay-form";

  const set = <K extends keyof StayFormInput>(key: K, value: StayFormInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };
  const input = (key: keyof StayFormInput) => ({
    id: `stay-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `stay-${key}-error` : undefined,
  });

  /** Validates; on errors shows them, opens what hides them and focuses the first one. */
  function validate(): StayFormValues | null {
    const result = stayFormSchema.safeParse(values);
    if (result.success) return result.data;
    const next = stayFormErrors(result.error);
    setErrors(next);
    if (DETAIL_FIELDS.some((key) => next[key])) setDetailsOpen(true);
    const first = (Object.keys(values) as (keyof StayFormInput)[]).find((key) => next[key]);
    const target =
      first === "check_in_date" || first === "check_out_date" ? "stay-dates" : `stay-${first}`;
    if (first) requestAnimationFrame(() => document.getElementById(target)?.focus());
    return null;
  }

  // The primary button is the form's only submit button, so Enter creates and copies.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valid = validate();
    if (!valid) return;
    if (mode === "edit") onSave?.(valid);
    else onCreate?.(valid, canShare ? "share" : "copy");
  }

  function saveOnly() {
    const valid = validate();
    if (valid) onCreate?.(valid, "save");
  }

  const occasionText =
    values.occasion === "other" ? t("Sin ocasión especial") : t(OCCASION_LABELS[values.occasion]);
  const guestsText = Number.isNaN(values.guests)
    ? ""
    : t(values.guests === 1 ? "1 huésped" : "{count} huéspedes", { count: values.guests });
  const dateError = errors.check_in_date ?? errors.check_out_date;

  return (
    <Dialog
      title={mode === "new" ? t("Nueva estancia") : t("Editar estancia")}
      onClose={onClose}
      footer={
        mode === "new" ? (
          <>
            <button
              type="button"
              onClick={saveOnly}
              className="text-ink-soft hover:text-ink mr-auto text-sm font-semibold underline"
            >
              {t("Solo guardar")}
            </button>
            <button type="submit" form={formId} className={panelPrimaryButtonClass}>
              {canShare ? t("Crear y compartir") : t("Crear y copiar mensaje")}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onDelete}
              className="mr-auto text-sm font-semibold text-red-700 hover:underline"
            >
              {t("Eliminar estancia")}
            </button>
            <button type="button" onClick={onClose} className={panelSecondaryButtonClass}>
              {t("Cancelar")}
            </button>
            <button type="submit" form={formId} className={panelPrimaryButtonClass}>
              {t("Guardar cambios")}
            </button>
          </>
        )
      }
    >
      <form id={formId} onSubmit={submit} noValidate className="space-y-5">
        <Field id="stay-guest_name" label={t("Nombre del huésped")} error={errors.guest_name}>
          <input
            {...input("guest_name")}
            className={panelInputClass}
            autoComplete="off"
            value={values.guest_name}
            onChange={(e) => set("guest_name", e.target.value)}
          />
        </Field>

        <div className="space-y-1">
          <p id="stay-dates-label" className="text-sm font-semibold">
            {t("Fechas")}
          </p>
          {/* Focus target when the dates have an error. */}
          <div id="stay-dates" tabIndex={-1} aria-labelledby="stay-dates-label" className="outline-none">
            <DateRangePicker
              value={{ start: values.check_in_date, end: values.check_out_date }}
              onChange={(range) => {
                setValues((current) => ({
                  ...current,
                  check_in_date: range.start,
                  check_out_date: range.end,
                }));
                setErrors((current) => ({
                  ...current,
                  check_in_date: undefined,
                  check_out_date: undefined,
                }));
              }}
              today={today}
              min={addDays(today, -7)}
              describedBy={dateError ? "stay-dates-error" : undefined}
            />
          </div>
          {dateError ? (
            <p id="stay-dates-error" className="text-sm text-red-700">
              {t(dateError)}
            </p>
          ) : null}
        </div>

        <div className="border-cream-dark rounded-2xl border bg-white/60">
          <button
            type="button"
            aria-expanded={detailsOpen}
            aria-controls="stay-details"
            onClick={() => setDetailsOpen((open) => !open)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
          >
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{t("Más detalles")}</span>
              <span className="text-ink-soft block truncate text-xs" suppressHydrationWarning>
                {t("Llega {checkIn}, sale {checkOut}", {
                  checkIn: formatHm(values.check_in_time, locale),
                  checkOut: formatHm(values.check_out_time, locale),
                })}
                {guestsText ? ` · ${guestsText}` : ""} · {occasionText}
              </span>
            </span>
            <span aria-hidden="true" className={`text-teal-deep transition-transform ${detailsOpen ? "rotate-180" : ""}`}>
              ▾
            </span>
          </button>
          {detailsOpen ? (
            <div id="stay-details" className="border-cream-dark space-y-4 border-t px-4 pt-4 pb-4">
              <div className="grid grid-cols-2 gap-3">
                <Field id="stay-check_in_time" label={t("Hora de llegada")} error={errors.check_in_time}>
                  <input
                    {...input("check_in_time")}
                    type="time"
                    className={panelInputClass}
                    value={values.check_in_time}
                    onChange={(e) => set("check_in_time", e.target.value)}
                  />
                </Field>
                <Field id="stay-check_out_time" label={t("Hora de salida")} error={errors.check_out_time}>
                  <input
                    {...input("check_out_time")}
                    type="time"
                    className={panelInputClass}
                    value={values.check_out_time}
                    onChange={(e) => set("check_out_time", e.target.value)}
                  />
                </Field>
                <Field id="stay-guests" label={t("Huéspedes")} error={errors.guests}>
                  <input
                    {...input("guests")}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={30}
                    className={panelInputClass}
                    value={Number.isNaN(values.guests) ? "" : values.guests}
                    onChange={(e) =>
                      set("guests", e.target.value === "" ? Number.NaN : Number(e.target.value))
                    }
                  />
                </Field>
                {mode === "edit" ? (
                  <Field id="stay-language" label={t("Idioma del huésped")}>
                    <select
                      {...input("language")}
                      className={panelInputClass}
                      value={values.language}
                      onChange={(e) => set("language", e.target.value as StayFormInput["language"])}
                    >
                      {GUIDE_LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {LANGUAGE_NAMES[lang]}
                        </option>
                      ))}
                    </select>
                  </Field>
                ) : null}
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold">{t("Ocasión")}</legend>
                <p className="text-ink-soft text-xs">
                  {t("Personaliza la bienvenida que ve tu huésped.")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {OCCASION_ORDER.map((occasion) => (
                    <label
                      key={occasion}
                      className="border-cream-dark has-[:checked]:border-teal-deep has-[:checked]:bg-teal-deep has-[:focus-visible]:ring-aqua/60 cursor-pointer rounded-full border bg-white px-3 py-1.5 text-sm font-semibold transition-colors has-[:checked]:text-white has-[:focus-visible]:ring-2"
                    >
                      <input
                        type="radio"
                        name="stay-occasion"
                        value={occasion}
                        checked={values.occasion === occasion}
                        onChange={() => set("occasion", occasion)}
                        className="sr-only"
                      />
                      {t(occasion === "other" ? "Ninguna en especial" : OCCASION_LABELS[occasion])}
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field
                id="stay-occasion_note"
                label={t("Nota para ti (opcional)")}
                hint={t("Solo la ves tú. Ejemplo: cumple 30 el sábado.")}
                error={errors.occasion_note}
              >
                <input
                  {...input("occasion_note")}
                  className={panelInputClass}
                  value={values.occasion_note}
                  onChange={(e) => set("occasion_note", e.target.value)}
                />
              </Field>

              <Field
                id="stay-door_code"
                label={t("Código de la puerta para esta estancia")}
                hint={t("Opcional. Déjalo vacío para usar el de la propiedad.")}
                error={errors.door_code}
              >
                <input
                  {...input("door_code")}
                  maxLength={40}
                  autoComplete="off"
                  className={`${panelInputClass} font-mono tracking-widest`}
                  value={values.door_code}
                  onChange={(e) => set("door_code", e.target.value)}
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field id="stay-phone" label={t("WhatsApp del huésped")} error={errors.phone}>
                  <input
                    {...input("phone")}
                    type="tel"
                    inputMode="tel"
                    className={panelInputClass}
                    value={values.phone}
                    onChange={(e) => set("phone", e.target.value)}
                  />
                </Field>
                <Field id="stay-email" label={t("Correo del huésped")} error={errors.email}>
                  <input
                    {...input("email")}
                    type="email"
                    inputMode="email"
                    autoComplete="off"
                    className={panelInputClass}
                    value={values.email}
                    onChange={(e) => set("email", e.target.value)}
                  />
                </Field>
              </div>
              <p className="text-ink-soft -mt-2 text-xs">
                {t(
                  "Opcionales. Para abrir el chat con un toque y avisarle cuando respondas. Se borran 30 días después de la salida.",
                )}
              </p>
            </div>
          ) : null}
        </div>

        {mode === "new" ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p id="stay-message-language" className="text-sm font-semibold">
              {t("Mensaje en")}
            </p>
            <div
              role="radiogroup"
              aria-labelledby="stay-message-language"
              className="bg-cream-dark/70 flex gap-1 rounded-full p-1"
            >
              {GUIDE_LANGUAGES.map((lang) => (
                <label
                  key={lang}
                  className="text-ink-soft has-[:checked]:text-ink has-[:focus-visible]:ring-aqua/60 cursor-pointer rounded-full px-3 py-1 text-xs font-bold has-[:checked]:bg-white has-[:checked]:shadow-sm has-[:focus-visible]:ring-2"
                >
                  <input
                    type="radio"
                    name="stay-message-language"
                    value={lang}
                    checked={values.language === lang}
                    onChange={() => set("language", lang)}
                    className="sr-only"
                  />
                  <span aria-hidden="true">{LANGUAGE_TAGS[lang]}</span>
                  <span className="sr-only">{LANGUAGE_NAMES[lang]}</span>
                </label>
              ))}
            </div>
          </div>
        ) : null}
      </form>
    </Dialog>
  );
}
