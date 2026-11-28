"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";

import { usePanelI18n } from "@/components/panel/PanelLanguageProvider";
import { FieldError } from "@/components/admin/ui";
import { parseCoordinates } from "@/lib/stays/location";
import { mapsHref, wazeHref } from "@/lib/templates/common";
import type { HospitalityContent } from "@/lib/templates/hospitality/schema";

import { TextField } from "./fields";
import { panelInputClass } from "./ui";

type Form = UseFormReturn<HospitalityContent>;
type PolicyKey = "early_check_in" | "late_check_out";

/** Anchor the Estancias tab links to. */
export const JOURNEY_SETTINGS_ID = "experiencia-huesped";

const MODES = [
  { value: "off", label: "No ofrecer" },
  { value: "free", label: "Gratis" },
  { value: "paid", label: "Con costo" },
] as const;

function Card({ title, help, children }: { title: string; help: string; children: ReactNode }) {
  const { t } = usePanelI18n();
  return (
    <div className="border-cream-dark space-y-3 rounded-2xl border bg-white p-4">
      <div>
        <h3 className="text-base font-semibold">{t(title)}</h3>
        <p className="text-ink-soft text-sm">{t(help)}</p>
      </div>
      {children}
    </div>
  );
}

function PolicyField({
  form,
  name,
  title,
  help,
}: {
  form: Form;
  name: PolicyKey;
  title: string;
  help: string;
}) {
  const { t } = usePanelI18n();
  const mode = useWatch({ control: form.control, name: `journey.${name}.mode` });
  const error = form.formState.errors.journey?.[name]?.price?.message;
  const priceId = `journey-${name}-price`;
  return (
    <Card title={title} help={help}>
      <div
        role="radiogroup"
        aria-label={t(title)}
        className="bg-cream inline-flex flex-wrap gap-1 rounded-full p-1"
      >
        {MODES.map((option) => (
          <label
            key={option.value}
            className="has-[:checked]:bg-teal-deep has-[:focus-visible]:ring-aqua/60 text-ink-soft cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors has-[:checked]:text-white has-[:focus-visible]:ring-2"
          >
            <input
              type="radio"
              value={option.value}
              className="sr-only"
              {...form.register(`journey.${name}.mode`)}
            />
            {t(option.label)}
          </label>
        ))}
      </div>
      {mode === "paid" ? (
        <div className="space-y-1">
          <label htmlFor={priceId} className="text-sm font-medium">
            {t("Precio en dólares")}
          </label>
          <div className="relative max-w-40">
            <span
              aria-hidden="true"
              className="text-ink-soft pointer-events-none absolute top-1/2 left-4 -translate-y-1/2"
            >
              $
            </span>
            <input
              id={priceId}
              type="number"
              inputMode="decimal"
              min={1}
              max={1000}
              step="any"
              className={`${panelInputClass} pl-8`}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${priceId}-error` : undefined}
              {...form.register(`journey.${name}.price`, {
                setValueAs: (value: string) => (value === "" ? 0 : Number(value)),
              })}
            />
          </div>
          <FieldError id={`${priceId}-error`} message={error ? t(error) : undefined} />
        </div>
      ) : null}
    </Card>
  );
}

/**
 * Settings of the personal link each guest receives (lib/stays). Saved with the guide
 * draft like any other content; the private door code lives in the Estancias tab.
 */
export function JourneyFields({ form, enabled }: { form: Form; enabled: boolean }) {
  const { t } = usePanelI18n();
  const errors = form.formState.errors.journey;
  const location = useWatch({ control: form.control, name: "journey.location" }) ?? "";
  const point = parseCoordinates(location);

  return (
    <section id={JOURNEY_SETTINGS_ID} className="scroll-mt-24 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl">{t("Experiencia del huésped")}</h2>
        <span className="bg-aqua/25 text-teal-deep rounded-full px-2 py-0.5 text-xs font-bold">
          {t("Nuevo")}
        </span>
      </div>
      <p className="text-ink-soft text-sm">
        {t(
          "Se usa en el enlace personal que envías a cada huésped desde Estancias. Tu guía pública no cambia.",
        )}
      </p>
      {enabled ? (
        <div className="bg-cream/70 space-y-3 rounded-3xl p-3 sm:p-4">
          <Card
            title="Cómo llegar"
            help="Tu huésped abre Waze o Google Maps con la ubicación exacta."
          >
            <TextField
              id="journey-location"
              label={t("Ubicación del hospedaje")}
              hint={t(
                "En Google Maps, mantén presionado el punto del hospedaje y copia los números que aparecen. También puedes pegar un enlace de Google Maps.",
              )}
              registration={form.register("journey.location")}
              error={errors?.location?.message}
            />
            {point ? (
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <a
                  href={wazeHref(point.lat, point.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-deep font-semibold underline"
                >
                  {t("Probar en Waze ↗")}
                </a>
                <a
                  href={mapsHref(point.lat, point.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-deep font-semibold underline"
                >
                  {t("Probar en Google Maps ↗")}
                </a>
              </div>
            ) : null}
          </Card>
          <PolicyField
            form={form}
            name="early_check_in"
            title="Llegada temprana"
            help="Tu huésped la pide desde su enlace y tú la apruebas. Si tiene costo, por ahora lo cobras tú aparte."
          />
          <PolicyField
            form={form}
            name="late_check_out"
            title="Salida tardía"
            help="Igual que la llegada temprana: tú decides si la apruebas y cobras aparte si tiene costo."
          />
          <Card
            title="Reseñas"
            help="Si tu huésped califica su estadía con 4 o 5 estrellas, le invitamos a dejar una reseña pública. Con menos, el comentario te llega solo a ti."
          >
            <TextField
              id="journey-review-google"
              label={t("Enlace para dejar una reseña en Google")}
              hint={t("En tu perfil de negocio de Google, toca “Pedir reseñas” y copia el enlace.")}
              registration={form.register("journey.review_google_url")}
              error={errors?.review_google_url?.message}
            />
            <TextField
              id="journey-review-airbnb"
              label={t("Enlace de tu anuncio en Airbnb")}
              hint={"https://www.airbnb.com/rooms/…"}
              registration={form.register("journey.review_airbnb_url")}
              error={errors?.review_airbnb_url?.message}
            />
          </Card>
        </div>
      ) : (
        <Link
          href="/panel/configuracion#planes"
          className="border-cream-dark hover:border-teal/50 flex items-start gap-3 rounded-2xl border border-dashed bg-white/60 p-4 transition-colors"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{t("Enlace personal para cada huésped")}</span>
            <span className="text-ink-soft block text-sm">
              {t(
                "Bienvenida con su nombre, cómo llegar, código de la puerta y solicitudes. Disponible en los planes de pago.",
              )}
            </span>
          </span>
          <span className="bg-sand/30 text-ink shrink-0 rounded-full px-2 py-0.5 text-xs font-bold">
            {t("Ver planes")}
          </span>
        </Link>
      )}
    </section>
  );
}
