import type { ReactNode } from "react";

import { formatUsd } from "@/lib/plans";
import { heroCopy, type HeroCopy } from "@/lib/stays/occasions";
import { requestTimeOptions } from "@/lib/stays/requests";
import { localMoment, nightsBetween } from "@/lib/stays/stage";
import {
  STAGES,
  type JourneyConfig,
  type RequestPolicy,
  type Stage,
  type StageOrAfter,
  type Stay,
} from "@/lib/stays/types";

import { CopyButton } from "../../CopyButton";
import { GUIDE_LANGUAGES, type GuideLanguage } from "../../i18n";

import { Checklist } from "./Checklist";
import { Feedback } from "./Feedback";
import {
  HelpBar,
  JourneyRequestsProvider,
  QuickHelp,
  RequestButton,
  RequestList,
  SheetButton,
  type GuestRequest,
  type SendRequest,
} from "./JourneyRequests";
import { accentStyle, cardClass, chipClass, outlineBtn, primaryBtn } from "./styles";
import {
  JT,
  L3,
  REQUEST_TITLE,
  formatClock,
  formatDay,
  jt,
  type JourneyTextKey,
} from "./text";

const STEP_KEY: Record<Stage, JourneyTextKey> = {
  before: "stepBefore",
  arrival: "stepArrival",
  during: "stepDuring",
  departure: "stepDeparture",
};

/**
 * Personalized top of the guide for a guest with a stay: stage progress, a greeting by
 * occasion, what the guest needs next, and the request flow. Rendered on the server;
 * only the interactive pieces (requests, checklist, rating) ship as client components.
 */
export function JourneyTop({
  stay,
  stage,
  config,
  doorCode,
  requests,
  send,
}: {
  stay: Stay;
  stage: StageOrAfter;
  config: JourneyConfig;
  /** Only passed once the stage allows it (see doorCodeVisible). */
  doorCode: string | null;
  /** What the guest already asked for. */
  requests?: GuestRequest[];
  /** Sends a request to the host. Left out for the example stay. */
  send?: SendRequest;
}) {
  const tz = stay.timezone;
  const hero = Object.fromEntries(
    GUIDE_LANGUAGES.map((lang) => [
      lang,
      heroCopy(stage, stay.occasion, stay.guestName, lang),
    ]),
  ) as Record<GuideLanguage, HeroCopy>;
  const nights = nightsBetween(
    localMoment(new Date(stay.checkInAt), tz).date,
    localMoment(new Date(stay.checkOutAt), tz).date,
  );

  // Without a saved location there is nothing to open, so the card is left out.
  const wayCard = config.wazeUrl || config.mapsUrl ? (
    <section className={cardClass}>
      <h2 className="mb-3 text-xl">
        <JT k="getThere" />
      </h2>
      <div className="flex flex-wrap gap-2">
        {config.wazeUrl ? (
          <a
            href={config.wazeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={primaryBtn}
            style={accentStyle}
          >
            <JT k="openWaze" />
          </a>
        ) : null}
        {config.mapsUrl ? (
          <a href={config.mapsUrl} target="_blank" rel="noopener noreferrer" className={outlineBtn}>
            <JT k="openMaps" />
          </a>
        ) : null}
      </div>
    </section>
  ) : null;

  const doorCard = doorCode ? (
    <section className={cardClass}>
      <h2 className="mb-2 text-xl">
        <JT k="doorCode" />
      </h2>
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-3xl font-semibold tracking-widest select-all">
          {doorCode}
        </span>
        <CopyButton value={doorCode} />
      </div>
      <p className="text-ink-soft mt-1 text-sm">
        <L3 render={(lang) => jt("doorUntil", lang, { date: formatDay(stay.checkOutAt, lang, tz) })} />
      </p>
      <div className="mt-3">
        <SheetButton kind="broken">
          <JT k="doorStuck" />
        </SheetButton>
      </div>
    </section>
  ) : (
    <section className="border-ink/20 bg-cream-dark/60 rounded-2xl border border-dashed p-5">
      <h2 className="mb-2 text-xl">
        <JT k="doorCode" />
      </h2>
      <p className="text-ink-soft text-sm">
        <L3
          render={(lang) =>
            jt("doorLocked", lang, {
              date: formatDay(stay.checkInAt, lang, tz),
              time: formatClock(stay.checkInAt, lang, tz),
            })
          }
        />
      </p>
    </section>
  );

  // After the arrival day the code stays at hand for the rest of the stay: guests go out
  // and come back. Without a code there is nothing to show (the locked card is for arrival).
  const codeCard = doorCode ? doorCard : null;

  return (
    <JourneyRequestsProvider
      language={stay.language}
      policies={{ early: config.earlyCheckIn, late: config.lateCheckOut }}
      timeOptions={{
        early: requestTimeOptions("early", stay),
        late: requestTimeOptions("late", stay),
      }}
      initialRequests={requests}
      send={send}
    >
      <StageSteps stage={stage} label={jt("stepsLabel", stay.language)} />

      <section className="rounded-3xl p-6 shadow-sm" style={accentStyle}>
        <p className="mb-3 inline-block rounded-full bg-black/10 px-3 py-1 text-xs font-semibold">
          <L3 render={(lang) => hero[lang].tag} />
        </p>
        <h2 className="text-2xl leading-tight [text-wrap:balance]">
          <L3 render={(lang) => hero[lang].title} />
        </h2>
        <p className="mt-2 text-sm opacity-90">
          <L3 render={(lang) => hero[lang].text} />
        </p>
        {stage !== "after" ? (
          <p className="mt-4 text-xs font-semibold opacity-90">
            <L3
              render={(lang) =>
                jt("nights", lang, {
                  from: formatDay(stay.checkInAt, lang, tz),
                  to: formatDay(stay.checkOutAt, lang, tz),
                  n: nights,
                })
              }
            />
          </p>
        ) : null}
      </section>

      {stage === "before" ? (
        <>
          {wayCard}
          {doorCard}
          <PolicyCard
            kind="early"
            policy={config.earlyCheckIn}
            heading={<JT k="arrivalTitle" />}
            hint={
              <>
                <L3 render={(lang) => jt("checkInAt", lang, { time: formatClock(stay.checkInAt, lang, tz) })} />{" "}
                <JT k="earlyHint" />
              </>
            }
          />
        </>
      ) : null}

      {stage === "arrival" ? (
        <>
          {doorCard}
          {wayCard}
        </>
      ) : null}

      {stage === "during" ? (
        <>
          <QuickHelp />
          {codeCard}
        </>
      ) : null}

      {stage === "departure" ? (
        <>
          <Checklist />
          <PolicyCard
            kind="late"
            policy={config.lateCheckOut}
            heading={<JT k="moreTime" />}
            hint={
              <>
                <L3 render={(lang) => jt("checkOutAt", lang, { time: formatClock(stay.checkOutAt, lang, tz) })} />{" "}
                <JT k="lateHint" />
              </>
            }
          />
          {codeCard}
        </>
      ) : null}

      <RequestList />

      {stage === "departure" || stage === "after" ? (
        <Feedback reviewGoogleUrl={config.reviewGoogleUrl} reviewAirbnbUrl={config.reviewAirbnbUrl} />
      ) : null}

      {stage !== "after" ? <HelpBar /> : null}
    </JourneyRequestsProvider>
  );
}

/** Four-step progress bar; steps already lived are dimmed, the current one is bold. */
function StageSteps({ stage, label }: { stage: StageOrAfter; label: string }) {
  const current = stage === "after" ? STAGES.length : STAGES.indexOf(stage);
  return (
    <nav aria-label={label} className="px-1">
      <ol className="flex gap-1.5">
        {STAGES.map((step, index) => {
          const state = index < current ? "done" : index === current ? "now" : "todo";
          return (
            <li key={step} className="min-w-0 flex-1" aria-current={state === "now" ? "step" : undefined}>
              <span
                className={`block h-1.5 rounded-full ${state === "todo" ? "bg-black/10" : ""}`}
                style={
                  state === "todo"
                    ? undefined
                    : { backgroundColor: "var(--accent)", opacity: state === "done" ? 0.55 : 1 }
                }
              />
              <span
                className={`mt-1.5 block truncate text-xs ${state === "now" ? "font-semibold" : "text-ink-soft"}`}
              >
                <JT k={STEP_KEY[step]} />
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Early check-in or late check-out offer, free or paid, as the host set it. */
function PolicyCard({
  kind,
  policy,
  heading,
  hint,
}: {
  kind: "early" | "late";
  policy: RequestPolicy;
  heading: ReactNode;
  hint: ReactNode;
}) {
  if (policy.mode === "off") return null;
  return (
    <section className={cardClass}>
      <h2 className="mb-3 text-xl">{heading}</h2>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium">
            <JT k={REQUEST_TITLE[kind]} />
          </p>
          <p className="text-ink-soft text-sm">{hint}</p>
        </div>
        {policy.mode === "paid" ? (
          <span className="shrink-0 font-semibold">{formatUsd(policy.price)}</span>
        ) : (
          <span className={chipClass}>
            <JT k="free" />
          </span>
        )}
      </div>
      <div className="mt-3">
        <RequestButton kind={kind} />
      </div>
    </section>
  );
}
