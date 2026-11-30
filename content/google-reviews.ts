export type GoogleReview = {
  author: string;
  stars: 1 | 2 | 3 | 4 | 5;
  text: string;
  lang?: "en";
};

export const googleReviews = {
  profile: "https://www.google.com/maps?cid=9574313414137212684",
  rating: "5,0",
  // Text-bearing reviews supplied by Picture Resolve, translated where needed.
  excerpts: [
    {
      author: "Wisam Alsarray",
      stars: 5,
      text: "Von der ersten Beratung bis zum fertigen Unternehmensfilm fühlten wir uns bestens betreut. Das Team setzte unsere Ideen kreativ um und organisierte den Dreh professionell.",
    },
    {
      author: "Esma Sykaj",
      stars: 5,
      text: "Wir haben lange überlegt, ob sich ein Unternehmensvideo lohnt. Das Team ging auf alle unsere Wünsche ein. Am Ende ist ein wirklich schöner Film entstanden.",
    },
    {
      author: "Philipp Lemmerich",
      stars: 5,
      text: "Die Zusammenarbeit war sehr angenehm, kompetent und zuverlässig.",
    },
    {
      author: "nicolas jamui",
      stars: 5,
      text: "Good comunication and quality",
      lang: "en",
    },
    {
      author: "Jacqueline Albrecht",
      stars: 5,
      text: "Ein tolles Fototeam, unglaublich freundlich, aufgeschlossen und kinderlieb. Sie nehmen sich Zeit, um schöne Kinderfotos zu machen. Die Bilder sind großartig. Ich kann das Team empfehlen und würde es gern wieder buchen.",
    },
    {
      author: "Suzette Sonjamba",
      stars: 5,
      text: "Heute hatte ich mit meiner Tochter einen Termin und kann nur Positives berichten. Sehr nette, angenehme Menschen, die wirklich tolle Arbeit machen.",
    },
    {
      author: "Isabel Pillukat",
      stars: 5,
      text: "Ein freundlicher Fotograf, der gern mit Kindern spielt. Er arbeitet gut und versucht, alle Wünsche seiner Kundschaft zu erfüllen. Ich würde ihn gern wieder buchen.",
    },
    {
      author: "Alina Grabenhorst",
      stars: 5,
      text: "Sehr freundlich und die Fotos sind toll geworden. Ich kann das Team empfehlen.",
    },
    {
      author: "Adam Erde",
      stars: 5,
      text: "Vielen Dank an das Team von Picture Resolve! Unsere Fotos sind wunderbar geworden. Ich werde euch auf jeden Fall weiterempfehlen.",
    },
    {
      author: "Alena Pfayf",
      stars: 5,
      text: "Das Fotoshooting war großartig und hat viel Spaß gemacht. Vielen Dank noch einmal für die tollen Bilder. Liebe Grüße aus Hamm!",
    },
    {
      author: "Malik .selmani",
      stars: 5,
      text: "Wer gute Fotos möchte, ist hier genau richtig. Für mich ist das die beste Adresse dafür.",
    },
    {
      author: "Mariola Wieczorek",
      stars: 5,
      text: "Wunderschöne Fotos. Sehr zu empfehlen!",
    },
    {
      author: "Ma Tula",
      stars: 5,
      text: "Angenehm, professionell und vertrauenswürdig. Sehr zu empfehlen.",
    },
    {
      author: "Lara Alves",
      stars: 5,
      text: "Ein sehr freundliches und kompetentes Team! Ich komme gern wieder.",
    },
    {
      author: "Louisa Witzel",
      stars: 5,
      text: "Ein toller Fotograf und sehr kinderlieb.",
    },
    {
      author: "Melih Gökbay",
      stars: 5,
      text: "Tolle Leistung. Sehr zu empfehlen.",
    },
    {
      author: "el Bahia",
      stars: 5,
      text: "Sehr zufrieden.",
    },
    {
      author: "Tania da Mota Alves",
      stars: 5,
      text: "Osnabrück",
    },
  ] satisfies GoogleReview[],
};
