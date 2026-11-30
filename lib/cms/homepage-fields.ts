// The same section order is used for navigation and the editor's numbered headings.
export const homepageSections = [
  ["hero", "01 · Titelbereich"],
  ["clients", "02 · Kundenlogos"],
  ["competition", "03 · Wettbewerb"],
  ["services", "04 · Leistungen"],
  ["projects", "05 · Projekte"],
  ["reviews", "06 · Google-Bewertungen"],
  ["comparison", "07 · Marketingvergleich"],
  ["difference", "08 · Positionierung"],
  ["investment", "09 · Investition"],
  ["person", "10 · Person und Ablauf"],
  ["faq", "11 · Häufige Fragen"],
  ["contact", "12 · Kontakt"],
  ["seo", "Suchmaschinen und Vorschautexte"],
] as const;

export const fixedHomepageLists: Record<string, number> = {
  "competition.audiences": 2,
  "services.cards": 2,
  "comparison.companies": 2,
  "comparison.ringImages": 2,
  "difference.questions": 3,
  "person.steps": 4,
};
