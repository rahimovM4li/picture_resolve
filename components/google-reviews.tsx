import "@/app/google-reviews.css";

export interface ReviewCardData {
  author: string;
  text: string;
  lang?: string;
  stars: number;
  source?: { label: string; href: string; verified: string };
}

function ReviewCard({
  review,
  displayOnly = false,
}: {
  review: ReviewCardData;
  displayOnly?: boolean;
}) {
  const { author, text, lang, stars, source } = review;
  const initials = author
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <figure className="home-review-card">
      {stars >= 1 && stars <= 5 && Number.isInteger(stars) && (
        <span
          className="home-review-stars"
          role="img"
          aria-label={`${stars} von 5 Sternen`}
        >
          {"★".repeat(stars)}
          {"☆".repeat(5 - stars)}
        </span>
      )}
      <blockquote lang={lang}>{text}</blockquote>
      <figcaption>
        {author && (
          <span className="home-review-avatar" aria-hidden="true">
            {initials}
          </span>
        )}
        <span>
          {author}
          {source && (
            <small className="review-attribution">
              {displayOnly ? (
                source.label
              ) : (
                <a href={source.href}>{source.label}</a>
              )}{" "}
              · Stand <time dateTime={source.verified}>{source.verified}</time>
            </small>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

export function GoogleReviews({
  reviews,
  hasExcerpts,
}: {
  reviews: ReviewCardData[];
  hasExcerpts: boolean;
}) {
  const midpoint = Math.ceil(reviews.length / 2);
  const rows = [reviews.slice(0, midpoint), reviews.slice(midpoint)];
  return (
    <div className="review-gallery">
      <div
        className="review-controls"
        data-animated={rows[0].length >= 5 || undefined}
      >
        <input
          className="review-pause"
          type="checkbox"
          id="pause-review-rows"
        />
        <label className="review-pause-label" htmlFor="pause-review-rows">
          <span className="review-pause-icon" aria-hidden="true" />
          <span className="review-pause-text">Animation pausieren</span>
          <span className="review-resume-text">Animation fortsetzen</span>
        </label>
      </div>
      <div className="review-marquee" aria-hidden="true">
        {rows.map(
          (row, rowIndex) =>
            row.length > 0 && (
              <div className="review-viewport" key={rowIndex}>
                <div
                  className="review-track"
                  data-review-loop={row.length >= 5 || undefined}
                >
                  <div className="review-track-set">
                    {row.map((review, index) => (
                      <ReviewCard key={index} review={review} displayOnly />
                    ))}
                  </div>
                  {row.length >= 5 && (
                    <div className="review-track-set review-track-copy">
                      {row.map((review, index) => (
                        <ReviewCard key={index} review={review} displayOnly />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ),
        )}
      </div>
      <details className="home-review-more">
        <summary className="home-review-toggle">
          <span className="home-review-open-label">
            Alle {reviews.length} Bewertungen anzeigen
          </span>
          <span className="home-review-close-label">
            Weniger Bewertungen anzeigen
          </span>
          <span className="home-review-toggle-icon" aria-hidden="true" />
        </summary>
        <div className="home-review-more-grid">
          {reviews.map((review, index) => (
            <ReviewCard key={index} review={review} />
          ))}
        </div>
      </details>
      {hasExcerpts && (
        <p className="home-review-note">
          Google-Rezensionen, teils gekürzt oder sinngemäß wiedergegeben.
        </p>
      )}
    </div>
  );
}
