"use client";

import { useEffect, useRef } from "react";
import { googleReviews, type GoogleReview } from "@/content/google-reviews";
import { Arrow } from "./ui";

const featuredReviews = googleReviews.excerpts.slice(0, 3);
const additionalReviews = googleReviews.excerpts.slice(featuredReviews.length);

function ReviewCard({
  review,
  featured = false,
}: {
  review: GoogleReview;
  featured?: boolean;
}) {
  const { author, text, lang } = review;
  const initials = author
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <figure
      className={featured ? "home-review-card home-review-card-featured" : "home-review-card"}
      data-review-entry=""
    >
      {featured && (
        <span className="home-review-mark" aria-hidden="true">
          “
        </span>
      )}
      <p lang={lang}>{text}</p>
      <figcaption>
        <span className="home-review-avatar" aria-hidden="true">
          {initials}
        </span>
        {author}
      </figcaption>
    </figure>
  );
}

export function GoogleReviews() {
  const section = useRef<HTMLElement>(null);
  const disclosure = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const root = section.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const details = disclosure.current;
    const entries = root.querySelectorAll<HTMLElement>(
      ".home-reviews-layout, .home-review-list [data-review-entry]",
    );
    const additional = details?.querySelectorAll<HTMLElement>("[data-review-entry]");

    const observer = new IntersectionObserver(
      (visibleEntries) => {
        for (const { target, isIntersecting } of visibleEntries) {
          if (!isIntersecting) continue;
          target.setAttribute("data-review-entry", "shown");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );

    entries.forEach((entry) => {
      if (entry.getBoundingClientRect().top < window.innerHeight) return;
      entry.dataset.reviewEntry = "pending";
      observer.observe(entry);
    });

    function prepareAdditional() {
      additional?.forEach((entry) => {
        entry.dataset.reviewEntry = "pending";
        if (details?.open) observer.observe(entry);
        else observer.unobserve(entry);
      });
    }

    prepareAdditional();
    details?.addEventListener("toggle", prepareAdditional);

    return () => {
      observer.disconnect();
      details?.removeEventListener("toggle", prepareAdditional);
      root.querySelectorAll<HTMLElement>("[data-review-entry]").forEach((entry) => {
        entry.dataset.reviewEntry = "";
      });
    };
  }, []);

  return (
    <section
      ref={section}
      className="home-reviews"
      aria-labelledby="home-reviews-title"
    >
      <div className="wrap">
        <div className="home-reviews-layout" data-review-entry="">
          <div>
            <p className="home-kicker">Google-Bewertungen</p>
            <h2 id="home-reviews-title">
              Was Kunden <em>sagen.</em>
            </h2>
          </div>
          <div className="home-review-profile">
            <p className="home-review-rating">
              <strong>{googleReviews.rating}</strong>
              <span className="home-review-stars" aria-hidden="true">
                ★★★★★
              </span>
              <span className="home-review-scale">von 5 Sternen</span>
            </p>
            <a className="home-link" href={googleReviews.profile}>
              Alle Rezensionen auf Google <Arrow diagonal />
            </a>
          </div>
        </div>
        <div className="home-review-list">
          {featuredReviews.map((review, index) => (
            <ReviewCard key={review.author} review={review} featured={index === 0} />
          ))}
        </div>
        <details className="home-review-more" ref={disclosure}>
          <summary className="home-review-toggle">
            <span className="home-review-open-label">
              Alle {googleReviews.excerpts.length} Bewertungen anzeigen
            </span>
            <span className="home-review-close-label">Weniger Bewertungen anzeigen</span>
            <span className="home-review-toggle-icon" aria-hidden="true" />
          </summary>
          <div className="home-review-more-grid">
            {additionalReviews.map((review) => (
              <ReviewCard key={review.author} review={review} />
            ))}
          </div>
        </details>
        <p className="home-review-note">
          Auszüge aus Google-Rezensionen, teils sinngemäß übersetzt.
        </p>
      </div>
    </section>
  );
}
