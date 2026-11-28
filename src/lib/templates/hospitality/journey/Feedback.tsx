"use client";

import { useState } from "react";

import { accentStyle, cardClass, outlineBtn, primaryBtn } from "./styles";
import { JT } from "./text";

/** Ratings at or above this invite a public review; below it, a private note to the host. */
const PUBLIC_REVIEW_MIN = 4;

/** Star rating that sends happy guests to public reviews and the rest to the host, in private. */
export function Feedback({
  reviewGoogleUrl,
  reviewAirbnbUrl,
}: {
  reviewGoogleUrl: string;
  reviewAirbnbUrl: string;
}) {
  const [stars, setStars] = useState(0);
  const [sent, setSent] = useState(false);

  return (
    <section className={cardClass}>
      <h2 id="journey-rate-title" className="mb-1 text-xl">
        <JT k="rateTitle" />
      </h2>
      <div role="radiogroup" aria-labelledby="journey-rate-title" className="-ml-1 flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={stars === n}
            onClick={() => {
              setStars(n);
              setSent(false);
            }}
            className={`size-11 text-3xl leading-none focus-visible:outline-2 ${n <= stars ? "" : "text-black/15"}`}
            style={n <= stars ? { color: "var(--accent)" } : undefined}
          >
            <span aria-hidden="true">★</span>
            <span className="sr-only">
              <JT k="rateStars" vars={{ n }} />
            </span>
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {stars === 0 ? (
          <p className="text-ink-soft text-sm">
            <JT k="rateHint" />
          </p>
        ) : stars >= PUBLIC_REVIEW_MIN ? (
          <div>
            <p className="text-sm">
              <JT k="thanksGood" />
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {reviewGoogleUrl ? (
                <a
                  href={reviewGoogleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primaryBtn}
                  style={accentStyle}
                >
                  <JT k="reviewGoogle" />
                </a>
              ) : null}
              {reviewAirbnbUrl ? (
                <a
                  href={reviewAirbnbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={outlineBtn}
                >
                  <JT k="reviewAirbnb" />
                </a>
              ) : null}
            </div>
          </div>
        ) : sent ? (
          <p className="text-sm">
            <JT k="commentSent" />
          </p>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
          >
            <label htmlFor="journey-comment" className="block text-sm">
              <JT k="sorry" />
            </label>
            <textarea
              id="journey-comment"
              name="comment"
              rows={3}
              maxLength={800}
              className="border-ink/20 mt-2 w-full resize-none rounded-xl border bg-white p-3 text-base"
            />
            <button type="submit" className={`${primaryBtn} mt-2`} style={accentStyle}>
              <JT k="sendComment" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
