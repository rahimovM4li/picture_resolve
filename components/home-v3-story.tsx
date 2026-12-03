import { Fragment, type CSSProperties } from "react";
import { CineTitle } from "./cine-title";
import { CtaLabel } from "./cta-label";
import { WalkSequence } from "./film-walkthrough";
import type { homePage } from "@/content/editorial";
import type { HomeV3 } from "@/content/home-v3";
import { InquiryLink } from "./ui";
import { RingComparison } from "./home-v3-ring";
import { MobileReadingDetails } from "./mobile-reading-details";

function Heading({ title, accent }: { title: string; accent: string }) {
  return (
    <CineTitle as="h2" className="v3-heading" lead={title} accent={accent} />
  );
}

const goldCurve = "M12 153 C40 149 69 136 95 136 S145 145 172 145 C199 145 224 99 251 98 S310 108 335 108 C361 108 393 76 422 74 S490 73 518 71 C554 68 591 42 625 31";
const redCurve = "M12 75 C40 78 68 85 95 85 S146 72 172 72 C198 72 225 96 251 97 S310 89 335 89 C362 89 394 118 422 119 S490 115 518 115 C551 115 592 132 625 143";

function PerceptionChart({ data }: { data: HomeV3["comparison"] }) {
  return (
    <figure className="v3-chart">
      <figcaption>{data.chartTitle}</figcaption>
      <svg viewBox="0 0 650 218" role="img" aria-labelledby="chart-description">
        <title id="chart-description">
          {[data.disclaimer, data.lineA, data.lineB].join(" ")}
        </title>
        <defs>
          <path id="perception-gold-line" d={goldCurve} />
          <linearGradient id="perception-metal" x2="100%" y2="0%">
            <stop offset="0" stopColor="#e9a23c" />
            <stop offset="0.54" stopColor="var(--secondary-accent)" />
            <stop offset="1" stopColor="#fff5c3" />
          </linearGradient>
          <linearGradient id="perception-fill" x2="0%" y2="100%">
            <stop offset="0" stopColor="#eaa634" stopOpacity=".30" />
            <stop offset="1" stopColor="#eaa634" stopOpacity="0" />
          </linearGradient>
          <filter id="perception-glow" x="-10%" y="-45%" width="120%" height="190%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="5.5" />
          </filter>
          <radialGradient id="perception-end-light">
            <stop offset="0" stopColor="#ffdc82" stopOpacity=".9" />
            <stop offset="1" stopColor="#f4a63c" stopOpacity="0" />
          </radialGradient>
          <clipPath id="perception-reveal">
            <rect className="v3-chart-reveal" width="650" height="218" />
          </clipPath>
          <linearGradient id="perception-reflection" x2="100%" y2="0%">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset=".55" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="perception-sweep" maskUnits="userSpaceOnUse" x="0" y="0" width="650" height="218">
            <rect className="v3-chart-sweep" x="-90" width="144" height="218" fill="url(#perception-reflection)" />
          </mask>
        </defs>
        <path className="v3-grid-columns" d="M95 24V196 M172 24V196 M251 24V196 M335 24V196 M422 24V196 M518 24V196 M625 24V196" />
        <path className="v3-grid" d="M8 24V196H631 M8 110H631 M8 54H631 M8 156H631" />
        <g className="v3-curves" clipPath="url(#perception-reveal)" strokeLinecap="round" fill="none">
          <path d={goldCurve + " L625 196 H12 Z"} fill="url(#perception-fill)" />
          <path d={redCurve} stroke="var(--chart-red)" strokeWidth="3.1" strokeDasharray="7 7" />
          <use className="v3-chart-halo" href="#perception-gold-line" stroke="#f1a62f" strokeWidth="12" filter="url(#perception-glow)" />
          <use href="#perception-gold-line" stroke="url(#perception-metal)" strokeWidth="4.6" />
          <use href="#perception-gold-line" stroke="#fff5cb" strokeWidth="1.1" opacity=".72" />
          <g className="v3-chart-reflection" mask="url(#perception-sweep)">
            <use href="#perception-gold-line" stroke="#ffdb83" strokeWidth="16" filter="url(#perception-glow)" />
            <use href="#perception-gold-line" stroke="#fff9e0" strokeWidth="5.4" />
          </g>
          <circle cx="625" cy="31" r="20" fill="url(#perception-end-light)" />
          <circle cx="625" cy="31" r="4.3" fill="#fff3ba" />
        </g>
      </svg>
      <ul className="v3-legend" role="list">
        <li>{data.lineA}</li>
        <li>{data.lineB}</li>
      </ul>
      <small>{data.disclaimer}</small>
    </figure>
  );
}

export function Competition({ data }: { data: HomeV3["competition"] }) {
  const words = data.slogan.trim().split(/\s+/);
  return (
    <section
      id="wettbewerb"
      data-v3-theme="light"
      className="v3-chapter v3-competition"
    >
      <div className="wrap">
        <Heading {...data} />
        <div className="v3-opening">
          <h3>{data.lead}</h3>
          <MobileReadingDetails label="Warum Sichtbarkeit zählt">
            {data.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </MobileReadingDetails>
        </div>
        <blockquote className="v3-slogan home-manifesto">
          {words.map((word, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span
                style={
                  {
                    "--word-start":
                      (80 * i) / Math.max(1, words.length - 1) + "%",
                  } as CSSProperties
                }
              >
                {word}
              </span>
            </Fragment>
          ))}
        </blockquote>
        <div className="v3-opening">
          <p>{data.closing}</p>
          <h3>{data.question}</h3>
        </div>
        <div className="v3-pair">
          {data.audiences.map((item, i) => (
            <article key={i}>
              <span className="v3-label">{item.label}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Comparison({ data }: { data: HomeV3["comparison"] }) {
  return (
    <section
      id="vergleich"
      data-v3-theme="light"
      className="v3-chapter v3-comparison"
    >
      <div className="wrap">
        <Heading {...data} />
        <p className="v3-intro">{data.intro}</p>
        <div className="v3-pair">
          {data.companies.map((co, i) => (
            <article key={i}>
              <span className="v3-label">{co.label}</span>
              <h3>{co.title}</h3>
              <p>{co.text}</p>
            </article>
          ))}
        </div>
        <div className="v3-chart-story">
          <div>
            <h3>{data.chartHeading}</h3>
            <p>{data.explanation}</p>
          </div>
          <PerceptionChart data={data} />
        </div>
        <p className="v3-pull">{data.closing}</p>
        <div className="v3-ring-head">
          <CineTitle
            as="h3"
            className="v3-heading"
            lead={data.ringTitle}
            accent={data.ringAccent}
          />
          <div>
            <h4>{data.ringLead}</h4>
            <p>{data.ringIntro}</p>
          </div>
        </div>
        <RingComparison
          images={data.ringImages}
          statement={data.ringStatement}
        />
        <p className="v3-ring-close">{data.ringClosing}</p>
      </div>
    </section>
  );
}

export function Difference({
  data,
  study,
}: {
  data: HomeV3["difference"];
  study?: typeof homePage.walkthrough;
}) {
  return (
    <section
      id="unterschied"
      data-v3-theme="dark"
      className="v3-chapter v3-difference"
    >
      <div className="wrap">
        <Heading {...data} />
        <div className="v3-opening">
          <h3>{data.lead}</h3>
          <p>{data.intro}</p>
        </div>
        <blockquote>{data.statement}</blockquote>
        <h3>{data.subheading}</h3>
        <p>{data.questionLead}</p>
        {study && study.scenes.length === data.questions.length ? (
          <div className="v3-film-questions">
            <WalkSequence filmWalkthrough={study} questions={data.questions} />
            <a className="home-link" href={study.href} data-cta>
              <CtaLabel>{study.title}</CtaLabel> ↗
            </a>
          </div>
        ) : (
          <ol className="v3-questions">
            {data.questions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        )}
        <div className="v3-ending">
          <p>{data.closing}</p>
          <InquiryLink href={data.cta.href.replace(/^\/#/, "#")}>
            {data.cta.label}
          </InquiryLink>
        </div>
      </div>
    </section>
  );
}

export function Investment({ data }: { data: HomeV3["investment"] }) {
  const [intro = "", ...paragraphs] = data.paragraphs;
  // The list and the remaining copy may share a paragraph in saved drafts.
  const listText = intro.match(/^(?:[^.!?]{2,43}[.!?](?:\s+|$)){3,}/u)?.[0] ?? "";
  const uses = listText.match(/[^.!?]+[.!?]/gu) ?? [];
  const description = [intro.slice(listText.length), ...paragraphs].filter((p) => p.trim());
  const stats = data.statistics.filter((s) => s.approved).slice(0, 2);
  const contextStart = data.methodology.indexOf(" (");
  const sourceTitle =
    contextStart < 0
      ? data.methodology
      : data.methodology.slice(0, contextStart);
  const sourceContext =
    contextStart < 0 ? "" : data.methodology.slice(contextStart);
  return (
    <section
      id="investition"
      data-v3-theme="light"
      className="v3-chapter v3-investment"
    >
      <div className="wrap">
        <Heading {...data} />
        <div className="v3-opening">
          <h3>{data.lead}</h3>
          <div className="v3-investment-copy">
            {uses.length > 0 && (
              <ul className="v3-uses" role="list">
                {uses.map((use, index) => (
                  <li
                    key={index}
                    style={{ "--chip-delay": `${Math.min(index, 7) * 70}ms` } as CSSProperties}
                  >
                    {use.trim().replace(/\.$/u, "")}
                  </li>
                ))}
              </ul>
            )}
            {description.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
        </div>
        {stats.length > 0 && (
          <div className="v3-data">
            <h3>{data.statTitle}</h3>
            <div className="v3-stat-grid">
              {stats.map((stat, index) => {
                const entered = stat.value.trim();
                const percent = /^\d{1,3}(?:[.,]\d{1,2})?\s*%$/u.test(entered)
                  ? Number.parseFloat(entered.replace(",", "."))
                  : NaN;
                const hasMeter = percent >= 0 && percent <= 100;
                return (
                  <div className="v3-stat" key={index}>
                    <strong data-stat-percent={hasMeter ? percent : undefined}>{stat.value}</strong>
                    <p>{stat.text}</p>
                    {hasMeter && (
                      <div className="v3-stat-meter" aria-hidden="true">
                        <span style={{ inlineSize: percent + "%" }} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <MobileReadingDetails label="Quelle und Methodik">
              <p className="v3-source">
              <a href={data.sourceUrl}>{sourceTitle}</a>
              {sourceContext}
              </p>
            </MobileReadingDetails>
          </div>
        )}
        <div className="v3-ending">
          <h3>{data.closingLead}</h3>
          <p className="v3-pull">{data.closing}</p>
        </div>
      </div>
    </section>
  );
}
