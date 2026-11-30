# Lokale Abnahme · 30. November 2026

Geprüft mit Node 22.20, Next.js 16.4.5, Chrome und Playwright im vorhandenen Projekt. Lokale Arbeitsvorschau auf Port 4281. Der isolierte Produktionsbuild für Besucherprüfungen lief auf Port 4408. Das Testpostfach war ausschließlich per Loopback erreichbar.

| Prüfung | Beobachtung |
|---|---|
| Produktionsbuild | `npm run build` erfolgreich. Homepage und Unterseiten werden serverseitig ausgeliefert. |
| Typen, Lint, Spezifikation | `npm run typecheck`, `npm run lint` und `openspec validate homepage-v3-client-briefing --strict` erfolgreich. |
| Playwright | 91 Tests im Hauptlauf bestanden. Die sieben dort bedingt übersprungenen Redaktionstests (fünf) und Kundendemo-Tests (zwei) liefen separat mit den vorgesehenen Konten erfolgreich. Die erneute Prüfung im isolierten Datenspeicher enthielt zusätzlich die zwei bereits im Hauptlauf bestandenen SQLite-Tests. |
| Redaktion | V3-Texte, Titel, CTA, Marketingvergleich, FAQ hinzufügen/sortieren/entfernen, Prozess, Projekt, Upload und Alttext bearbeitet. Entwurf, private Vorschau, Veröffentlichung, erneutes Laden und Wiederherstellung geprüft. Vorherigen Datensatz und Sicherung verglichen, Testmedien entfernt. |
| Bestandsfunktionen | Navigation, Mobilmenü, Filmplayer mit Fokuswiederherstellung, Archiv und Projektseiten, kanonische Leistungsseiten und kurze Aliasse, Kontakt, Sitemap, Weiterleitungen, 404, geschützte Redaktion und Kundendemo getestet. |
| Anfrage | Pflichtfelder und korrigierbare Fehler, Netzfehler, SMTP-Ablehnung, Wiederholung und Schutz gegen Doppelversand geprüft. Drei echte Zustellungen an das lokale Testpostfach anhand ihres Eingangs kontrolliert. |
| Motion und Bedienung | Kamera-Parallaxe, maskierte Filmkarten mit Neigung, horizontale Projektfahrt vorwärts und rückwärts, Tastaturfokus auf allen fünf Karten, vier animierte Prozessstufen und statische Ansicht bei reduzierter Bewegung. Automatisierte WCAG-Prüfungen auf den öffentlichen Routen bestanden. |
| Darstellungsprüfung | 360, 390, 768, 1024, 1440, 1920 px. Pro Breite zwölf Kapitel, null horizontaler Seitenüberlauf, null Browserfehler und null fehlerhafte HTTP-Antworten im Screenshotlauf. |
| Visuelle Regression | Vier neue Hero-Vergleichsbilder angelegt und in einem separaten Lauf gegen die Baselines geprüft. Alle fünf vorhandenen visuellen Tests bestanden. |
| Texttreue | 107 PDF-Textblöcke im serverseitigen HTML gefunden. Beim zweiten Vergleich waren nur Großschreibung, Versal-ß und Weißraum normalisiert. Satzzeichen, Wörter und Wortreihenfolge innerhalb jedes Textblocks blieben erhalten. |

## Lokale Leistungsmessung

Ungebremstes Loopback-Netzwerk, frische Chrome-Kontexte und zwei tatsächliche Interaktionen pro Breite. Die Messung erfasste LCP, Layoutverschiebungen und die längste Event-Timing-Dauer für einen FAQ-Klick und die Tastaturbedienung des Reglers.

| Breite | LCP | Summe der beobachteten Layoutverschiebungen ohne Nutzereingabe | Längste beobachtete Interaktion |
|---|---:|---:|---:|
| 390 px | 468 ms | 0,00007 | 24 ms |
| 1440 px | 664 ms | 0 | 40 ms |

Ein belastbarer Feld-INP oder Aussagen über mobile Netze und Endgeräte erfordern Produktionsdaten.

## Mobile Lesefassung

Bei 390 × 844 Pixeln sank die gemessene Gesamthöhe der zwölf Kapitel in der lokalen Entwurfsansicht von rund 19.040 auf 14.490 Pixel. Gemessen wurde mit geschlossenen Zusatztexten und reduzierter Bewegung. Die Filmleistungen lassen sich per Wischgeste oder Direktwahl wechseln. Der Nachfrageweg der zweiten Karte, die Tastaturbedienung der aufklappbaren Texte, der Wechsel zur Desktopansicht und die Einstellung für reduzierte Bewegung wurden im Browser geprüft. Alle 107 PDF-Textblöcke sind im serverseitigen HTML enthalten. [Mobile Bildschirmaufnahme](screenshots/mobile-lesefluss.mp4)

## Bilder und Bewegung

Der [kurze Bildschirmmitschnitt](screenshots/startseite-in-bewegung.mp4) zeigt die tatsächlichen Animationen der integrierten Startseite im lokalen Produktionsbuild.

Die [Vorher-Aufnahme am Desktop](screenshots/before-1440.jpg) und die [mobile Vorher-Aufnahme](screenshots/before-390.jpg) stammen aus dem bestehenden lokalen Stand. Vollständige Nachher-Aufnahmen liegen für [360](screenshots/after-360.jpg), [390](screenshots/after-390.jpg), [768](screenshots/after-768.jpg), [1024](screenshots/after-1024.jpg), [1440](screenshots/after-1440.jpg) und [1920 Pixel](screenshots/after-1920.jpg) vor. Alle zwölf Kapitel wurden zusätzlich einzeln bei 390 und 1440 Pixeln aufgenommen.

Produktive Zustellung, Veröffentlichung und reale Nutzungsdaten sind offen. Die [Freigabeliste](client-approval-checklist.md) enthält die fachlichen Voraussetzungen.
