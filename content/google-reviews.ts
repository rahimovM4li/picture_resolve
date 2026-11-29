export type GoogleReview = {
  author: string;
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
      text: "Von der ersten Beratung bis zum fertigen Unternehmensfilm fühlten wir uns bestens betreut. Das Team setzte unsere Ideen kreativ um und organisierte den Dreh professionell.",
    },
    {
      author: "Esma Sykaj",
      text: "Wir haben lange überlegt, ob sich ein Unternehmensvideo lohnt. Das Team ging auf alle unsere Wünsche ein. Am Ende ist ein wirklich schöner Film entstanden.",
    },
    {
      author: "Philipp Lemmerich",
      text: "Die Zusammenarbeit war sehr angenehm, kompetent und zuverlässig.",
    },
    {
      author: "nicolas jamui",
      text: "Good comunication and quality",
      lang: "en",
    },
    {
      author: "Jacqueline Albrecht",
      text: "Ein tolles Fototeam, unglaublich freundlich, aufgeschlossen und kinderlieb. Sie nehmen sich Zeit, um schöne Kinderfotos zu machen. Die Bilder sind großartig. Ich kann das Team empfehlen und würde es gern wieder buchen.",
    },
    {
      author: "Suzette Sonjamba",
      text: "Heute hatte ich mit meiner Tochter einen Termin und kann nur Positives berichten. Sehr nette, angenehme Menschen, die wirklich tolle Arbeit machen.",
    },
    {
      author: "Isabel Pillukat",
      text: "Ein freundlicher Fotograf, der gern mit Kindern spielt. Er arbeitet gut und versucht, alle Wünsche seiner Kundschaft zu erfüllen. Ich würde ihn gern wieder buchen.",
    },
    {
      author: "Alina Grabenhorst",
      text: "Sehr freundlich und die Fotos sind toll geworden. Ich kann das Team empfehlen.",
    },
    {
      author: "Adam Erde",
      text: "Vielen Dank an das Team von Picture Resolve! Unsere Fotos sind wunderbar geworden. Ich werde euch auf jeden Fall weiterempfehlen.",
    },
    {
      author: "Alena Pfayf",
      text: "Das Fotoshooting war großartig und hat viel Spaß gemacht. Vielen Dank noch einmal für die tollen Bilder. Liebe Grüße aus Hamm!",
    },
    {
      author: "Malik .selmani",
      text: "Wer gute Fotos möchte, ist hier genau richtig. Für mich ist das die beste Adresse dafür.",
    },
    {
      author: "Mariola Wieczorek",
      text: "Wunderschöne Fotos. Sehr zu empfehlen!",
    },
    {
      author: "Ma Tula",
      text: "Angenehm, professionell und vertrauenswürdig. Sehr zu empfehlen.",
    },
    {
      author: "Lara Alves",
      text: "Ein sehr freundliches und kompetentes Team! Ich komme gern wieder.",
    },
    {
      author: "Louisa Witzel",
      text: "Ein toller Fotograf und sehr kinderlieb.",
    },
    {
      author: "Melih Gökbay",
      text: "Tolle Leistung. Sehr zu empfehlen.",
    },
    {
      author: "el Bahia",
      text: "Sehr zufrieden.",
    },
    {
      author: "Tania da Mota Alves",
      text: "Osnabrück",
    },
  ] satisfies GoogleReview[],
};
