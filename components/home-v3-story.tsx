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
          <figure className="v3-chart">
            <figcaption>{data.chartTitle}</figcaption>
            <svg
              viewBox="0 0 640 215"
              role="img"
              aria-labelledby="chart-description"
            >
              <title id="chart-description">
                {[data.disclaimer, data.lineA, data.lineB].join(" ")}
              </title>
              <path
                className="v3-grid"
                d="M8 24V196H631 M8 110H631 M8 54H631 M8 156H631"
              />
              <g className="v3-curves" fill="none" strokeWidth="4">
                <path
                  d="M12 75 L95 85 L172 72 L251 97 L335 89 L422 119 L518 115 L625 143"
                  stroke="#b04039"
                  strokeDasharray="9 5"
                />
                <path
                  d="M12 153 L95 136 L172 145 L251 98 L335 108 L422 74 L518 71 L625 31"
                  stroke="#386353"
                />
              </g>
            </svg>
            <ul className="v3-legend">
              <li>{data.lineA}</li>
              <li>{data.lineB}</li>
            </ul>
            <small>{data.disclaimer}</small>
          </figure>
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
          <div>
            {data.paragraphs.map((p, i) => {
              // The introductory list is editable. Ordinary prose keeps its paragraph format.
              const uses = i === 0 && p.match(/^(?:[^.!?]{2,43}[.!?]\s+){3,}/u)?.[0];
              return <p key={i}>{uses ? <>
                <span className="v3-uses">{uses.match(/[^.!?]+[.!?]\s*/gu)?.map((use, j) =>
                  <Fragment key={j}><span>{use.trim()}</span>{" "}</Fragment>
                )}</span>{p.slice(uses.length)}
              </> : p}</p>;
            })}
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
