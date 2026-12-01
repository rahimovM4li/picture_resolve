import { homePage } from "./editorial";
import { googleReviews } from "./google-reviews";

const steps = [
  ["ZIELE VERSTEHEN", "Wen möchten Sie erreichen? Was soll sich durch den Film verbessern?"],
  ["KONZEPT ENTWICKELN", "Botschaft, Inhalte, Drehplanung und mögliche Einsatzbereiche abstimmen."],
  ["FILM PRODUZIEREN", "Menschen, Leistungen und Arbeitsalltag authentisch aufnehmen."],
  ["KUNDEN GEWINNEN", "Auf Ihrer Website, in Kampagnen und im Vertrieb zeigt Ihr Film, was Sie für Ihre Kunden leisten. So geben Sie Interessierten einen konkreten Anlass, mit Ihnen ins Gespräch zu kommen."],
];

export const proofSections = {
  hero: {
    headline: "Ihre Konkurrenz ist nur einen",
    accent: "Klick entfernt.",
    eyebrow: "FILMPRODUKTION · NRW & DEUTSCHLANDWEIT",
    lead: "Geben Sie Ihren Kunden einen Grund, sich für Sie zu entscheiden.",
    paragraphs: [
      "Ihre Kunden vergleichen. Ihre zukünftigen Mitarbeitenden auch. Wer dabei seinen Mehrwert nicht überzeugend zeigt, riskiert, übersehen oder auf den Preis reduziert zu werden.",
    ],
    poster: homePage.image,
    alt: homePage.alt,
    video: "",
    showreelSlug: homePage.showreelSlug,
    primary: { label: "Projekt unverbindlich anfragen", href: "#kontakt" },
    secondary: { label: "", href: "" },
  },
  clients: {
    headline: "Unternehmen, die auf unsere Arbeit setzen.",
    archive: { label: "Kunden und Referenzen ansehen", href: "https://pictureresolve.com/kunden" },
    logos: [
      ["BMW", "bmw"],
      ["Steigenberger Hotels & Resorts", "steigenberger"],
      ["Douglas", "douglas"],
      ["Pommes Freunde", "pommes-freunde"],
    ].map(([company, file]) => ({
      company, image: "/assets/brand/partners/" + file + ".webp", alt: company, visible: true, approved: false,
    })),
  },
  services: {
    headline: "Überzeugen Sie Ihre Kunden.",
    accent: "Gewinnen Sie Ihre Bewerber.",
    intro: "Zwei Leistungen, die unterschiedliche Aufgaben lösen – aber dasselbe Ziel verfolgen: den Wert Ihres Unternehmens für die richtigen Menschen erkennbar machen.",
    cards: [
      {
        slug: "imagefilme", label: "IMAGEFILME", headline: "Aus Aufmerksamkeit Vertrauen machen.",
        text: "Ihre potenziellen Kunden haben die Wahl. Geben Sie ihnen Gründe, sich für Ihr Unternehmen zu entscheiden. Ein Imagefilm macht Kompetenz, Menschen und Leistungen sichtbar und schafft Vertrauen, bevor das erste Gespräch stattfindet. Richtig eingesetzt, unterstützt er Website, Vertrieb und Kampagnen bei der Ansprache von Interessenten.",
        cta: { label: "Imagefilm erstellen lassen", href: "/imagefilm/" },
        image: "/assets/produktion/service-am-pass.webp", alt: "Ein angerichteter Teller wartet unter der Wärmelampe am Küchenpass.",
      },
      {
        slug: "recruitingfilme", label: "RECRUITINGFILME", headline: "Passende Menschen ansprechen.",
        text: "Gute Fachkräfte suchen nicht nur eine Stellenbeschreibung. Sie möchten wissen, wie sich die Arbeit bei Ihnen anfühlt. Ein Recruitingfilm zeigt echte Menschen, den Arbeitsalltag und Ihre Unternehmenskultur. So stärken Sie Ihre Arbeitgeberpräsentation und geben passenden Interessierten einen konkreten Grund, sich näher mit Ihren Stellen zu befassen.",
        cta: { label: "Recruitingfilm erstellen lassen", href: "/recruitingfilm/" },
        image: "/assets/produktion/team-portraet.webp", alt: "Ein lächelnder Mitarbeiter im Arbeitshemd steht mit verschränkten Armen vor hellem Hintergrund.",
      },
    ],
  },
  projects: {
    headline: "Genug geredet.",
    accent: "Lassen wir die Bilder sprechen.",
    intro: "Entdecken Sie ausgewählte Imagefilme und Recruitingfilme von Picture Resolve. Nicht als bloße Galerie, sondern mit einem kurzen Einblick: Welche Aufgabe hatte der Film, wie wurde sie umgesetzt und wo wird er eingesetzt?",
    featured: ["hopp", "kamerastudie", ""].map((slug) => ({
      slug, situation: "", concept: "", usage: "", outcome: "", approved: false,
    })),
    cta: { label: "Alle Filmprojekte ansehen", href: "/projekte/" },
  },
  reviews: {
    headline: "Wir loben uns nicht selbst.",
    accent: "Das überlassen wir unseren Kunden.",
    lead: "Unser bestes Argument? Unsere Kunden.",
    intro: "Was sagt mehr über eine Zusammenarbeit aus als die Erfahrung der Menschen, mit denen man gearbeitet hat? Lesen Sie, wie Kunden die Abstimmung, die Produktion und das Ergebnis mit Picture Resolve erlebt haben.",
    profileUrl: googleReviews.profile,
    // The existing collection includes translations and summaries. Original quotes need new verification.
    entries: [{ author: "", text: "", source: "Google", sourceUrl: "", verifiedDate: "", stars: 0, nameApproved: false, approved: false }],
  },
  person: {
    headline: "Ein guter Film beginnt mit",
    accent: "einem guten Gespräch.",
    lead: "Lernen Sie die Person hinter Picture Resolve kennen.",
    intro: "Wir möchten zuerst verstehen, was Sie mit Ihrem Film erreichen wollen. Aus Ihren Zielen entwickeln wir eine passende Botschaft, planen die Dreharbeiten und stimmen die fertigen Filmfassungen mit Ihnen ab.",
    name: "", role: "", biography: "", portrait: "", alt: "", video: "", approved: false,
    processHeading: "So läuft die Zusammenarbeit ab",
    steps: steps.map(([title, text], i) => ({ ...homePage.steps[i], title, text })),
    cta: { label: "Filmprojekt gemeinsam besprechen", href: "#kontakt" },
  },
};
