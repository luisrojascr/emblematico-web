"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { usePanelI18n } from "@/components/panel/PanelLanguageProvider";
import { monthGrid, pickDay, shiftMonth, type DateRange } from "@/lib/stays/calendar";
import { nightsBetween } from "@/lib/stays/stage";
import { addDays } from "@/lib/stays/time";

/** A known Sunday, to name the weekdays in the panel language. */
const A_SUNDAY = "2026-11-29";
/** Weeks start on Sunday, as on calendars in Costa Rica and the US. */
const WEEK_START = 0;

function utc(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

const KEY_STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

/**
 * One-month calendar where the host taps the check-in day and then the check-out day.
 * Arrow keys move between days; the selected nights are shown as a band.
 */
export function DateRangePicker({
  value,
  onChange,
  today,
  min,
  describedBy,
}: {
  value: DateRange;
  onChange: (range: DateRange) => void;
  /** "YYYY-MM-DD" on the property's calendar. */
  today: string;
  /** Earliest day that can be picked. */
  min: string;
  describedBy?: string;
}) {
  const { t, locale } = usePanelI18n();
  const [month, setMonth] = useState((value.start || today).slice(0, 7));
  const [focus, setFocus] = useState(value.start || today);
  const [hover, setHover] = useState("");
  const moveFocus = useRef(false);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLButtonElement>(`[data-date="${focus}"]`)?.focus();
  }, [focus, month]);

  const days = monthGrid(month, WEEK_START);
  // The focusable day must be in the visible month.
  const tabDay = focus.startsWith(month) ? focus : `${month}-01`;
  const end = value.end || (value.start && hover > value.start ? hover : "");
  const nights = value.start && value.end ? nightsBetween(value.start, value.end) : 0;

  const dayLabel = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const shortLabel = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(utc(`${month}-01`));
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" });

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = addDays(tabDay, step);
    if (next < min) return;
    moveFocus.current = true;
    setFocus(next);
    setMonth(next.slice(0, 7));
  }

  const box = (label: string, date: string, active: boolean) => (
    <div
      className={`min-w-0 flex-1 rounded-2xl border px-3 py-2 ${
        active ? "border-teal-deep bg-white" : "border-cream-dark bg-white/60"
      }`}
    >
      <p className="text-ink-soft text-xs font-semibold">{label}</p>
      <p className="truncate font-semibold" suppressHydrationWarning>
        {date ? shortLabel.format(utc(date)) : <span className="text-ink-soft font-normal">—</span>}
      </p>
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-stretch gap-2">
        {box(t("Llegada"), value.start, !value.start || Boolean(value.end))}
        {box(t("Salida"), value.end, Boolean(value.start) && !value.end)}
      </div>
      <p aria-live="polite" className="text-ink-soft text-sm">
        {!value.start
          ? t("Toca el día de llegada.")
          : !value.end
            ? t("Ahora toca el día de salida.")
            : t(nights === 1 ? "1 noche" : "{count} noches", { count: nights })}
      </p>

      <div className="border-cream-dark rounded-2xl border bg-white p-3">
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMonth(shiftMonth(month, -1))}
            disabled={shiftMonth(month, -1) < min.slice(0, 7)}
            aria-label={t("Mes anterior")}
            className="hover:bg-cream flex size-9 items-center justify-center rounded-full disabled:opacity-30"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <p className="font-semibold first-letter:uppercase" aria-live="polite" suppressHydrationWarning>
            {monthLabel}
          </p>
          <button
            type="button"
            onClick={() => setMonth(shiftMonth(month, 1))}
            aria-label={t("Mes siguiente")}
            className="hover:bg-cream flex size-9 items-center justify-center rounded-full"
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <div className="text-ink-soft grid grid-cols-7 text-center text-xs font-semibold" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className="py-1" suppressHydrationWarning>
              {weekday.format(utc(addDays(A_SUNDAY, WEEK_START + i)))}
            </span>
          ))}
        </div>
        <div
          ref={grid}
          role="group"
          aria-label={t("Fechas de la estancia")}
          aria-describedby={describedBy}
          onKeyDown={onKeyDown}
          onMouseLeave={() => setHover("")}
          className="grid grid-cols-7 gap-y-1"
        >
          {days.map(({ date, inMonth }) => {
            // Days of the next and previous months are left blank: they looked tappable
            // but disabled. Arrow keys still move into them by changing the month.
            if (!inMonth) return <div key={date} aria-hidden="true" />;
            const isStart = date === value.start;
            const isEnd = date === end && Boolean(end);
            const inside = Boolean(value.start && end) && date > value.start && date < end;
            const disabled = date < min;
            const band =
              isStart && end
                ? "rounded-l-full bg-teal/15"
                : isEnd
                  ? "rounded-r-full bg-teal/15"
                  : inside
                    ? "bg-teal/15"
                    : "";
            return (
              <div key={date} className={band}>
                <button
                  type="button"
                  data-date={date}
                  tabIndex={date === tabDay ? 0 : -1}
                  disabled={disabled}
                  aria-pressed={isStart || (isEnd && Boolean(value.end))}
                  aria-label={dayLabel.format(utc(date))}
                  onClick={() => {
                    setFocus(date);
                    onChange(pickDay(value, date));
                  }}
                  onMouseEnter={() => setHover(date)}
                  className={`focus-visible:ring-aqua/70 mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-30 ${
                    isStart || isEnd
                      ? "bg-teal-deep font-bold text-white"
                      : "hover:bg-cream text-ink"
                  } ${date === today && !isStart && !isEnd ? "underline decoration-2 underline-offset-4" : ""}`}
                >
                  {Number(date.slice(8))}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
