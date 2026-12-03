import type { HomeV3 } from "@/content/home-v3";
import { fixedHomepageLists } from "./homepage-fields";
import { fieldLabel } from "./field-labels";
import { CmsError, type CmsDoc, type Fields } from "./types";

export function validateHomeV3(page: HomeV3, docs: CmsDoc[]) {
  const requireText = (values: string[], label: string) => {
    if (values.some((value) => !value.trim()))
      throw new CmsError(label + ": Pflichtangaben ergänzen.");
  };
  requireText(
    [
      page.hero.headline,
      page.hero.eyebrow,
      page.hero.poster,
      page.hero.alt,
    ],
    "Titelbereich",
  );
  if (page.hero.paragraphs.some((text) => typeof text !== "string" || text.length > 20000))
    throw new CmsError("Ungültiger Feldaufbau: Startseite / Titelbereich / Textabsätze");
  for (const [path, count] of Object.entries(fixedHomepageLists)) {
    const [section, key] = path.split(".");
    const list = ((page as Fields)[section] as Fields)[key];
    if (!Array.isArray(list) || list.length !== count)
      throw new CmsError(
        fieldLabel(key) + ": genau " + count + " Einträge erforderlich.",
      );
  }
  requireText(
    [page.seo.title, page.seo.description],
    "Suchmaschinen und Vorschautexte",
  );
  requireText(
    [
      page.contact.title,
      page.contact.ctaLabel,
      page.contact.privacyText,
      page.contact.nameLabel,
      page.contact.emailLabel,
      page.contact.companyLabel,
      page.contact.goalLabel,
      page.contact.phoneLabel,
      page.contact.budgetLabel,
      page.contact.serviceLabel,
      page.contact.imagefilmLabel,
      page.contact.recruitingfilmLabel,
      page.hero.primary.label,
    ],
    "Schaltflächen und Formularfelder",
  );
  requireText(
    [
      page.comparison.chartTitle,
      page.comparison.disclaimer,
      page.comparison.lineA,
      page.comparison.lineB,
    ],
    "Symbolische Illustration",
  );
  if (!/symbolisch|illustrativ|schematisch/i.test(page.comparison.disclaimer))
    throw new CmsError(
      "Die Wahrnehmungskurven ausdrücklich als symbolische Illustration kennzeichnen.",
    );
  for (const image of page.comparison.ringImages)
    requireText([image.src, image.alt, image.caption], "Ringvergleich");
  if (page.investment.statistics.length > 2)
    throw new CmsError("Höchstens zwei Statistikblöcke sind vorgesehen.");
  for (const stat of page.investment.statistics)
    if (stat.approved)
      requireText(
        [
          stat.value,
          stat.text,
          page.investment.sourceUrl,
          page.investment.methodology,
        ],
        "Freigegebene Statistik",
      );
  for (const item of page.faq.items)
    requireText([item.question, item.answer], "Häufige Fragen");
  for (const step of page.person.steps)
    requireText([step.title, step.text], "Prozessschritt");
  if (new Set(page.services.cards.map((card) => card.slug)).size !== 2)
    throw new CmsError("Zwei unterschiedliche Leistungen auswählen.");
  for (const card of page.services.cards) {
    if (
      !docs.some(
        (d) => d.collection === "services" && d.data.slug === card.slug,
      )
    )
      throw new CmsError("Verknüpfte Leistung fehlt: " + card.slug);
    requireText(
      [card.label, card.headline, card.text, card.cta.label],
      "Leistung",
    );
  }
  const selected = page.projects.featured.filter((item) => item.slug);
  if (new Set(selected.map((item) => item.slug)).size !== selected.length)
    throw new CmsError("Jedes Referenzprojekt nur einmal auswählen.");
  for (const item of page.projects.featured) {
    const project = docs.find(
      (d) => d.collection === "projects" && d.data.slug === item.slug,
    );
    if (item.slug && !project)
      throw new CmsError("Verknüpftes Projekt fehlt: " + item.slug);
    if (!item.approved) continue;
    if (!project || project.data.concept || project.data.isConcept)
      throw new CmsError(
        "Für die Freigabe ein echtes Kundenprojekt auswählen.",
      );
    requireText(
      [item.situation, item.concept, item.usage],
      "Freigegebenes Referenzprojekt",
    );
  }
  for (const item of page.clients.logos)
    if (item.approved)
      requireText([item.company, item.image, item.alt], "Freigegebenes Logo");
  for (const review of page.reviews.entries) {
    if (!Number.isInteger(review.stars) || review.stars < 0 || review.stars > 5)
      throw new CmsError(
        "Die Sternezahl muss zwischen 0 (keine Angabe) und 5 liegen.",
      );
    if (review.approved) {
      requireText(
        [review.text, review.source, review.sourceUrl, review.verifiedDate],
        "Freigegebene Bewertung",
      );
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(review.verifiedDate) ||
        !Number.isFinite(Date.parse(review.verifiedDate))
      )
        throw new CmsError(
          "Für das Prüfdatum der Bewertung ein Datum im Format JJJJ-MM-TT angeben.",
        );
      if (review.nameApproved) requireText([review.author], "Namensfreigabe");
    }
  }
  if (page.person.approved)
    requireText(
      [page.person.name, page.person.role, page.person.biography],
      "Freigegebenes Personenprofil",
    );
  if (page.person.portrait) requireText([page.person.alt], "Porträt");
  const reel = page.hero.showreelSlug;
  if (
    reel &&
    !docs.some(
      (d) =>
        d.collection === "projects" &&
        d.data.slug === reel &&
        (d.data.video as Fields | undefined)?.src,
    )
  )
    throw new CmsError("Für das Showreel ein Projekt mit Film wählen.");
}
