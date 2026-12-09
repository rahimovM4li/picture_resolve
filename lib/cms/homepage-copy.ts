import { homeV3, type HomeV3 } from "@/content/home-v3";

const oldHeroEyebrow = /^FILMPRODUKTION(?: IN DÜSSELDORF)? · NRW & DEUTSCHLANDWEIT$/iu;
const oldHeroLead = "Geben Sie Ihren Kunden einen Grund, sich für Sie zu entscheiden.";
const oldInquiryLabel = /^(?:Projekt unverbindlich|Jetzt unverbindlich(?: Projekt)?) anfragen$/iu;
const oldHeroParagraphs = new Set([
  "Ihre Kunden vergleichen. Ihre zukünftigen Mitarbeitenden auch. Wer dabei seinen Mehrwert nicht überzeugend zeigt, riskiert, übersehen oder auf den Preis reduziert zu werden.",
  "Picture Resolve entwickelt professionelle Imagefilme und Recruitingfilme für Unternehmen, die ihre Stärken sichtbar machen, Vertrauen aufbauen und ihre Kunden- und Mitarbeitergewinnung gezielt unterstützen möchten.",
]);
const oldInvestmentLead = "Ein guter Film arbeitet nicht nur bei der Premiere.";
const oldInvestmentParagraphs = [
  "Auf Ihrer Website. In Verkaufsgesprächen. Auf Social Media. In Recruitingkampagnen. Bei Messen und Präsentationen. Wenn Konzept, Formate und Nutzungsrechte darauf abgestimmt sind, kann ein Film an vielen Kontaktpunkten mit Ihren Kunden und Bewerbern eingesetzt werden.",
  "Damit wird aus einer einzelnen Produktion ein vielseitig nutzbarer Bestandteil Ihrer Unternehmenskommunikation. Nicht die Anzahl schöner Szenen entscheidet über den Nutzen, sondern die passende Botschaft und ihr sinnvoller Einsatz.",
];

// Replace only the previous editorial defaults, even in otherwise edited drafts.
export function updateHomepageCopy(page: HomeV3): HomeV3 {
  const { hero, contact, investment } = page;
  const eyebrowText = hero.eyebrow.trim();
  const eyebrow = !eyebrowText || oldHeroEyebrow.test(eyebrowText)
    ? homeV3.hero.eyebrow
    : hero.eyebrow;
  const heroLead = hero.lead.trim() === oldHeroLead ? homeV3.hero.lead : hero.lead;
  const heroParagraphs = hero.paragraphs.filter((text) => !oldHeroParagraphs.has(text.trim()));
  const primaryLabel = oldInquiryLabel.test(hero.primary.label.trim()) ? homeV3.hero.primary.label : hero.primary.label;
  const contactLabel = oldInquiryLabel.test(contact.ctaLabel.trim()) ? homeV3.contact.ctaLabel : contact.ctaLabel;
  const investmentLead = investment.lead.trim() === oldInvestmentLead ? homeV3.investment.lead : investment.lead;
  const investmentParagraphs = investment.paragraphs.map((text) =>
    homeV3.investment.paragraphs[oldInvestmentParagraphs.indexOf(text.trim())] ?? text,
  );
  if (
    eyebrow === hero.eyebrow &&
    heroLead === hero.lead &&
    heroParagraphs.length === hero.paragraphs.length &&
    primaryLabel === hero.primary.label &&
    contactLabel === contact.ctaLabel &&
    investmentLead === investment.lead &&
    investmentParagraphs.every((text, index) => text === investment.paragraphs[index])
  ) return page;
  return {
    ...page,
    hero: { ...hero, eyebrow, lead: heroLead, paragraphs: heroParagraphs, primary: { ...hero.primary, label: primaryLabel } },
    contact: { ...contact, ctaLabel: contactLabel },
    investment: { ...investment, lead: investmentLead, paragraphs: investmentParagraphs },
  };
}
