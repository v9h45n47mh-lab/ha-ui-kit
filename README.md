# HA UI Kit

Gemeinsamer UI-Baukasten für unsere Home-Assistant-Integrationen. **Version 1.18.0**, visuelle Hauptvorlage: **Shutter Manager 1.5.2**.

Der Baukasten legt Symbole, Farben, Schriftgrößen, Abstände, Navigation, kompakte Einstellungszeilen, Buttons, Schalter, Eingaben und Dialoge zentral fest. Jede Integration liefert dieselbe fest eingebundene Version mit. Es gibt keine zusätzliche HA-Integration, keinen CDN-Aufruf und keine Laufzeitabhängigkeit von diesem Repository.

## Enthalten

- HA-Theme-Variablen einschließlich dunkler Themes; neutrale und ausgewählte Einstellungen in den Originalfarben.
- Original-SVGs aus Shutter Manager, einschließlich Zahnrad, Bearbeiten, Löschen, Kopieren, Sonnenaufgang und Sonnenuntergang.
- Kompakte einklappbare Bereiche, Navigation mit Hilfe/Einstellungen rechts und Zeilen mit einheitlichen Aktionssymbolen.
- Formulare, Filter, Schalter, Versionsanzeige und native modale Dialoge mit Tastatur- und Fokusverhalten.
- `programAddButton()` für „+ Programm“ und `programOrderButtons()` für die Sortierpfeile ↑ / ↓ nach Shutter Manager; Pfeile in der HA-Akzentfarbe (standardmäßig Hellblau).
- Gefüllte Primärbuttons, transparente Text-/Plusbuttons (z. B. „Hausarbeit“), Speichern, Abbrechen, Löschen, Symbolbuttons und deaktivierte Speicherzustände.
- Durchsuchbare Einzel-/Mehrfachauswahl, gesperrte Einträge, Bereiche, Checkboxen, Wochentage, Zahlen mit Schnellwerten, Textbereiche, Links und gruppierte Dropdowns.
- Prozent-/Positionsregler, unveränderte Werte, Kelvinregler und Farbrad mit Maus-, Touch- und Tastaturbedienung.
- Zeitfenster, Saison ohne Jahreszahl, Datumsbereiche und Wiederholung mit monatlichen Mustern und abwechselnden Personen.
- Quadratische Kontokacheln: `accountTile` / `accountTiles`, zwei gleich breite Spalten auch mobil, Name oben links und großer mittiger Wert.
- Programmgruppen, Programm-/Aktionszeilen, Aktionseditoren, Messwerte, Status, Zähler, Verlauf, Monatsgruppen und Statistiktabellen.
- Wochenkalender, Datumsnavigation, Tagesaufgaben, Erledigungscheckboxen, Sprachwahl, Sicherungsimport/-export, Hilfeseiten und Panel-Kopfbereich.
- Hinweise, Formularfehler, Leer-/Ladezustände, Bestätigungsdialoge und Gartenarbeits-Fotos mit lokaler Verkleinerung, Vorschau und Großansicht; optionale Wisch-/Aktualisierungsgesten.
- Handyansicht bis 600 px, umbrechende lange Namen, optional nur am Desktop sichtbare Aktionen.
- Eigenständiges ES-Modul, lesbare CSS-Datei, Versions-/Prüfsummenmanifest und Kopierwerkzeug.
- Interaktive [Beispielkarte](examples/index.html), Integrationsanleitung und automatisierte Prüfungen.

Alle Objekte, ihre Herkunft und Ereignisse: [Bausteinkatalog](docs/COMPONENTS.md). Bei mehreren Vorlagen gilt **Shutter → Light → Essensplaner → Haushalt → Spülmaschine → Access Manager**. Einmalige Objekte stammen aus ihrer jeweiligen Implementierung; Fotos aus Gartenarbeit. Der Baukasten übernimmt Darstellung und lokale Bedienung; Berechtigungen, Speicherung und Automationen bleiben in den Integrationen.

## In eine Integration übernehmen

Den gewünschten Release dieses Repositories lokal auschecken. Anschließend:

```sh
node scripts/vendor.mjs --target /pfad/zur/integration/custom_components/DOMAIN/frontend
node scripts/vendor.mjs --target /pfad/zur/integration/custom_components/DOMAIN/frontend --check
```

Das kopiert die Versionsdateien nach `frontend/family-ui/1.18.0/` und schreibt `frontend/family-ui.lock.json`. Die Karte importiert lokal:

```js
import {UI_CSS, UI_VERSION, navigation, row, iconButton, bindUI} from './family-ui/1.18.0/family-ui.js';
```

Die Stile gelten innerhalb des **ShadowRoot der Karte**. Details, Einbindung der Ereignisse und Backend-Auslieferung: [INTEGRATION.md](docs/INTEGRATION.md).

## Vorschau und Entwicklung

`preview.html` zeigt die kompakte Beispielkarte, `gallery.html` den vollständigen interaktiven Bausteinkatalog einschließlich beider Plusbuttons. Beide Dateien können direkt per Doppelklick geöffnet werden und enthalten alle benötigten Stile, Symbole und Skripte. Für die Entwicklung stehen zusätzlich modulare Beispiele bereit:

```sh
npm run build
npm test
npm run check
python -m http.server 8080
```

Im Browser `http://localhost:8080/examples/` oder `http://localhost:8080/examples/gallery.html` öffnen. Dort lassen sich die Bausteine und das helle/dunkle Theme ausprobieren. Beide Beispiele arbeiten ausschließlich mit lokalen Beispieldaten.

Für Browserprüfungen:

```sh
npm ci
npx playwright install chromium
npm run test:browser
```

Optional `CHROMIUM_PATH` setzen, um ein vorhandenes Chromium zu verwenden. Tests prüfen 375, 390, 430 und 1100 px, Themes, Tastatur, Dialogfokus, mehrere unabhängig eingebundene Karten und die Interaktionen des Katalogs einschließlich Dateiauswahl. Die Bilder landen in `test-results/`.

## Verbindlicher Layoutstandard

Die genaue Zuordnung steht in [DESIGN_STANDARD.md](docs/DESIGN_STANDARD.md). Änderungen an gemeinsamen Elementen erfolgen hier und werden anschließend als neue, fest gebundene UI-Version in die betroffenen Integrationen übernommen. Bestehende Integrationen verwenden den Baukasten **erst nach ihrer jeweiligen Umstellung**; ein Update dieses Repositories allein ändert sie nicht. Der Stand der Übernahme ist in [ADOPTION.md](docs/ADOPTION.md) dokumentiert.

Die SVG- und Layoutvorlage ist mit Version, Commit und Datei in [PROVENANCE.json](docs/PROVENANCE.json) festgehalten. Lizenz: [MIT](LICENSE).

## Musicplayer ab 1.5.2

`musicPlayerHeader`, `musicTransport`, `musicFavoriteTile`, `musicArtwork` und `musicActionButton` bilden den gemeinsamen Player. Zusätzlich zu `UI_CSS` wird unverändertes `MUSIC_PLAYER_CSS` innerhalb desselben ShadowRoot eingebunden. [Interaktives Beispiel](../examples/music-player.html).

Das Box-Dropdown steht links, ist 190 px breit und hat nur eine zugängliche, visuell versteckte Beschriftung; rechts steht das gemeinsame Zahnrad. Player-Tasten sind auch beim Hover kreisrund (48 × 48 px, Play/Pause 56 × 56 px). Favoritenkacheln zeigen ausschließlich Symbole oder Cover; `aria-label` und Tooltip erhalten den Namen. Schrift, Farben, Größen und Abstände stammen vollständig aus dem Kit. Der Host liefert Inhalte und entscheidet, welche Tasten und Einstellungen verfügbar sind.

`rangeControl({max:50, ...})` nutzt weiterhin die gesamte Reglerbreite: 0 links, 25 in der Mitte, 50 rechts. Die Obergrenze ist eine fachliche Entscheidung des Hosts. Musikdialoge übernehmen die vorhandene mobile Player-Anordnung zentral; normale Kit-Dialoge und bestehende Integrationen ändern sich nicht. Keine lokale CSS-Kopie oder Überschreibung dieser Komponenten verwenden.


Wetterdarstellung ab **1.10.0**: originale lokale SVG-Wettermotive sowie gemeinsame 3-Stunden-Spalten mit großen Temperaturen und Messsymbolen; in der [Galerie](gallery.html) und im [Bausteinkatalog](docs/COMPONENTS.md).


Ab 1.11.0 stellt `weatherList` Zeiträume und aktuelle Messwerte untereinander dar. Die Anordnung richtet sich nach der Kartenbreite; es entsteht keine zusätzliche horizontale Scrollfläche.


Ab 1.12.0 können Wetterzeilen mit dem gemeinsamen Faltpfeil eigene Stundenwerte zeigen. Die Messspalten bleiben dabei ausgerichtet; die Integration liefert die Daten und merkt die Faltzustände.


Ab 1.13.0 steht `radarMap` mit `updateRadarMap` für Radarbild-Ebenen, Standortmarker, Zoom und Zeitnavigation bereit. Die kontrollierte Aktualisierung erhält Regler, Fokus und Pointer-Capture. Alle Datenabrufe und Abspielzeiten bleiben beim Host. Neue Symbole: Wetter, Warnung, Radar, Wind.


Ab 1.14.0 entstehen reduzierte Radar-Hintergründe und Legenden lokal mit `radarBackground` und `radarLegend`. `RADAR_SCALE` sowie `radar-scale.json` halten die Darstellung mit dem serverseitigen Renderer identisch.

Ab 1.15.0 bleibt die Radar-Karte weiß; stärkere Niederschläge erscheinen in dunklerem Blau.

Ab 1.16.0: Vorschauauswahl für 1 oder 12 Stunden, Kennzeichnung von Modellvorhersagen und `bindRadarGestures` für Zwei-Finger-Zoom um die Kartenmitte.

Ab 1.16.1 zeigt die Radar-Galerie eine durchgehende Zwölf-Stunden-Zeitleiste ohne Auswahlbuttons: erste Stunde 5-Minuten-Schritte, danach 30-Minuten-Schritte.

Ab 1.17.0: `datePickerNavigation`, `comparisonTable` und optionale unsichtbare Eingabebeschriftungen. Die Vergleichstabelle richtet Alt/Neu auf schmalen Karten unter einem gemeinsamen Feldnamen aus.


## Essensbeteiligung ab 1.18.0

`meal` und `meal-off` sind gemeinsame 20-px-Bestecksymbole in unveränderten Symbolbuttons mit mindestens 40 × 40 px Bedienfläche. `iconButton({…, pressed: true})` meldet den Umschaltzustand per `aria-pressed`; ohne diese Option bleibt die bisherige Ausgabe erhalten. Beschriftung und Aktion bestimmt die Integration.

`weekCalendar` akzeptiert optional `count` (Standard 7) und `readOnly` (Standard false). `entries` können für ungeplante Tage Hinweise/Aktionen enthalten; nur ein nichtleerer Titel gilt als geplanter Eintrag. `description` und `detail` sind getrennte, escapte Textzeilen. `actions: ""` unterdrückt die Standardaktion. `readOnly` entfernt alle Kalenderaktionen, lässt aber Rezeptlinks bestehen. Fachliche Beteiligung und Berechtigungen liegen im Host.
