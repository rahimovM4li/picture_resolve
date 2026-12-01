export const homeEditorial = {
  review: "draft-for-client-review",
  manifesto:
    "Ein Film ist Vertrauenssache. Wir zeigen, wer hinter Ihrem Produkt steht, wer Ihre Dienstleistung lebt und warum Menschen bei Ihnen arbeiten wollen.",
  services: {
    lead: "Zwei Disziplinen.",
    accent: "Ein Anspruch.",
    images: {
      imagefilme: "/assets/produktion/service-am-pass.webp",
      recruitingfilme: "/assets/produktion/team-portraet.webp",
    },
  },
  work: { lead: "Bilder, die", accent: "bleiben." },
  process: {
    lead: "Vom ersten Gespräch",
    accent: "zur Premiere.",
    images: [
      {
        src: "/assets/produktion/setbesprechung.webp",
        alt: "Das Filmteam bespricht die Aufnahme mit dem Koch am Set.",
        credit: "Vor dem Dreh · Teambesprechung",
      },
      {
        src: "/assets/produktion/kamera-und-licht.webp",
        alt: "Ein Kameramann richtet die Kamera neben einem Scheinwerfer in der Küche aus.",
        credit: "Bildgestaltung · Kamera und Licht",
      },
      {
        src: "/assets/produktion/handgriff-im-fokus.webp",
        alt: "Der Kameramann filmt aus der Nähe, wie der Koch am Herd arbeitet.",
        credit: "Beim Dreh · Nahaufnahme",
      },
      {
        src: "/assets/produktion/koch-in-aktion.webp",
        alt: "Der Koch zieht sich in der Restaurantküche schwarze Handschuhe über.",
        credit: "Aus der Bildserie · In der Küche",
      },
    ],
  },
} as const;

