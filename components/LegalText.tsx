import Link from "@/components/site-link";
import { LegalIndex } from "@/components/legal-index";
import { Arrow } from "@/components/ui";
import type { LegalPageContent, LegalSlug } from "@/content/legal";
import { getPage } from "@/lib/public-content";
import { pageMeta } from "@/lib/seo";
import "@/app/secondary.css";

const linkPattern = /(https:\/\/[^\s<>]+|[\w.+-]+@[\w.-]+\.[a-z]{2,})/giu;

function legalParagraph(text: string) {
  const phone = /^(Telefon:\s*)(\+[\d ()-]+)$/u.exec(text);
  if (phone) {
    const number = phone[2].replace("(0)", "").replace(/[^\d+]/g, "");
    return <>{phone[1]}<a href={"tel:" + number}>{phone[2]}</a></>;
  }
  return text.split(linkPattern).map((part, index) => {
    if (index % 2 === 0) return part;
    const href = /^https:/i.test(part) ? part : "mailto:" + part;
    return <a key={index} href={href}>{part}</a>;
  });
}

export async function legalMeta(slug: LegalSlug) {
  const entry = await getPage<
    LegalPageContent & { seoTitle: string; seoDescription: string }
  >(slug);
  return pageMeta("/" + slug, entry.seoTitle, entry.seoDescription);
}
export async function LegalText({ slug }: { slug: LegalSlug }) {
  const legal = await getPage<LegalPageContent>(slug);
  return (
    <article className="sub-legal">
      <header className="sub-legal-cover">
        <div className="wrap">
          {legal.status && (
            <p className="sub-label">
              <i aria-hidden="true" />
              {legal.status}
            </p>
          )}
          <h1 data-cine-reveal>{legal.title}</h1>
          {legal.lead && <p className="sub-lead">{legal.lead}</p>}
        </div>
      </header>
      <div className="sub-legal-text">
        <div className="wrap sub-section sub-legal-content">
          <aside className="sub-legal-index">
            <p className="sub-label">Inhalt</p>
            <LegalIndex sections={legal.groups.map(([title]) => title)} />
          </aside>
          <div className="sub-legal-chapters">
            {legal.groups.map(([title, ...paragraphs], i) => (
              <section id={`abschnitt-${i + 1}`} key={title}>
                <i className="sub-rule" data-cine-line aria-hidden="true" />
                <h2 data-cine-reveal>{title}</h2>
                {paragraphs.map((p) => (
                  <p key={p}>{legalParagraph(p)}</p>
                ))}
              </section>
            ))}
            <Link
              className="sub-text-link"
              href={slug === "impressum" ? "/datenschutz/" : "/impressum/"}
            >
              {slug === "impressum" ? "Datenschutzhinweise" : "Zum Impressum"}{" "}
              <Arrow diagonal />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
