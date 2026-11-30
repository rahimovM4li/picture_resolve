import { CineTitle } from "@/components/cine-title";
import { InquiryForm } from "@/components/inquiry-form";
import { InquiryLink } from "@/components/ui";
import type { HomeV3 } from "@/content/home-v3";
import { customerDemo } from "@/lib/demo";
import { getSettings } from "@/lib/public-content";
import "@/app/contact.css";
import "./home-v3-contact.css";

function titleParts(title: string) {
  const end = title.search(/[.!?](?=\s+\S)/);
  if (end < 0) return { lead: title };
  return {
    lead: title.slice(0, end + 1),
    accent: title.slice(end + 1).trimStart(),
  };
}

export function FaqSection({ data }: { data: HomeV3["faq"] }) {
  return (
    <section
      id="faq"
      className="v3-faq"
      data-v3-theme="light"
      aria-label={data.title}
    >
      <div className="wrap v3-faq-layout">
        <div className="home-heading v3-faq-heading">
          <p className="eyebrow">
            <i />
            FAQ
          </p>
          <CineTitle as="h2" {...titleParts(data.title)} />
        </div>
        <div className="v3-faq-list">
          {data.items.map((item, index) => (
            <details key={item.question + index} className="v3-faq-item">
              <summary>
                <span>{item.question}</span>
                <span className="v3-faq-toggle" aria-hidden="true" />
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function ContactSection({ data }: { data: HomeV3["contact"] }) {
  const settings = await getSettings();
  const heading = titleParts(data.title);
  return (
    <section
      id="kontakt"
      className="contact-band v3-contact"
      data-v3-theme="dark"
      aria-label={data.title}
    >
      <div className="wrap contact-inside">
        <div
          data-contact-emphasis={
            /\bGeschäftssinn[.!?]?$/i.test(heading.lead) || undefined
          }
        >
          <p className="eyebrow">
            <i />
            Kontakt
          </p>
          <CineTitle as="h2" {...heading} />
        </div>
        <InquiryLink href={data.ctaHref.replace(/^\/#/, "#")}>
          {data.ctaLabel}
        </InquiryLink>
      </div>
      <div className="wrap v3-contact-columns">
        <div className="v3-contact-copy">
          <h3 data-cine-reveal>{data.subtitle}</h3>
          {data.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <div className="inquiry-panel v3-contact-panel">
          <InquiryForm
            demo={customerDemo}
            homepage={data}
            submitLabel={data.ctaLabel}
            privacyText={data.privacyText}
          />
          <noscript>
            <p>
              Für das Formular wird JavaScript benötigt. Schreiben Sie uns per{" "}
              <a href={`mailto:${settings.email}`}>E-Mail</a>.
            </p>
          </noscript>
        </div>
      </div>
    </section>
  );
}
