import { GoogleReviews } from "./google-reviews";
import { googleReviews } from "@/content/google-reviews";
import { Hero } from "./hero";
import { CineTitle } from "./cine-title";
import { CtaLabel } from "./cta-label";
import { HeroVideoToggle } from "./home-hero-video-toggle";
import { HomeProcess } from "./home-process";
import { ProjectLoop, ProjectStills } from "./project-showcase-media";
import { ServiceCardSelector } from "./service-card-selector";
import Link from "./site-link";
import { Arrow, Frame } from "./ui";
import type { proofSections } from "@/content/home-v3-proof";
import type { Project } from "@/content/projects";
import type { ServicePageContent } from "@/content/services";
import "@/app/home-v3-proof.css";
import "@/app/project-showcase.css";

type Sections = typeof proofSections;
type Section<K extends keyof Sections> = { section: Sections[K] };
type Preview = { preview: boolean };
type Cta = { label: string; href: string };

function ProofTitle({ headline, accent }: { headline: string; accent: string }) {
  return <CineTitle as="h2" lead={headline} accent={accent} className="review-heading" />;
}

function TextLink({ cta }: { cta: Cta }) {
  return <Link className="home-link proof-link" href={cta.href.replace(/^\/#/, "#")} data-cta>{cta.label} <Arrow diagonal /></Link>;
}

export function V3Hero({ section, project }: Section<"hero"> & { project?: Project }) {
  const eyebrow = section.eyebrow.replace(
    /^FILMPRODUKTION IN DÜSSELDORF(?= · NRW & DEUTSCHLANDWEIT$)/i,
    "FILMPRODUKTION",
  );
  return (
    <Hero
      home={{ image: section.poster, alt: section.alt, eyebrow, headline: [section.headline, section.accent], intro: section.lead }}
      project={project}
      editorial={{
        // Existing CMS snapshots may still contain the retired introduction.
        paragraphs: section.paragraphs.filter(text => text.trim() && text.trim() !== "Picture Resolve entwickelt professionelle Imagefilme und Recruitingfilme für Unternehmen, die ihre Stärken sichtbar machen, Vertrauen aufbauen und ihre Kunden- und Mitarbeitergewinnung gezielt unterstützen möchten."),
        video: section.video,
        actions: <>
          <Link href={section.primary.href.replace(/^\/#/, "#")} className="button solid" data-cta="inquiry">
            <CtaLabel>{section.primary.label}</CtaLabel> <Arrow diagonal />
          </Link>
          {section.video && <HeroVideoToggle />}
        </>,
      }}
    />
  );
}

// Individual crops from the original studio montage, used in its local design preview.
const montageLogos = [
  ["Deutscher Sparkassenverlag", "deutscher-sparkassenverlag"],
  ["Mercedes-Benz", "mercedes-benz"],
  ["Bosch", "bosch"],
  ["Xotic Moves", "xotic-moves"],
  ["HOPP", "hopp"],
  ["Carglass", "carglass"],
  ["Zahnimpuls", "zahnimpuls"],
].map(([company, file]) => ({ company, alt: company, image: `/assets/brand/partners/${file}.webp` }));

// Keep existing CMS references and their approval state when displaying the full-colour masters.
const colorArtwork: Record<string, string> = {
  "/assets/brand/partners/bmw.webp": "/assets/brand/partners/bmw-farbe.webp",
  "/assets/brand/partners/pommes-freunde.webp": "/assets/brand/partners/pommes-freunde-farbe.webp",
};

export function V3Clients({ section, preview, localReview, montageImage }: Section<"clients"> & Preview & {
  localReview: boolean;
  montageImage: string;
}) {
  const permitted = section.logos.filter(logo => logo.approved && logo.visible && logo.image && logo.company);
  const designSample = (preview || localReview) && permitted.length === 0;
  const individual = designSample
    ? section.logos.filter(logo => logo.visible && logo.image && logo.company && (preview || logo.image.startsWith("/assets/")))
    : permitted;
  const fromMontage = designSample && montageImage === "/assets/brand/zusammenarbeit.webp"
    ? montageLogos.filter(mark => !section.logos.some(logo => logo.image === mark.image || logo.company.toLowerCase() === mark.company.toLowerCase()))
    : [];
  const logos = [...fromMontage, ...individual];

  return (
    <section id="zusammenarbeit" data-v3-theme="light" className="proof-clients client-wall" aria-labelledby="v3-client-title">
      <div className="wrap">
        <header className="client-wall-heading">
          <h2 id="v3-client-title">{section.headline}</h2>
          {section.archive?.href && <TextLink cta={section.archive} />}
        </header>
        {logos.length > 0 && (
          <ul className="client-logo-grid" role="list">
            {logos.map((logo, index) => (
              <li className="client-logo-card" key={logo.image + index}>
                <Frame src={colorArtwork[logo.image] ?? logo.image} alt={logo.alt || logo.company} sizes="(max-width: 600px) 50vw, 215px" />
              </li>
            ))}
          </ul>
        )}
        {designSample && logos.length > 0 && <p className="v3-source-note">Entwurfsansicht · Logofreigaben ausstehend</p>}
      </div>
    </section>
  );
}

export function V3Services({ section, services }: Section<"services"> & { services: ServicePageContent[] }) {
  const cards = section.cards.flatMap(card => {
    const service = services.find(item => item.slug === card.slug);
    return service ? [{ card, service }] : [];
  });
  return (
    <section id="leistungen" data-v3-theme="dark" className="home-services proof-services">
      <div className="wrap">
        <div className="home-heading proof-split-heading">
          <CineTitle as="h2" lead={section.headline} accent={section.accent} />
          <p className="proof-intro">{section.intro}</p>
        </div>
        <ServiceCardSelector cards={cards.map(({ card }) => ({ slug: card.slug, label: card.label }))} />
        <div className="home-service-grid">
          {cards.map(({ card, service }, i) => {
            return (
              <Link key={card.slug} id={"leistung-" + card.slug} href={card.cta.href.replace(/^\/#/, "#")} className={"home-service-card home-service-" + card.slug} data-cta="card" data-tilt="4">
                <div className="home-service-image" data-clip><Frame src={card.image || service.image} alt={card.alt || service.alt} sizes="(max-width: 700px) 100vw, 48vw" /></div>
                <div className="home-service-body">
                  <span className="home-service-index">{String(i + 1).padStart(2, "0")}　/　{card.label}</span>
                  <h3>{card.headline}</h3>
                  <p>{card.text}</p>
                  <span className="home-card-action"><CtaLabel>{card.cta.label}</CtaLabel> <Arrow diagonal /></span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function V3Projects({ section, projects, archiveProjects, preview }: Section<"projects"> & Preview & { projects: Project[]; archiveProjects: Project[] }) {
  const cases = section.featured.flatMap(entry => {
    const project = projects.find(p => p.slug === entry.slug && !p.concept);
    if (!project) return [];
    const approved = entry.approved && entry.situation && entry.concept && entry.usage;
    const hasDraft = preview && (entry.situation || entry.concept || entry.usage || entry.outcome);
    return approved || hasDraft ? [{ entry, project }] : [];
  });
  const leica = projects.find(project => project.slug === "kamerastudie");
  const galleries = [...new Set([...cases.map(({ project }) => project), ...archiveProjects, ...projects])]
    .filter(project => project.slug !== "kamerastudie" && project.cover.src && project.stills.some(still => still.src && still.src !== project.cover.src))
    .slice(0, 3);

  return (
    <section id="projekte" data-v3-theme="dark" className="proof-projects project-showcase">
      <div className="wrap">
        <header className="project-showcase-heading">
          <div className="home-heading">
            <p className="home-kicker">Ausgewählte Projekte</p>
            <CineTitle as="h2" lead={section.headline} accent={section.accent} />
          </div>
          <div>
            <p className="proof-intro">{section.intro}</p>
            <Link href={section.cta.href} className="home-link" data-cta><CtaLabel>{section.cta.label}</CtaLabel> <Arrow diagonal /></Link>
          </div>
        </header>
        <div className="project-preview-grid">
          <article className="project-showcase-card">
            <ProjectLoop title="Leica-Film" src="/assets/videos/leica-projekte-loop.mp4"
              poster={leica?.cover.src || "/assets/projects/kamerastudie-nacht.webp"}
              caption={<div className="project-caption-title">
                <h3>{leica ? (
                  <Link href="/projekte/kamerastudie/" aria-label="Zum vollständigen Leica-Film" data-cta>
                    Leica <Arrow diagonal />
                  </Link>
                ) : "Leica"}</h3>
                <p>Kamerastudie bei Nacht</p>
              </div>} />
          </article>
          <article className="project-showcase-card">
            <ProjectLoop title="Audi-Filmsequenz" src="/assets/videos/banner-final-loop.mp4"
              poster="/assets/videos/banner-final-poster.webp"
              caption={<div className="project-caption-title"><h3>Audi</h3><p>Filmsequenz</p></div>} />
          </article>
        </div>
        <div className="project-gallery-grid">
          {galleries.map((project, slot) => {
            const stills = [...new Map([project.cover, ...project.stills].filter(still => still.src).map(still => [still.src, still])).values()];
            return (
              <article className="project-showcase-card" key={project.slug}>
                <ProjectStills label={project.title} slot={slot} galleryCount={galleries.length}
                  slides={stills.map(still => (
                    <Frame key={still.src} src={still.src} alt={still.alt} sizes="(max-width: 700px) 94vw, 32vw" />
                  ))}
                  caption={<div className="project-caption-title">
                    <h3><Link href={`/projekte/${project.slug}/`} aria-label={`Zum Projekt ${project.title}`} data-cta>
                      {project.title} <Arrow diagonal />
                    </Link></h3>
                    <p>{project.concept ? "Konzeptprojekt · " : ""}{project.kind}</p>
                  </div>} />
              </article>
            );
          })}
        </div>
      </div>
      {cases.length > 0 && <div className="wrap proof-cases">
        {cases.map(({ project, entry }) => <article id={"fallstudie-" + project.slug} key={project.slug}>
          <h3>{project.title}</h3>
          {preview && !entry.approved && <p className="proof-editor-note">Redaktionsvorschau · Fallstudie zur Freigabe</p>}
          <dl className="proof-case-details">
            {[
              ["Ausgangslage", entry.situation], ["Filmkonzept", entry.concept], ["Einsatz", entry.usage], ["Ergebnis", entry.outcome],
            ].filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </article>)}
      </div>}
    </section>
  );
}

export function V3Reviews({ section }: Section<"reviews">) {
  const editorial = section.entries.filter(entry =>
    entry.approved && entry.sourceUrl && entry.text && entry.verifiedDate && entry.source,
  ).map(entry => ({
    author: entry.nameApproved ? entry.author : "",
    text: entry.text,
    stars: entry.stars,
    source: { label: entry.source, href: entry.sourceUrl, verified: entry.verifiedDate },
  }));
  // A CMS entry supersedes the archived excerpt, including its visibility and name permissions.
  const excerpts = googleReviews.excerpts.filter(review => !section.entries.some(entry =>
    entry.text.trim() === review.text ||
    (entry.source.trim().toLowerCase() === "google" && entry.author.trim().toLowerCase() === review.author.toLowerCase()),
  ));
  return (
    <section id="google-bewertungen" data-v3-theme="dark" className="proof-reviews">
      <div className="wrap">
        <div className="proof-split-heading">
          <ProofTitle {...section} />
          <div>
            <h3 className="proof-subhead">{section.lead}</h3>
            <p className="proof-intro">{section.intro}</p>
            <a href={section.profileUrl} className="home-link proof-link">Rezensionen auf Google lesen <Arrow diagonal /></a>
          </div>
        </div>
        <GoogleReviews reviews={[...editorial, ...excerpts]} hasExcerpts={excerpts.length > 0} />
      </div>
    </section>
  );
}

export function V3Person({ section, preview }: Section<"person"> & Preview) {
  const hasPersonal = section.approved || preview;
  return (
    <section id="prozess" data-v3-theme="dark" className="proof-person">
      <div className="wrap proof-person-intro">
        <div className="home-heading"><CineTitle as="h2" lead={section.headline} accent={section.accent} /><p className="proof-person-lead">{section.lead}</p></div>
        <div className="proof-person-bio">
          {hasPersonal && section.portrait && <Frame src={section.portrait} alt={section.alt} />}
          {hasPersonal && section.video && <video controls playsInline preload="none" poster={section.portrait || undefined} aria-label="Persönliche Vorstellung" src={section.video} />}
          {hasPersonal && section.name && <h3>{section.name}</h3>}
          {hasPersonal && section.role && <p>{section.role}</p>}
          {hasPersonal && section.biography && <p>{section.biography}</p>}
          <p className="proof-intro">{section.intro}</p>
          {preview && !section.approved && <p className="proof-editor-note">Redaktionsvorschau · Persönliche Vorstellung, Setporträt und Vorstellungsfilm zur Freigabe.</p>}
        </div>
      </div>
      <div id="zusammenarbeit-ablauf" className="home-process proof-process">
        <div className="wrap">
          <div className="home-heading">
            <CineTitle as="h3" lead={section.processHeading} className="proof-process-title" />
            <Link className="home-link" href={section.cta.href.replace(/^\/#/, "#")} data-cta="inquiry"><CtaLabel>{section.cta.label}</CtaLabel> <Arrow diagonal /></Link>
          </div>
          <HomeProcess stages={section.steps} />
        </div>
      </div>
    </section>
  );
}
