"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { usePanelI18n } from "@/components/panel/PanelLanguageProvider";

export function PanelNav({
  businessId,
  stays = false,
}: {
  businessId: string;
  /** Show the Estancias tab (hospitality guides, while stays are a preview). */
  stays?: boolean;
}) {
  const { t } = usePanelI18n();
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  const base = `/panel/${businessId}`;
  // Phones get short labels so every tab fits; wider screens get the full ones.
  const links = [
    { href: base, label: "Contenido de la guía", short: "Guía" },
    ...(stays
      ? [{ href: `${base}/estancias`, label: "Estancias", short: "Estancias" }]
      : []),
    { href: `${base}/vista-previa`, label: "Vista previa", short: "Vista previa" },
    { href: `${base}/qr`, label: "Compartir y QR", short: "Compartir" },
  ];

  // If the tabs still scroll (larger text, longer translations), bring the open one into
  // view without moving the page vertically.
  useEffect(() => {
    const bar = nav.current;
    const current = bar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!bar || !current) return;
    const left = current.offsetLeft - bar.offsetLeft;
    if (left < bar.scrollLeft || left + current.offsetWidth > bar.scrollLeft + bar.clientWidth)
      bar.scrollLeft = left - 16;
  }, [pathname]);

  return (
    <nav
      ref={nav}
      aria-label={t("Secciones del hospedaje")}
      className="-mb-px flex gap-5 overflow-x-auto text-sm sm:gap-6"
    >
      {links.map((link) => {
        const current =
          link.href === base
            ? pathname === base
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current ? "page" : undefined}
            className={`shrink-0 border-b-2 pb-3 font-semibold transition-colors ${
              !current && link.href.endsWith("/vista-previa") ? "xl:hidden " : ""
            }${
              current
                ? "border-sand text-ink"
                : "text-ink-soft hover:text-ink border-transparent"
            }`}
          >
            <span className="sm:hidden">{t(link.short)}</span>
            <span className="hidden sm:inline">{t(link.label)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
