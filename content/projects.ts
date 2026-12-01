import type { ServiceSlug } from "./service-index";

export interface Still {
  src: string;
  alt: string;
  caption: string;
}
export interface Project {
  slug: string;
  title: string;
  titleAccent?: string;
  kind: string;
  attribution: string;
  type: "film" | "archive";
  meta: string;
  summary: string;
  description: string;
  cover: Still;
  stills: Still[];
  source: string;
  review: "draft";
  services?: ServiceSlug[];
  seoTitle?: string;
  seoDescription?: string;
  concept?: boolean;
  video?: { src: string; compactSrc?: string; poster?: string; duration: string; captions?: string };
}
const base = "/assets/projects/";
export const projects: Project[] = [
  {
    slug: "kamerastudie",
    title: "Kamerastudie bei Nacht",
    titleAccent: "bei Nacht",
    kind: "Produktstudie",
    attribution: "Picture Resolve",
    type: "film",
    meta: "02:22 Min.",
    review: "draft",
    summary: "Eine Kamera, ein Fotograf und das letzte Licht am Wasser.",
    description:
      "Aus der Dunkelheit treten zunächst nur die Konturen der Kamera hervor. Dann wechselt der Film die Perspektive und begleitet einen Fotografen ans Wasser. Das Licht eines Kiosks zeichnet sein Gesicht, als er die Kamera zum Auge führt.",
    source: "https://pictureresolve.com/demovideo",
    cover: {
      src: base + "kamerastudie-nacht.webp",
      alt: "Ein Fotograf hält sich nachts eine Kamera vors Auge, sein Gesicht ist von der Seite beleuchtet.",
      caption: "Ein Augenblick am Wasser",
    },
    stills: [
      {
        src: base + "kamerastudie-reportage.webp",
        alt: "Der Fotograf blickt über seine Kamera, hinter ihm einzelne Lichter.",
        caption: "Der Blick durch den Sucher",
      },
      {
        src: base + "kamerastudie-kiosk.webp",
        alt: "Ein warm erleuchteter Kiosk am dunklen Ufer.",
        caption: "Das Licht am Ufer",
      },
    ],
    video: {
      src: "/assets/videos/studiofilm.mp4",
      compactSrc: "/assets/videos/studiofilm-720.mp4",
      duration: "02:22",
      captions: "/assets/videos/studiofilm.de.vtt",
    },
  },
  {
    slug: "hopp",
    title: "In der Werkstatt HOPP",
    kind: "Unternehmensporträt",
    attribution: "Kfz-Werkstatt HOPP",
    type: "archive",
    meta: "Düsseldorf",
    review: "draft",
    summary:
      "Zwischen Hebebühne und Reifenlager. Ein fotografischer Einblick in die Düsseldorfer Kfz-Werkstatt.",
    description:
      "Die Schwarzweißaufnahmen aus dem Picture-Resolve-Archiv zeigen den Werkstattalltag bei HOPP in Düsseldorf. Im Mittelpunkt stehen die Menschen im Betrieb, ihre Handgriffe und das Werkzeug.",
    source: "https://pictureresolve.com/hopp",
    cover: {
      src: base + "hopp-bremse.webp",
      alt: "Ein Mechaniker arbeitet am freigelegten Rad eines Autos auf der Hebebühne.",
      caption: "An der Hebebühne",
    },
    stills: [
      {
        src: base + "hopp-reifen.webp",
        alt: "Ein Mann steht zwischen den Regalen im Reifenlager.",
        caption: "Zwischen den Reifenregalen",
      },
      {
        src: base + "hopp-werkstatt.webp",
        alt: "Blick in das dunkle Reifenlager der Werkstatt HOPP.",
        caption: "Ein Blick in die Werkstatt",
      },
    ],
  },
  {
    slug: "am-kuechenpass",
    title: "Am Küchenpass",
    kind: "Restaurantporträt",
    attribution: "Picture Resolve",
    type: "archive",
    meta: "Gastronomie",
    review: "draft",
    services: ["imagefilme"],
    summary: "Ein Blick in die Küche, vom Anrichten bis zum letzten Handgriff am Pass.",
    description: "Am Pass treffen zwei Seiten des Restaurants aufeinander. Die Serie zeigt die Menschen hinter den Tellern, geht beim Anrichten nah an die Hände und blickt durch die Durchreiche zurück in die Küche.",
    source: "/assets/produktion/kueche-team.webp",
    cover: {
      src: "/assets/produktion/kueche-team.webp",
      alt: "Zwei Männer lehnen lachend die Köpfe zusammen, einer trägt eine Kochschürze.",
      caption: "Die Menschen hinter dem Pass",
    },
    stills: [
      {
        src: "/assets/produktion/pommes-anrichten.webp",
        alt: "Von oben sieht man, wie der Koch einen kleinen Korb Pommes auf einem Teller platziert.",
        caption: "Beim Anrichten",
      },
      {
        src: "/assets/produktion/am-kuechenpass.webp",
        alt: "Ein Koch schaut durch die Durchreiche, von der anderen Seite hält ihm jemand ein Mikrofon hin.",
        caption: "Ein Gespräch am Küchenpass",
      },
    ],
  },
  {
    slug: "drehtag-in-der-kueche",
    title: "Drehtag in der Küche",
    titleAccent: "in der Küche",
    kind: "Making-of",
    attribution: "Picture Resolve",
    type: "archive",
    meta: "Am Set",
    review: "draft",
    services: ["imagefilme"],
    summary: "Wie filmt man in einer Küche, in der gleichzeitig gekocht wird? Drei Perspektiven vom Set.",
    description: "Die erste Aufnahme zeigt die Abstimmung direkt am Herd. Von der anderen Seite des Passes sieht man, wie eng der Ausschnitt ist. Zum Schluss folgt die Kamera den Händen des Kochs bis an die Pfanne.",
    source: "/assets/produktion/dreh-am-herd.webp",
    cover: {
      src: "/assets/produktion/dreh-am-herd.webp",
      alt: "Ein Kameramann und ein Mann mit Mikrofon stehen neben dem Koch in der Restaurantküche.",
      caption: "Abstimmung am Herd",
    },
    stills: [
      {
        src: "/assets/produktion/perspektive-am-pass.webp",
        alt: "Ein Mann im hellen T-Shirt lehnt an der Durchreiche und blickt zum Küchenteam.",
        caption: "Die Perspektive vom Pass",
      },
      {
        src: "/assets/produktion/kamera-am-herd.webp",
        alt: "Der Kameramann filmt neben dem Koch auf Höhe der Pfannen.",
        caption: "Die Kamera folgt dem Handgriff",
      },
    ],
  },
  {
    slug: "hinter-der-kamera",
    title: "Hinter der Kamera",
    titleAccent: "der Kamera",
    kind: "Studiomotive",
    attribution: "Picture Resolve · Bildarchiv",
    type: "archive",
    meta: "Foto & Film",
    review: "draft",
    summary: "Zwei Ansichten der Kameraarbeit. Ein Blick auf die andere Seite des Objektivs.",
    description: "Vor schwarzem Hintergrund tritt der Fotograf mit angehobener Kamera ins Licht. Beim zweiten Motiv fällt das Licht auf Hände und Filmkamera. Die Aufnahmen stammen aus der Selbstdarstellung des Studios.",
    source: "https://pictureresolve.com/",
    cover: {
      src: base + "studio-fotograf.webp",
      alt: "Ein Fotograf in hellem Oberteil blickt durch den Sucher. Sein Gesicht und seine Hände heben sich vom schwarzen Hintergrund ab.",
      caption: "Der Blick durch den Sucher",
    },
    stills: [
      {
        src: "/assets/images/raman-kamera.webp",
        alt: "Raman Seddik blickt auf die Filmkamera in seinen Händen.",
        caption: "Mit der Filmkamera",
      },
    ],
  },
  {
    slug: "gesichter-des-studios",
    title: "Gesichter des Studios",
    titleAccent: "des Studios",
    kind: "Porträtserie",
    attribution: "Picture Resolve · Teamarchiv",
    type: "archive",
    meta: "Schwarzweiß",
    review: "draft",
    summary: "Weißes Hemd, dunkle Jacke. Zwei Porträts aus der veröffentlichten Teamvorstellung von Picture Resolve.",
    description: "Der helle Hintergrund verbindet die beiden Schwarzweißbilder. Im ersten füllt das Gesicht den Ausschnitt, im zweiten lassen Haltung und Hände mehr vom Menschen erkennen.",
    source: "https://pictureresolve.com/ueberuns",
    cover: {
      src: base + "studio-gesichter.webp",
      alt: "Zwei Schwarzweißporträts nebeneinander. Links ein Mann mit Hemd und Krawatte, rechts ein Mann in dunkler Jacke.",
      caption: "Zwei Porträts aus dem Teamarchiv",
    },
    stills: [
      {
        src: base + "studio-hemd.webp",
        alt: "Ein Mann im weißen Hemd mit schwarzer Krawatte blickt vor hellem Hintergrund direkt in die Kamera.",
        caption: "Der direkte Blick",
      },
      {
        src: base + "studio-jacke.webp",
        alt: "Ein Mann in dunkler Jacke steht leicht seitlich vor einer hellen Wand.",
        caption: "Die offene Haltung",
      },
    ],
  },
  {
    slug: "duesseldorf-am-rhein",
    title: "Düsseldorf am Rhein",
    titleAccent: "am Rhein",
    kind: "Stadtfotografie",
    attribution: "Picture Resolve · Bildarchiv",
    type: "archive",
    meta: "Düsseldorf",
    review: "draft",
    summary: "Eine Schwarzweißaufnahme vom Wasser aus. Die Lichter der Häuser ziehen helle Linien durch die Spiegelung.",
    description: "Die Filmseite des Studios zeigt diese Düsseldorfer Uferansicht als Panoramafotografie. Der Detailausschnitt aus derselben Aufnahme rückt die beiden Fassaden am Wasser und ihre Spiegelungen näher heran.",
    source: "https://pictureresolve.com/film",
    cover: {
      src: "/assets/images/duesseldorf-rhein.webp",
      alt: "Schwarzweißes Panorama mit zwei markanten Gebäuden am Düsseldorfer Ufer und Spiegelungen im Wasser.",
      caption: "Die Uferansicht",
    },
    stills: [
      {
        src: base + "rhein-fassaden.webp",
        alt: "Ausschnitt der Panoramafotografie mit den beiden Fassaden, den beleuchteten Fenstern und ihren Spiegelungen.",
        caption: "Bilddetail · Fassaden am Wasser",
      },
    ],
  },
  {
    slug: "vom-entwurf-zum-einzelstueck",
    title: "Vom Entwurf zum Einzelstück",
    titleAccent: "Einzelstück",
    kind: "Imagefilm",
    attribution: "Picture Resolve · Filmidee",
    type: "film",
    meta: "Werkstattstudie",
    review: "draft",
    concept: true,
    services: ["imagefilme"],
    summary: "Eine Skizze, eine Fräsbahn, ein fertiger Winkel. Der Weg eines Bauteils macht die Arbeit einer Werkstatt für ihre Kunden greifbar.",
    description: "Wie erklärt ein Betrieb einem Einkäufer, was in einem einzelnen Teil steckt? Die Kamera folgt dem Winkel vom Bleistiftstrich bis zur letzten Kante. Im Gespräch mit Kunden lässt sich an dieser Folge zeigen, welche Arbeitsschritte sie beauftragen. Das kurze animierte Storyboard skizziert den geplanten Film.",
    source: "/assets/konzepte/entwurf.webp",
    cover: { src: "/assets/konzepte/entwurf.webp", alt: "Eine Hand zeichnet einen Montagewinkel auf Papier. Daneben liegt ein Messschieber.", caption: "Die Zeichnung auf der Werkbank" },
    stills: [
      { src: "/assets/konzepte/fraesbahn.webp", alt: "Ein Fräskopf zieht seine Bahn durch einen eingespannten Aluminiumwinkel.", caption: "Die Kontur entsteht" },
      { src: "/assets/konzepte/einzelstueck.webp", alt: "Eine Hand hält den fertigen Winkel mit seinen beiden Bohrungen ins Licht.", caption: "Das fertige Bauteil" },
    ],
    video: { src: "/assets/konzepte/einzelstueck.mp4", poster: "/assets/konzepte/entwurf.webp", duration: "00:09" },
  },
  {
    slug: "deine-erste-schicht",
    title: "Deine erste Schicht",
    titleAccent: "erste Schicht",
    kind: "Recruitingfilm",
    attribution: "Picture Resolve · Filmidee",
    type: "film",
    meta: "Ausbildungswerkstatt",
    review: "draft",
    concept: true,
    services: ["recruitingfilme"],
    summary: "Wer zeigt mir, wie das geht? In der Ausbildungswerkstatt begleitet eine Ausbilderin den ersten Handgriff ihrer neuen Kollegin.",
    description: "Die Filmidee beantwortet eine Frage aus dem Bewerbungsgespräch. Vom Ankommen über die Einweisung bis zur ersten eigenen Messung erleben Interessierte, wie die Einarbeitung in einer Werkstatt aussehen kann. Das animierte Storyboard zeigt drei Szenen für eine Ausbildungsanzeige oder die Karriereseite.",
    source: "/assets/konzepte/schichtbeginn.webp",
    cover: { src: "/assets/konzepte/schichtbeginn.webp", alt: "Auszubildende und Ausbilderin begrüßen sich an einer Werkbank vor dem Fenster.", caption: "Ankommen an der Werkbank" },
    stills: [
      { src: "/assets/konzepte/einrichtung.webp", alt: "Die Ausbilderin erklärt der neuen Kollegin die Spannvorrichtung am Bohrständer.", caption: "Gemeinsam einrichten" },
      { src: "/assets/konzepte/messung.webp", alt: "Die Auszubildende setzt ihren Messschieber an einem Werkstück an.", caption: "Die erste eigene Messung" },
    ],
    video: { src: "/assets/konzepte/schicht.mp4", poster: "/assets/konzepte/schichtbeginn.webp", duration: "00:09" },
  },
  {
    slug: "ein-produkt-drei-einstellungen",
    title: "Ein Produkt, drei Einstellungen",
    titleAccent: "Einstellungen",
    kind: "Produktstudie",
    attribution: "Picture Resolve · Filmidee",
    type: "archive",
    meta: "Drei Ansichten",
    review: "draft",
    concept: true,
    services: ["imagefilme"],
    summary: "Wie gießt diese Kanne? Eine Totale zeigt die Form, ein Detail den Ausguss und eine Anwendung den Wasserstrahl.",
    description: "Eine Produktseite soll verständlich machen, was die lange Tülle beim Aufgießen leistet. Die Bilderfolge beginnt mit der ganzen Emaillekanne, rückt an ihre Spitze heran und zeigt schließlich den dünnen Strahl im Kaffeefilter. So lässt sich eine Produkteigenschaft in drei Einstellungen erklären.",
    source: "/assets/konzepte/kanne.webp",
    cover: { src: "/assets/konzepte/kanne.webp", alt: "Eine ockerfarbene Emaillekanne mit geschwungener Tülle auf einer Steinplatte.", caption: "Die Form" },
    stills: [
      { src: "/assets/konzepte/ausguss.webp", alt: "Seitliche Nahaufnahme der schmalen emaillierten Tülle im Streiflicht.", caption: "Das Detail" },
      { src: "/assets/konzepte/aufguss.webp", alt: "Wasser fließt aus der Kanne in einen weißen Kaffeefilter.", caption: "Die Anwendung" },
    ],
  },
];

