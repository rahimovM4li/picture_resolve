# Homepage V3 · Arbeitsstand

## Aktueller Stand der Startseite

Die normale Startseite unter `/` verbindet die zwölf V3-Kapitel mit der bestehenden Kamera- und Filmgestaltung. Der Kamera-Hero, die Wortmasken, die großen Filmkarten, die Projektfahrt, die Filmstudie und die vier animierten Prozessstufen tragen die neuen Inhalte.

Die Redaktion pflegt die Texte unter **Startseite**. Die Auswahl der Archivfilme und die Szenen der Filmstudie stammen weiter aus **Projektarchiv und Filmstudie**. Die private Vorschau folgt demselben Layout.

## V3-Umsetzungsstand vom 30. November 2026

1. Alle 14 PDF-Seiten gerendert, gelesen und mit den extrahierten Textblöcken abgeglichen. Die Seiten 7 und 8 bilden ein Vergleichskapitel.
2. Bestehende Homepage, Medien, Navigation, CTA-Animation, SQLite-Redaktion, Demo-Modus, Portfolio und Anfragezustellung untersucht. Vorher-Bilder für Mobil und Desktop gesichert.
3. Anforderungen, [Textinventar](content-inventory.md), Medienbedarf und [Umsetzungskarte](implementation-map.md) erstellt. OpenSpec-Änderung vor der Umsetzung strikt validiert.
4. V3-Seitendatensatz, Freigaberegeln und zwölf redaktionelle Kapitel integriert. Der bisherige Datensatz liefert Archivkuratur, Filmstudie und Partnergrafik. SQLite speichert vor der V3-Initialisierung den vorhandenen Startseitenstand einschließlich Entwurf und Live-Fassung unter `home-v3:legacy-backup`.
5. Zwölf Abschnitte umgesetzt. Kamera, Studiofilm, Filmkarten und Vier-Schritte-Ablauf weiterverwendet. Zwei Vergleichserlebnisse, FAQ und Anfrageformular ergänzt.
6. Statistiken in der Originalquelle geprüft. Die Textprüfung deckt 107 Blöcke ab. Responsive Erprobung und visuelle Überarbeitung abgeschlossen.
7. Produktionsbuild, Lint, Typprüfung, strikte OpenSpec-Prüfung und Browserprüfungen sind im Testbericht dokumentiert.
8. Kundenseitige [Freigaben](client-approval-checklist.md) und Produktivzustellung bleiben vor dem Launch ausstehend.

[Testergebnisse und Vergleichsbilder](test-report.md) · [Textprüfung](content-verification.md)
