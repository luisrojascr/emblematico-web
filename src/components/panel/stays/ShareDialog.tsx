"use client";

import { useState } from "react";

import { usePanelI18n } from "@/components/panel/PanelLanguageProvider";
import {
  panelInputClass,
  panelPrimaryButtonClass,
  panelSecondaryButtonClass,
} from "@/components/panel/ui";
import { shareMessage, whatsappShareHref } from "@/lib/stays/message";
import type { HostStay } from "@/lib/stays/types";
import { GUIDE_LANGUAGES, type GuideLanguage } from "@/lib/templates/i18n";

import { Dialog } from "./Dialog";
import { LANGUAGE_NAMES, LANGUAGE_TAGS } from "./labels";

/** The personal link and a ready message for Airbnb, Booking or WhatsApp. */
export function ShareDialog({
  stay,
  link,
  previewHref,
  property,
  sample,
  canShare,
  intro,
  onShared,
  onLanguage,
  onClose,
}: {
  stay: HostStay;
  link: string;
  /** Where "Ver como huésped" goes (the example stay until stays are stored). */
  previewHref: string;
  property: string;
  sample: boolean;
  /** The device has a share sheet (phones): "Compartir" becomes the main button. */
  canShare: boolean;
  /** Shown on top, e.g. right after the stay is created. */
  intro?: string;
  /** The host copied or shared the link, so it no longer shows as "to send". */
  onShared: () => void;
  /** The guest's language changed with the message language. */
  onLanguage: (language: GuideLanguage) => void;
  onClose: () => void;
}) {
  const { t } = usePanelI18n();
  const compose = (lang: GuideLanguage) => shareMessage(lang, { ...stay, property, link });
  const [message, setMessage] = useState(() => compose(stay.language));
  const [copied, setCopied] = useState<"link" | "message" | null>(null);
  const first = stay.guestName.trim().split(/\s+/)[0] ?? "";

  function copy(what: "link" | "message") {
    void navigator.clipboard.writeText(what === "link" ? link : message).then(() => {
      setCopied(what);
      onShared();
      window.setTimeout(() => setCopied((current) => (current === what ? null : current)), 2000);
    });
  }

  function share() {
    navigator.share({ text: message }).then(
      () => {
        onShared();
        onClose();
      },
      // Closing the share sheet without choosing an app is not an error.
      () => {},
    );
  }

  const copyMessageLabel = copied === "message" ? t("Mensaje copiado") : t("Copiar mensaje");

  return (
    <Dialog
      title={t("Enviar enlace a {name}", { name: first })}
      onClose={onClose}
      footer={
        <>
          <a
            href={previewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-deep mr-auto text-sm font-semibold underline"
          >
            {t("Ver como huésped ↗")}
          </a>
          {canShare ? (
            <>
              <button type="button" onClick={() => copy("message")} className={panelSecondaryButtonClass}>
                {copyMessageLabel}
              </button>
              <button type="button" onClick={share} className={panelPrimaryButtonClass}>
                {t("Compartir")}
              </button>
            </>
          ) : (
            <>
              <a
                href={whatsappShareHref(stay.phone, message)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onShared}
                className={panelSecondaryButtonClass}
              >
                {t("Abrir WhatsApp")}
              </a>
              <button type="button" onClick={() => copy("message")} className={panelPrimaryButtonClass}>
                {copyMessageLabel}
              </button>
            </>
          )}
        </>
      }
    >
      {intro ? (
        <p role="status" className="bg-teal/10 text-teal-deep rounded-2xl px-4 py-3 text-sm font-semibold">
          {intro}
        </p>
      ) : null}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="share-message" className="text-sm font-semibold">
            {t("Mensaje")}
          </label>
          <div
            role="radiogroup"
            aria-label={t("Idioma del mensaje")}
            className="bg-cream-dark/70 flex gap-1 rounded-full p-1"
          >
            {GUIDE_LANGUAGES.map((option) => (
              <label
                key={option}
                className="text-ink-soft has-[:checked]:text-ink has-[:focus-visible]:ring-aqua/60 cursor-pointer rounded-full px-3 py-1 text-xs font-bold has-[:checked]:bg-white has-[:checked]:shadow-sm has-[:focus-visible]:ring-2"
              >
                <input
                  type="radio"
                  name="share-language"
                  value={option}
                  checked={stay.language === option}
                  onChange={() => {
                    onLanguage(option);
                    setMessage(compose(option));
                  }}
                  className="sr-only"
                />
                <span aria-hidden="true">{LANGUAGE_TAGS[option]}</span>
                <span className="sr-only">{LANGUAGE_NAMES[option]}</span>
              </label>
            ))}
          </div>
        </div>
        <textarea
          id="share-message"
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={`${panelInputClass} text-sm leading-relaxed`}
        />
        <p className="text-ink-soft text-xs">
          {t("Pégalo en el chat de Airbnb o Booking, o envíalo por WhatsApp. Puedes editarlo antes.")}
        </p>
      </div>

      <div className="space-y-1">
        <label htmlFor="share-link" className="text-sm font-semibold">
          {t("Solo el enlace")}
        </label>
        <div className="flex gap-2">
          <input
            id="share-link"
            readOnly
            value={link}
            onFocus={(e) => e.currentTarget.select()}
            className={`${panelInputClass} min-w-0 font-mono text-sm`}
          />
          <button
            type="button"
            onClick={() => copy("link")}
            className={`${panelSecondaryButtonClass} shrink-0`}
          >
            {copied === "link" ? t("Copiado") : t("Copiar")}
          </button>
        </div>
        <p className="text-ink-soft text-xs">
          {sample
            ? t(
                "Vista de prueba: este enlace funcionará cuando las estancias se guarden. Para ver lo que verá tu huésped, usa “Ver como huésped”.",
              )
            : t("Solo sirve para esta estancia. El código de la puerta aparece el día de llegada.")}
        </p>
      </div>
    </Dialog>
  );
}
