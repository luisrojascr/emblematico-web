import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PanelHeading } from "@/components/panel/PanelHeading";
import { PanelLoading } from "@/components/panel/PanelLanguageProvider";
import { StaysBoard } from "@/components/panel/stays/StaysBoard";
import { panelCardClass, panelPrimaryButtonClass } from "@/components/panel/ui";
import { loadEntitlements } from "@/lib/panel/entitlements";
import { getPanelI18n } from "@/lib/panel/i18n-server";
import { loadPanelPage } from "@/lib/panel/load";
import { businessPublicUrl } from "@/lib/qr/render";
import { loadStayBoard } from "@/lib/stays/board";
import { journeyConfigOf } from "@/lib/stays/config";
import { STAYS_PREVIEW } from "@/lib/stays/flags";
import { defaultContent, parsePageContent } from "@/lib/templates/registry";
import { toTime24 } from "@/lib/templates/time";

async function Stays({ id }: { id: string }) {
  const { t } = await getPanelI18n();
  const page = await loadPanelPage(id);
  if (!page || page.templateKey !== "hospitality") notFound();
  const parsed =
    parsePageContent(page.templateKey, page.draft) ?? defaultContent("hospitality");
  if (parsed.templateKey !== "hospitality") notFound();
  const content = parsed.content;
  const entitlements = await loadEntitlements();
  const paid = entitlements !== null && entitlements.plan !== "free";

  if (!paid) {
    return (
      <PanelHeading page={page} wide>
        <div className={`${panelCardClass} max-w-2xl space-y-3 p-6`}>
          <h2 className="text-xl">{t("Un enlace personal para cada huésped")}</h2>
          <p className="text-ink-soft">
            {t(
              "Crea una estancia por reserva y envíale a tu huésped su enlace: lo saluda por su nombre, le muestra cómo llegar y el código de la puerta el día de llegada, y desde ahí te pide llegada temprana, salida tardía o ayuda.",
            )}
          </p>
          <p className="text-ink-soft text-sm">{t("Disponible en los planes de pago.")}</p>
          <Link href="/panel/configuracion#planes" className={panelPrimaryButtonClass}>
            {t("Ver planes")}
          </Link>
        </div>
      </PanelHeading>
    );
  }

  const times = {
    checkIn: toTime24(content.stay.check_in) ?? "15:00",
    checkOut: toTime24(content.stay.check_out) ?? "11:00",
  };
  const config = journeyConfigOf(content.journey);
  const board = await loadStayBoard(page.id);
  if (!board) {
    return (
      <PanelHeading page={page} wide>
        <p role="alert" className={`${panelCardClass} max-w-2xl p-6 text-red-700`}>
          {t("No pudimos cargar las estancias. Recarga la página en un momento.")}
        </p>
      </PanelHeading>
    );
  }
  const now = new Date();
  const canEdit = page.status === "active" && !page.pausedByPlan;

  return (
    <PanelHeading page={page} wide>
      <StaysBoard
        businessId={page.id}
        slug={page.slug}
        property={page.name}
        guideUrl={businessPublicUrl(page.slug)}
        initial={board}
        now={now.toISOString()}
        defaults={{ ...times, language: content.language }}
        summary={{
          early: config.earlyCheckIn,
          late: config.lateCheckOut,
          reviewGoogle: config.reviewGoogleUrl !== "",
          reviewAirbnb: config.reviewAirbnbUrl !== "",
        }}
        location={content.journey.location}
        canEdit={canEdit}
        lockedMessage={
          canEdit
            ? undefined
            : t(
                page.pausedByPlan
                  ? "Esta guía está en pausa por tu plan. Puedes ver el contenido, no editarlo. Actualiza tu plan para reactivarla."
                  : "Este negocio está suspendido o archivado. Puedes ver el contenido, no editarlo.",
              )
        }
      />
    </PanelHeading>
  );
}

export default function StaysPage({ params }: PageProps<"/panel/[businessId]/estancias">) {
  if (!STAYS_PREVIEW) notFound();
  return (
    <Suspense fallback={<PanelLoading />}>
      <StaysLoader params={params} />
    </Suspense>
  );
}

async function StaysLoader({
  params,
}: {
  params: PageProps<"/panel/[businessId]/estancias">["params"];
}) {
  const { businessId } = await params;
  return <Stays id={businessId} />;
}
