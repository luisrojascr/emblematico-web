"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { formatUsd } from "@/lib/plans";
import { HELP_KINDS, type RequestKind } from "@/lib/stays/requests";
import type { RequestPolicy, RequestStatus } from "@/lib/stays/types";
import type { GuideLanguage } from "@/lib/templates/i18n";

import { accentStyle, cardClass, chipClass, outlineBtn, primaryBtn } from "./styles";
import { JT, REQUEST_TITLE, formatHm, type JourneyTextKey } from "./text";

/** A request as the guest sees it. `time` is empty for help requests. */
export type GuestRequest = { id: string; kind: RequestKind; time: string; status: RequestStatus };

/** Sends one request to the host; the result says why it failed, if it did. */
export type SendRequest = (
  kind: RequestKind,
  time: string,
  note: string,
) => Promise<{ ok: true } | { ok: false; error: "rate" | "failed" }>;
type Sheet = "help" | RequestKind;

type RequestsApi = {
  requests: readonly GuestRequest[];
  isRequested: (kind: RequestKind) => boolean;
  open: (sheet: Sheet) => void;
};

const RequestsContext = createContext<RequestsApi | null>(null);

function useRequests(): RequestsApi {
  const api = useContext(RequestsContext);
  if (!api) throw new Error("Journey request controls must be inside JourneyRequestsProvider");
  return api;
}

const TOAST_MS = 3200;

const STATUS_TONE: Record<RequestStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  approved: "bg-emerald-100 text-emerald-900",
  declined: "bg-black/5 text-ink-soft",
};

/**
 * Holds the guest's requests and renders the request sheet and confirmation toast.
 * The server-rendered journey blocks go in `children`; the buttons below talk to it.
 * Without `send` (the example stay) requests only live in memory.
 */
export function JourneyRequestsProvider({
  children,
  policies,
  timeOptions,
  language,
  initialRequests = [],
  send,
}: {
  children: ReactNode;
  /** Early check-in and late check-out terms; other requests are always free. */
  policies: Partial<Record<RequestKind, RequestPolicy>>;
  /** Local "HH:MM" choices per request kind (see requestTimeOptions). */
  timeOptions: Partial<Record<RequestKind, string[]>>;
  /** Language of the stay, for the few texts that cannot switch with CSS (select options). */
  language: GuideLanguage;
  /** What the guest already asked for, from earlier visits. */
  initialRequests?: GuestRequest[];
  send?: SendRequest;
}) {
  const [requests, setRequests] = useState<GuestRequest[]>(initialRequests);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [toast, setToast] = useState<JourneyTextKey | null>(null);
  const toastOn = toast !== null;
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Element that opened the sheet, focused again when it closes. */
  const opener = useRef<HTMLElement | null>(null);

  const open = useCallback((next: Sheet) => {
    if (!opener.current && document.activeElement instanceof HTMLElement) {
      opener.current = document.activeElement;
    }
    // A confirmation left over from the last request must not sit on top of the new sheet.
    setToast(null);
    setSheet(next);
  }, []);

  const close = useCallback(() => {
    setSheet(null);
    const target = opener.current;
    opener.current = null;
    // The opener can be gone (a request button turns into "Requested").
    if (target?.isConnected) target.focus();
  }, []);

  useEffect(() => {
    if (!sheet) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [sheet, close]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = useCallback((key: JourneyTextKey) => {
    setToast(key);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  const submit = useCallback(
    (kind: RequestKind, time: string, note: string) => {
      const id = crypto.randomUUID();
      setRequests((current) => [...current, { id, kind, time, status: "pending" }]);
      close();
      showToast("sentToast");
      if (!send) return;
      // Shown at once; taken back if the host never gets it.
      const undo = (key: JourneyTextKey) => {
        setRequests((current) => current.filter((request) => request.id !== id));
        showToast(key);
      };
      send(kind, time, note).then(
        (result) => {
          if (!result.ok) undo(result.error === "rate" ? "sendRate" : "sendFailed");
        },
        () => undo("sendFailed"),
      );
    },
    [close, send, showToast],
  );

  const api = useMemo<RequestsApi>(
    () => ({
      requests,
      // A declined request can be asked again (another time may work).
      isRequested: (kind) =>
        requests.some((request) => request.kind === kind && request.status !== "declined"),
      open,
    }),
    [requests, open],
  );

  return (
    <RequestsContext value={api}>
      {children}
      <div
        role="status"
        className={`pointer-events-none fixed inset-x-4 bottom-20 z-50 mx-auto max-w-xl rounded-2xl bg-black px-4 py-3 text-sm text-white shadow-lg transition-opacity motion-reduce:transition-none ${toastOn ? "opacity-100" : "opacity-0"}`}
      >
        {toast ? <JT k={toast} /> : null}
      </div>
      {sheet ? (
        <RequestSheet
          key={sheet}
          sheet={sheet}
          policy={sheet === "help" ? undefined : policies[sheet]}
          times={sheet === "help" ? [] : (timeOptions[sheet] ?? [])}
          language={language}
          onPick={setSheet}
          onClose={close}
          onSubmit={submit}
        />
      ) : null}
    </RequestsContext>
  );
}

/** Asks for early check-in or late check-out; turns into a "Requested" chip once sent. */
export function RequestButton({ kind }: { kind: RequestKind }) {
  const { isRequested, open } = useRequests();
  if (isRequested(kind)) {
    return (
      <span className={`${chipClass} min-h-11 px-4 text-sm`}>
        <JT k="requested" />
      </span>
    );
  }
  return (
    <button type="button" className={primaryBtn} style={accentStyle} onClick={() => open(kind)}>
      <JT k="ask" />
    </button>
  );
}

/** Opens the request sheet on a given request ("It won't open" on the door code). */
export function SheetButton({ kind, children }: { kind: RequestKind; children: ReactNode }) {
  const { open } = useRequests();
  return (
    <button type="button" className={outlineBtn} onClick={() => open(kind)}>
      {children}
    </button>
  );
}

/** The three most common requests during the stay, one tap each. */
export function QuickHelp() {
  const { open } = useRequests();
  return (
    <section className={cardClass}>
      <h2 className="mb-3 text-xl">
        <JT k="quickTitle" />
      </h2>
      <div className="grid grid-cols-3 gap-2">
        {(["clean", "towels", "broken"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => open(kind)}
            className="border-ink/15 min-h-16 rounded-xl border bg-white p-2 text-center text-xs leading-snug font-semibold transition-colors hover:bg-black/5 focus-visible:outline-2"
          >
            <JT k={REQUEST_TITLE[kind]} />
          </button>
        ))}
      </div>
    </section>
  );
}

/** What the guest has asked for and its state, so nobody has to ask "did it arrive?". */
export function RequestList() {
  const { requests } = useRequests();
  if (requests.length === 0) return null;
  return (
    <section className={cardClass}>
      <h2 className="mb-3 text-xl">
        <JT k="yourRequests" />
      </h2>
      <ul className="divide-y divide-black/5">
        {requests.map((request) => (
          <li
            key={request.id}
            className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
          >
            <div className="min-w-0">
              <p className="font-medium">
                <JT k={REQUEST_TITLE[request.kind]} />
                {request.time ? (
                  <span className="text-ink-soft font-normal"> · {request.time}</span>
                ) : null}
              </p>
              {request.status === "pending" ? (
                <p className="text-ink-soft text-sm">
                  <JT k="pendingHint" />
                </p>
              ) : null}
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_TONE[request.status]}`}
            >
              <JT k={request.status} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Help button pinned to the bottom of the screen during the whole stay. */
export function HelpBar() {
  const { open } = useRequests();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-xl">
        <button
          type="button"
          onClick={() => open("help")}
          className="bg-ink pointer-events-auto flex min-h-12 w-full items-center justify-center rounded-full px-6 text-sm font-semibold text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <JT k="helpButton" />
        </button>
      </div>
    </div>
  );
}

function RequestSheet({
  sheet,
  policy,
  times,
  language,
  onPick,
  onClose,
  onSubmit,
}: {
  sheet: Sheet;
  policy: RequestPolicy | undefined;
  times: string[];
  language: GuideLanguage;
  onPick: (kind: RequestKind) => void;
  onClose: () => void;
  onSubmit: (kind: RequestKind, time: string, note: string) => void;
}) {
  const [time, setTime] = useState(times[0] ?? "");
  const panel = useRef<HTMLDivElement>(null);

  // Focus the first control each time the sheet shows a new step.
  useEffect(() => {
    panel.current
      ?.querySelector<HTMLElement>("button[data-autofocus], select, textarea")
      ?.focus();
  }, [sheet]);

  return (
    <div className="fixed inset-0 z-40 flex items-end bg-black/45" onClick={onClose}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="journey-sheet-title"
        onClick={(event) => event.stopPropagation()}
        className="bg-cream mx-auto max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-black/15" aria-hidden="true" />
        {sheet === "help" ? (
          <>
            <h2 id="journey-sheet-title" className="text-xl">
              <JT k="helpTitle" />
            </h2>
            <p className="text-ink-soft text-sm">
              <JT k="helpSub" />
            </p>
            <div className="mt-4 grid gap-2">
              {HELP_KINDS.map((kind, index) => (
                <button
                  key={kind}
                  type="button"
                  data-autofocus={index === 0 ? "" : undefined}
                  onClick={() => onPick(kind)}
                  className="border-ink/15 flex min-h-12 items-center justify-between rounded-2xl border bg-white px-4 text-left text-sm font-semibold focus-visible:outline-2"
                >
                  <JT k={REQUEST_TITLE[kind]} />
                  <span aria-hidden="true">›</span>
                </button>
              ))}
            </div>
            <button type="button" onClick={onClose} className={`${outlineBtn} mt-4 w-full`}>
              <JT k="cancel" />
            </button>
          </>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const note = new FormData(event.currentTarget).get("note");
              onSubmit(sheet, time, typeof note === "string" ? note.trim() : "");
            }}
          >
            <h2 id="journey-sheet-title" className="text-xl">
              <JT k={REQUEST_TITLE[sheet]} />
            </h2>
            {times.length > 0 ? (
              <div className="mt-4">
                <label htmlFor="journey-time" className="mb-1 block text-xs font-semibold">
                  <JT k="timeLabel" />
                </label>
                <select
                  id="journey-time"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  className="border-ink/20 min-h-11 w-full rounded-xl border bg-white px-3 text-base"
                >
                  {times.map((value) => (
                    <option key={value} value={value}>
                      {formatHm(value, language)}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="mt-4">
              <label htmlFor="journey-note" className="mb-1 block text-xs font-semibold">
                {policy ? <JT k="noteLabel" /> : <JT k="detailsLabel" />}
              </label>
              <textarea
                id="journey-note"
                name="note"
                rows={3}
                maxLength={500}
                className="border-ink/20 w-full resize-none rounded-xl border bg-white p-3 text-base"
              />
            </div>
            {policy?.mode === "paid" ? (
              <div className="mt-4 text-sm">
                <p className="flex items-center justify-between font-semibold">
                  <JT k="total" />
                  <span>{formatUsd(policy.price)}</span>
                </p>
                <p className="text-ink-soft mt-1">
                  <JT k="payAfter" />
                </p>
              </div>
            ) : null}
            <div className="mt-5 flex flex-col gap-2">
              <button type="submit" className={`${primaryBtn} w-full`} style={accentStyle}>
                <JT k="send" />
              </button>
              <button type="button" onClick={onClose} className={`${outlineBtn} w-full`}>
                <JT k="cancel" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
