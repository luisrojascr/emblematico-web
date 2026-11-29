import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { getPublicPage } from "@/lib/pages/public";
import { hasJourneySettings, journeyConfigOf } from "@/lib/stays/config";
import {
  buildDemoStay,
  DEMO_CONFIG,
  DEMO_DOOR_CODE,
  DEMO_SAMPLE_GUIDE,
  DEMO_STAGES,
  DEMO_TOKEN,
  isDemoAllowed,
  parseDemoOccasion,
  parseDemoStage,
} from "@/lib/stays/demo";
import { getStayGuide } from "@/lib/stays/guide";
import type { StayGuide } from "@/lib/stays/records";
import { computeStage, doorCodeVisible } from "@/lib/stays/stage";
import { OCCASIONS, type Occasion, type StageOrAfter } from "@/lib/stays/types";
import type { GuestRequest } from "@/lib/templates/hospitality/journey/JourneyRequests";
import { JourneyTop } from "@/lib/templates/hospitality/journey/JourneyTop";
import {
  TemplateView,
  parsePageContent,
  type PageContent,
} from "@/lib/templates/registry";

import { sendStayRequest } from "./actions";

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/**
 * The live site. Vercel previews run a production build too, but they are for review, like
 * local development: same rule as STAYS_PREVIEW, so the Estancias panel's "Ver como huésped"
 * opens the example stay of any property there.
 */
const PRODUCTION = process.env.VERCEL_ENV === "production";

// One guest's personal guide: never indexed, and the token never leaks through Referer.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// Cache Components needs one prerendered param; the content is read at request time.
export async function generateStaticParams() {
  return [{ slug: "ejemplo", token: DEMO_TOKEN }];
}

export default function GuestJourneyPage({
  params,
  searchParams,
}: PageProps<"/negocio/[slug]/e/[token]">) {
  return (
    <Suspense fallback={<div className="bg-cream min-h-dvh" />}>
      <JourneyContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

type Guide = {
  name: string;
  branding: boolean;
  page: PageContent;
  /** True when the database could not be read and the built-in sample is shown. */
  sample: boolean;
};

async function loadGuide(slug: string): Promise<Guide | null> {
  try {
    const result = await getPublicPage(slug);
    if (result.kind !== "page") return null;
    const page = parsePageContent(result.templateKey, result.content);
    return page ? { name: result.name, branding: result.branding, page, sample: false } : null;
  } catch (error) {
    // Locally and on previews only: keep the journey UI reviewable when the database is unreachable.
    if (PRODUCTION) throw error;
    console.warn(
      "Guest journey: could not read the guide, showing the sample one instead.",
      error instanceof Error ? (error.cause ?? error.message) : error,
    );
    const page = parsePageContent("hospitality", DEMO_SAMPLE_GUIDE.content);
    return page ? { name: DEMO_SAMPLE_GUIDE.name, branding: true, page, sample: true } : null;
  }
}

async function JourneyContent({
  params,
  searchParams,
}: PageProps<"/negocio/[slug]/e/[token]">) {
  const { slug, token } = await params;
  if (slug.length < 3 || slug.length > 60 || !SLUG_PATTERN.test(slug)) notFound();
  if (token === DEMO_TOKEN) return <DemoJourney slug={slug} query={await searchParams} />;
  return <StayJourney slug={slug} token={token} />;
}

/** A real guest's guide: their stay, read by the token of their link. */
async function StayJourney({ slug, token }: { slug: string; token: string }) {
  const stayGuide = await getStayGuide(token);
  if (!stayGuide) notFound();
  // The property changed its address: send the guest to the current one.
  if (stayGuide.slug !== slug) redirect(`/negocio/${stayGuide.slug}/e/${token}`);

  const result = await getPublicPage(slug);
  if (result.kind !== "page") notFound();
  const page = parsePageContent(result.templateKey, result.content);
  if (!page || page.templateKey !== "hospitality") notFound();

  const stage = computeStage(stayGuide.stay, new Date());
  return (
    <>
      <TemplateView
        name={result.name}
        page={page}
        branding={result.branding}
        reportHref={`/reportar?guia=${slug}`}
        guestLanguage={stayGuide.stay.language}
        journeyStage={stage === "after" ? undefined : stage}
        journey={
          <JourneyTop
            stay={stayGuide.stay}
            stage={stage}
            config={journeyConfigOf(page.content.journey)}
            doorCode={doorCodeVisible(stage) ? stayGuide.doorCode : null}
            requests={guestRequestsOf(stayGuide)}
            send={sendStayRequest.bind(null, token)}
          />
        }
      />
      {/* Room for the pinned help button, so it never covers the end of the page. */}
      {stage !== "after" ? <div aria-hidden="true" className="bg-cream h-20" /> : null}
    </>
  );
}

/** The guest's earlier requests, oldest first like the ones sent from the page. */
function guestRequestsOf(guide: StayGuide): GuestRequest[] {
  return guide.requests.map((r, index) => ({
    id: `${r.kind}-${r.createdAt}-${index}`,
    kind: r.kind,
    time: r.time ?? "",
    status: r.status,
  }));
}

/** The example stay, with a bar to switch stage and occasion while reviewing the design. */
async function DemoJourney({
  slug,
  query,
}: {
  slug: string;
  query: Awaited<PageProps<"/negocio/[slug]/e/[token]">["searchParams"]>;
}) {
  if (!isDemoAllowed(slug, PRODUCTION)) notFound();

  const guide = await loadGuide(slug);
  if (!guide || guide.page.templateKey !== "hospitality") notFound();

  const stage = parseDemoStage(query.etapa);
  const occasion = parseDemoOccasion(query.ocasion);
  const stay = buildDemoStay(stage, occasion, new Date());
  // The host's saved settings win; the example ones fill in until the host sets any.
  const settings = guide.page.content.journey;
  const config = hasJourneySettings(settings) ? journeyConfigOf(settings) : DEMO_CONFIG;

  return (
    <>
      <DemoBar slug={slug} stage={stage} occasion={occasion} sample={guide.sample} />
      <TemplateView
        name={guide.name}
        page={guide.page}
        branding={guide.branding}
        reportHref={`/reportar?guia=${slug}`}
        journeyStage={stage === "after" ? undefined : stage}
        journey={
          <JourneyTop
            stay={stay}
            stage={stage}
            config={config}
            doorCode={doorCodeVisible(stage) ? DEMO_DOOR_CODE : null}
          />
        }
      />
      {/* Room for the pinned help button, so it never covers the end of the page. */}
      {stage !== "after" ? <div aria-hidden="true" className="bg-cream h-20" /> : null}
    </>
  );
}

const STAGE_LABELS: Record<StageOrAfter, string> = {
  before: "Antes de llegar",
  arrival: "Llegada",
  during: "Durante",
  departure: "Salida",
  after: "Después",
};

const OCCASION_LABELS: Record<Occasion, string> = {
  birthday: "Cumpleaños",
  couple: "Pareja",
  family: "Familia",
  anniversary: "Aniversario",
  honeymoon: "Luna de miel",
  friends: "Amigos",
  work: "Trabajo",
  other: "Otra",
};

/** Reviewer bar: switches the example stage and occasion. Goes away with real stays. */
function DemoBar({
  slug,
  stage,
  occasion,
  sample,
}: {
  slug: string;
  stage: StageOrAfter;
  occasion: Occasion;
  sample: boolean;
}) {
  const href = (s: StageOrAfter, o: Occasion) =>
    `/negocio/${slug}/e/${DEMO_TOKEN}?etapa=${s}&ocasion=${o}`;
  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${active ? "bg-white text-black" : "bg-white/15 text-white"}`;
  return (
    <div className="sticky top-0 z-50 bg-black/90 px-3 py-2 text-white">
      <div className="mx-auto max-w-xl space-y-1.5">
        <p className="text-[11px] opacity-70">
          Vista de ejemplo para revisar el diseño
          {sample ? " · sin conexión a la base de datos, guía de muestra" : ""}
        </p>
        <nav aria-label="Etapa de ejemplo" className="flex gap-1.5 overflow-x-auto">
          {DEMO_STAGES.map((s) => (
            <Link
              key={s}
              href={href(s, occasion)}
              className={chip(s === stage)}
              aria-current={s === stage ? "page" : undefined}
              replace
              scroll={false}
            >
              {STAGE_LABELS[s]}
            </Link>
          ))}
        </nav>
        <nav aria-label="Ocasión de ejemplo" className="flex gap-1.5 overflow-x-auto">
          {OCCASIONS.map((o) => (
            <Link
              key={o}
              href={href(stage, o)}
              className={chip(o === occasion)}
              aria-current={o === occasion ? "page" : undefined}
              replace
              scroll={false}
            >
              {OCCASION_LABELS[o]}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
