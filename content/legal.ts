export type LegalSlug = "impressum" | "datenschutz";
type LegalGroup = [string, ...string[]];

export interface LegalPageContent {
  reviewStatus: "needs-legal-review" | "source-imported";
  title: string;
  status: string;
  lead: string;
  groups: LegalGroup[];
}

// Legal text from https://pictureresolve.com/impressum
const provider: LegalGroup = [
  "Picture Resolve",
  "Inhaber: Raman Seddik",
  "Flurstr.46",
  "40235 Düsseldorf",
  "Steuernummer : 122/5578/6093",
  "Verantwortlich für den Inhalt: Raman Seddik",
];

const contact: LegalGroup = [
  "Kontakt",
  "Telefon: +49 (0)152 09405213",
  "E-Mail: info@pictureresolve.de",
];

const imageCredit: LegalGroup = [
  "Bildmaterial",
  "eigenes Material",
];

const notices: LegalGroup[] = [
  [
    "1. Inhalt des Onlineangebotes",
    "Der Autor übernimmt keinerlei Gewähr für die Aktualität, Korrektheit, Vollständigkeit oder Qualität der bereitgestellten Informationen. Haftungsansprüche gegen den Autor, welche sich auf Schäden materieller oder ideeller Art beziehen, die durch die Nutzung oder Nichtnutzung der dargebotenen Informationen bzw. durch die Nutzung fehlerhafter und unvollständiger Informationen verursacht wurden, sind grundsätzlich ausgeschlossen, sofern seitens des Autors kein nachweislich vorsätzliches oder grob fahrlässiges Verschulden vorliegt. Alle Angebote sind freibleibend und unverbindlich. Der Autor behält es sich ausdrücklich vor, Teile der Seiten oder das gesamte Angebot ohne gesonderte Ankündigung zu verändern, zu ergänzen, zu löschen oder die Veröffentlichung zeitweise oder endgültig einzustellen.",
  ],
  [
    "2. Verweise und Links",
    "Bei direkten oder indirekten Verweisen auf fremde Internetseiten („Links“), die außerhalb des Verantwortungsbereiches des Autors liegen, wird keine Haftung übernommen. Der Autor erklärt hiermit ausdrücklich, dass zum Zeitpunkt der Linksetzung keine verbotenen Inhalte auf den zu verlinkenden Seiten erkennbar waren. Auf die aktuelle und zukünftige Gestaltung, die Inhalte oder die Urheberschaft der gelinkten/verknüpften Seiten hat der Autor keinerlei Einfluss. Deshalb distanziert er sich hiermit ausdrücklich von allen verbotenen Inhalten aller gelinkten /verknüpften Seiten, die nach der Linksetzung verändert wurden. Diese Feststellung gilt für alle innerhalb des eigenen Internetangebotes gesetzten Links und Verweise sowie für Fremdeinträge in vom Autor eingerichteten Gästebüchern, Diskussionsforen und Mailinglisten. Für verbotene, fehlerhafte oder unvollständige Inhalte und insbesondere für Schäden, die aus der Nutzung oder Nichtnutzung solcherart dargebotener Informationen entstehen, übernimmt die Verantwortung allein der Anbieter der Seite, auf welche verwiesen wurde, nicht derjenige, der über Links auf die jeweilige Veröffentlichung lediglich verweist.",
  ],
  [
    "3. Urheber",
    "Der Autor ist bestrebt, in allen Publikationen der verwendeten Grafiken, Tondokumente, Videosequenzen und Texte zu beachten, von ihm selbst erstellte Grafiken, Tondokumente, Videosequenzen und Texte zu nutzen oder auf lizenzfreie Grafiken, Tondokumente, Videosequenzen und Texte zurückzugreifen. Alle innerhalb des Internetangebotes genannten und ggf. durch Dritte geschützten Marken- und Warenzeichen unterliegen dem Besitz der jeweiligen Eigentümer. Allein aufgrund der bloßen Nennung ist nicht der Schluß zu ziehen, dass Markenzeichen nicht durch Nutzung Dritter genutzt sind! Eine Vervielfältigung oder Verwendung solcher Grafiken, Tondokumente, Videosequenzen und Texte in anderen elektronischen oder gedruckten Publikationen ist ohne ausdrückliche Zustimmung des Autors ist nicht zu empfehlen.",
  ],
];

const privacy: LegalGroup[] = [
  [
    "4. Datenschutz",
    "Wir nehmen die Belange des Datenschutzes sehr ernst. Wir werden Ihre personenbezogenen Daten nur erheben, speichern und verarbeiten, soweit dies für die Nutzung unserer Internetseite und die Durchführung aufgrund eventuell zustande kommender Verträge notwendig. Hierüber hinausgehende Nutzungen der personenbezogenen Daten erfolgen nur, wenn Sie ausdrücklich eingewilligt haben. Eine etwaige Einwilligung können Sie jederzeit widerrufen und haben jederzeit ein Möglichkeit auf kostenlose Auskunft, Berichtigung, Sperrung und Löschung der gespeicherten Daten.",
    "Ihre Daten werden vertraulich und diskret behandelt und nur mit ihrer Zustimmung an Dritte weiterzugeben. Ausgenommen hiervon sind Erfüllungsgehilfen, derer wir uns berechtigterweise zur Vertragserfüllung bedienen dürfen sowie die Weitergabe der erhobenen Buchungsdaten an die jeweiligen Vertragspartner und Leistungsträger heraus. Den Umfang der an diese zu übermittelnden Daten beschränken wir auf das erforderliche Minimum.",
  ],
  [
    "Was sind personenbezogene Daten?",
    "Personenbezogene Daten sind Informationen, die dazu genutzt werden, Ihre Identität festzustellen. Beispiele hierfür sind u. a. Name, Adresse, Geburtsdatum, Telefonnummer oder Ihre E-Mail-Adresse. Nicht personenbezogene Daten sind Daten wie z. B. favorisierte Websites oder die Anzahl der Nutzer einer Seite.",
  ],
  [
    "Welche Informationen werden bei uns erfasst und für welchen Zweck?",
    "Mit Ihrem Zugriff auf unsere Website werden Daten, die eine Identifizierung ermöglichen könnten (z.B. IP-Adresse) und weitere Angaben wie Datum, Uhrzeit und aufgerufene Seite gespeichert. Eine Auswertung der Daten, außer für statistische Zwecke sowie zur Optimierung unseres Internetangebots in anonymisierter Form, findet nicht statt. Sie können unsere Website grundsätzlich ohne Offenlegung Ihrer Identität nutzen. Wir speichern und verarbeiten die Daten nur soweit und solange es der jeweilige Zweck erfordert, also z.B. um Ihre Anfrage zu bearbeiten.",
  ],
  [
    "Welche Sicherheitsstandards werden von uns verwendet (Transport Layer Security)?",
    "Die Übertragung Ihrer personenbezogenen Daten zwischen Ihrem Rechner und unseren Servern sichern wir mittels des standardisierten und anerkannten Verschlüsselungsverfahren für Online- & Web-Dienste, dem Codierungssystem TLS 1.2 (Transport Layer Security). Jede Seite dieses Website-Auftritts ist damit userfreundlich gesichert und unbefugte Dritte haben somit keine Möglichkeit, Ihre Daten während der Übertragung mitzulesen. Sie erkennen die mit dem Codierungssystem TLS 1.2 geschützten Seiten daran, dass die Website-Adresse nicht mit http://, sondern mit https:// beginnt. Außerdem erscheint in den meisten Browsern ein kleines geschlossenes Vorhängeschloss (z.B. in der Statuszeile am unteren Bildschirmrand). Zusätzlich zur sicheren Übertragung zwischen Ihrem Rechner und unseren Servern ist auch der Zugriff auf unsere Server durch Dritte durch vielfältige Sicherheitsmechanismen geschützt.",
  ],
  [
    "Was sind Cookies?",
    "Bei Cookies handelt es sich um kleine Textdateien, die lokal im Zwischenspeicher des Internet-Browsers des Seitenbesuchers gespeichert werden. Die Cookies ermöglichen die Wiedererkennung des Internet-Browsers.",
  ],
];

const disclaimer: LegalGroup = [
  "5.Haftungsausschlusses",
  "Dieser Haftungsausschluss ist als Teil des Internetangebotes zu betrachten, von dem aus auf diese Seite verwiesen wurde. Sofern Teile oder einzelne Formulierungen dieses Textes nicht, nicht mehr oder nicht vollständig entsprechen sollten, bleiben die übrigen Teile des Dokumentes in ihrem Inhalt und ihrer Gültigkeit davon unberührt.",
];

const socialPlugins: LegalGroup = [
  "6. Social Plugins",
  "Wir setzen innerhalb unserer Website Social Plugins (im Folgenden „Plugins“) der sozialen Netzwerke (wie z.B. Facebook, Instagram oder Twitter) ein. Plugins sind Software-Module, die als Schaltflächen (im Folgenden: „Buttons“) unverändert in unsere Website eingebaut werden können, um einen automatisierten Datenaustausch zwischen unserer Website und den sozialen Netzwerken zu realisieren. Auf die Art und den Umfang der dabei übertragenen Daten sowie über deren weitere Verarbeitung haben wir keinen Einfluss. Wir verwenden Plugins, um unseren Bekanntheitsgrad zu steigern, um die Attraktivität unserer Website sowie unserer sonstigen Onlinedienste zu erhöhen und um dort mit Kunden, Interessenten und Nutzern zu kommunizieren. Die Verantwortung für den Schutz ihrer Daten ist durch deren jeweiligen Anbieter der Plugins zu gewährleisten.",
  "Wenn Sie nicht möchten, dass Facebook über unseren Internetauftritt Daten über Sie sammelt, müssen Sie sich vor Ihrem Besuch unseres Internetauftritts bei Facebook ausloggen.",
];

const facebook: LegalGroup = [
  "7. Facebook",
  "Dieses Impressum besitzt auch Gültigkeit für die unter der URL https://www.facebook.com/PictureResolve zu erreichende Facebook-Seite von Picture Resolve.",
];

export const legalPages: Record<LegalSlug, LegalPageContent> = {
  impressum: {
    reviewStatus: "source-imported",
    title: "Impressum",
    status: "",
    lead: "Hinweise",
    groups: [provider, contact, imageCredit, ...notices, ...privacy, disclaimer, socialPlugins, facebook],
  },
  datenschutz: {
    reviewStatus: "source-imported",
    title: "Datenschutz",
    status: "",
    lead: "",
    groups: [
      provider,
      contact,
      ["Umgang mit personenbezogenen Daten", ...privacy[0].slice(1)],
      ...privacy.slice(1),
      ["Social Plugins", ...socialPlugins.slice(1)],
    ],
  },
};
