# Umsetzung im Bestand

| Bereich | Entscheidung |
|---|---|
| `app/page.tsx` | Serverseitige Komposition mit zwölf Navigationszielen. Organisation und kanonische Metadaten über bestehende Hilfsfunktionen. |
| Hero und Services | Monochrome Kamera-Komposition und großformatige Filmkarten an V3-Texte anpassen. |
| Projekte und Bewertungen | Kuratierte Projektfahrt im Original-Layout. Referenzfälle, Archivarbeiten und Originalbewertungen folgen ihren jeweiligen Freigaben. |
| Vergleich | Zwei SVG-Kurven mit unterschiedlichen Linienmustern, statisches Endbild bei reduzierter Bewegung. Zwei Verpackungen mit identischem Ring. |
| Redaktion | Eigene V3-Seitenkennung neben bisherigen Datensätzen. Bestehende Revisionen, Authentifizierung, Vorschau, Medienauswahl und Publikation verwenden. |
| Unterschied | Die ursprüngliche Filmstudie zeigt die strategischen Fragen neben den drei Kamerabildern. Auf kleinen Bildschirmen folgen Bilder und Fragen im Lesefluss. |
| Ablauf | Vier Schritte mit bestehender Scroll-Inszenierung, Mobilansicht im Lesefluss. |
| Kontakt | Bestehende serverseitige Validierung und SMTP-Zustellung erweitern. |
| URLs | Kurze Leistungs-URLs als Aliasse, kanonische Detailrouten erhalten. Bestehender Migrationsplan unter `docs/strategy/redirect-plan.csv`. |

## Messplan

Kontakt-, Leistungs-, Projekt- und Mail-/Telefonklicks lassen sich über Linkziele und Abschnitts-ID zuordnen. Formularstart am ersten ausgefüllten Feld zählen, Erfolg erst nach bestätigter Zustellung. Ein späterer freigegebener Analytics-Anschluss darf weder Freitext noch Kontaktdaten als Eventparameter übertragen. Qualifizierte Anfragen und Vertragsabschlüsse erfordern eine interne Zuordnung durch Vertrieb oder CRM.

## Redaktion und Speicherung

Die V3-Seite wird über `/redaktion/?eintrag=pages%2Fhome-v3` bearbeitet. Die vorhandene SQLite-Installation hält Daten und Uploads dauerhaft vor. Die separate Vercel-Kundendemo verwendet einen temporären, besucherbezogenen Speicher mit bis zu acht Stunden Laufzeit und einem Uploadlimit von 4 MiB je Datei. Produktive Medien benötigen den bestehenden persistenten Studio-Server oder einen ausdrücklich eingerichteten Nachfolger.
