# Integration in eine bestehende HA-Karte

## Dateien und Auslieferung

`scripts/vendor.mjs --target …/frontend` kopiert eine feste Version mit Lizenz und Manifest. Die Integration liefert den **gesamten** Frontendordner inklusive Unterverzeichnissen aus. Beispiel: Wenn die Kartenressource unter `/DOMAIN/card.js` liegt, muss auch `/DOMAIN/family-ui/1.2.2/family-ui.js` mit JavaScript-MIME-Type erreichbar sein. Nur eine einzelne registrierte JS-Datei reicht für den relativen Modulimport nicht. Die konkrete StaticPathConfig-Registrierung der jeweiligen Integration prüfen und bei der Umstellung anpassen.

Die JS-Datei enthält CSS und SVGs bereits vollständig. Die zusätzliche CSS-Datei muss nicht extra geladen werden. Es werden weder npm-Pakete noch weitere HA-Integrationen auf dem HA-System benötigt.

## Minimale Karte

```js
import {UI_CSS, UI_VERSION, navigation, section, row, iconButton, bindUI} from './family-ui/1.2.2/family-ui.js';

class ExampleCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this.page = 'overview';
  }
  setConfig(config) { this.config = config; }
  set hass(hass) { this._hass = hass; /* Werte aktualisieren, offene Eingaben erhalten. */ }
  connectedCallback() {
    this.unbind ||= bindUI(this.shadowRoot, ({action, data}) => {
      if (action === 'navigate') { this.page = data.page; this.render(); }
      if (action === 'edit') this.openExistingEditor(data.id);
    });
    this.render();
  }
  disconnectedCallback() { this.unbind?.(); this.unbind = null; }
  openExistingEditor(id) { /* Vorhandenen fachlichen Editor für id öffnen. */ }
  render() {
    this.shadowRoot.innerHTML = `<style>${UI_CSS}</style><ha-card>
      ${navigation({label:'Beispiel',items:[{id:'overview',label:'Übersicht'}],active:this.page,help:false})}
      <main>${this.page === 'settings'
        ? section({id:'devices',title:'Geräte',content:row({title:'Wohnzimmer',trailing:iconButton({icon:'edit',label:'Bearbeiten',action:'edit',data:{id:'living'}})})})
        : '<p>Vorhandenen Inhalt hier einsetzen.</p>'}</main>
    </ha-card>`;
  }
}
customElements.define('example-card', ExampleCard);
```

Ein vollständiges lauffähiges Beispiel steht unter `examples/`. Bei produktiven Karten den bestehenden `ha-card`-Host und offene Editoren beibehalten, wenn dies für asynchrone HA-Slots, Scrollposition und Eingaben notwendig ist. Die minimale Karte veranschaulicht den Import, ersetzt keine vorhandene Zustandsverwaltung.

## Komponenten und Ereignisse

| Export | Zweck |
| --- | --- |
| `UI_CSS`, `UI_VERSION` | Gemeinsam erzeugte Stile und feste Layoutversion |
| `icon(name)` / `ICON_NAMES` | Zentrales SVG-Register; unbekannte Namen sind Fehler |
| `button`, `iconButton` | Text-/Primär-/Gefahrbutton oder beschrifteter Symbolbutton |
| `programAddButton` | Originaler „+ Programm“-Textbutton; Standardaktion `new-program` |
| `programOrderButtons` | Originale ↑/↓-Pfeile in Akzentfarbe; Standardaktion `move-program`, `data.program` und `data.direction` |
| `navigation` | Kopfzeile mit optionaler Hilfe und Einstellungen; Callback `navigate`, `data.page` |
| `section` | Einklappbarer Einstellungsbereich mit eindeutigem `id` und optionaler rechter Aktion |
| `row` | Kompakte Zeile mit Titel, Zusatztext und rechten Bedienelementen |
| `toggle` | Kontrollierter Schalter; Callback enthält vorgeschlagenen neuen Wert `checked` |
| `filterButton` | Kontrollierter Filter mit `aria-pressed` |
| `field`, `selectField` | Beschriftete native Eingabefelder |
| `dialog` | Native `<dialog>`-Struktur; mit `showModal()` öffnen |
| `notice`, `versionInfo` | Status-/Fehlermeldung und Versionszeile |
| `escapeHtml` | Escaping für Text-/Attributwerte in eigenem Markup |
| `bindUI(root, callback)` | Delegation für Aktionen; steuert Einklappen und Dialog-Schließen; gibt Cleanup-Funktion zurück |

Aktionen erhalten `{action, data, checked, element, originalEvent}`. Die Funktionen erzeugen `type="button"`. Native Tastaturbedienung funktioniert mit Enter/Leertaste. Der Baukasten sendet keine HA-Aufrufe. Schalter/Filter ändern ihren fachlichen Wert erst, wenn die Integration die Aktion verarbeitet hat; Fehler und fehlende Berechtigungen müssen dort behandelt werden.

`content`, `trailing` und `actions` akzeptieren **vertrauenswürdiges Markup aus dem eigenen Programmcode**. Nutzereingaben, Entitätsnamen und sonstige externe Werte immer als Textparameter übergeben oder mit `escapeHtml` escapen. `data`-Schlüssel erlauben nur einfache Kleinbuchstaben/Ziffern/Bindestriche; `data.action` ist reserviert.

Die eingebauten Bezeichnungen sind deutsch. `navigation` erlaubt `settingsLabel`/`helpLabel`, `dialog` erlaubt `closeLabel`, `versionInfo` erlaubt `label`/`backendLabel`. Alle fachlichen Bezeichnungen übersetzt die Integration selbst.

## Programm-Aktionen ab 1.1.0

```js
programAddButton(); // + Programm, keine separate SVG-Grafik
programAddButton({label:'Program',action:'new-program'}); // + Program
programOrderButtons({programId:program.id,index,count:group.programs.length});
```

`index` ist nullbasiert und bezieht sich wie `count` auf die tatsächlich sortierbare Gruppe. Am Anfang ist ↑ deaktiviert, am Ende ↓; bei einem einzelnen Eintrag sind beide deaktiviert. Mit `disabled:true` wird die gesamte Gruppe gesperrt. `desktopOnly` ist standardmäßig `true`, `upLabel`/`downLabel` erlauben übersetzte Beschriftungen. Beispiel für Englisch: `{upLabel:'Move up',downLabel:'Move down'}`.

`bindUI` reicht die Aktionen an die Integration durch. Die Integration prüft wie bisher Berechtigung und Zielposition, speichert die neue Reihenfolge und aktualisiert anschließend die Ansicht. Beispiel: `action === 'move-program'`, `data.program` als Programm-ID und `data.direction` als `up` oder `down`. Die mitgelieferte Beispielkarte zeigt diese kontrollierte Sortierung mit zwei lokalen Einträgen. Die Funktionslogik produktiver Integrationen bleibt deren Aufgabe.

Bei der Übernahme vorhandene „+ Programm“-Buttons und Sortierpfeile durch diese Funktionen ersetzen. Nur ein Update des Modulimports ersetzt individuell programmiertes Markup noch nicht.

## Zusätzliche Objekte ab 1.2.1

[COMPONENTS.md](COMPONENTS.md) enthält die vollständige Zuordnung von Exporten, Vorlagen, Parametern und Ereignissen. `gallery.html` zeigt alle Objektfamilien; `examples/gallery.js` enthält ihre gemeinsame Verwendung. `bindUI` aktiviert auch die neuen Bedienelemente. `bindObjects` ist nur für Hosts gedacht, die die allgemeinen Buttons separat behandeln; beide nicht gleichzeitig an denselben Root binden.

Neue Werte werden als `value` geliefert; komplexe Eingaben zusätzlich mit `valid`, Regler mit `phase: 'input' | 'change'`. Der Callback kann vor dem Speichern den vorhandenen Backend-Validator und die Berechtigungsprüfung aufrufen. Suche, Ausklappen und lokale Eingabe arbeiten unmittelbar im DOM; erst die Integration übernimmt den vorgeschlagenen fachlichen Wert. Beim Aktualisieren aus HA offene Eingaben bewahren und bei abgelehnten Änderungen den gespeicherten Wert wieder rendern.

Die beiden Plusbuttons sind eigenständige Varianten:

```js
programAddButton(); // gefüllt, originales Textplus: + Programm
button({label:'Hausarbeit',icon:'add',action:'new-task'}); // transparent, Plus-SVG
```

Sicherungen liefern geparstes JSON, noch kein geprüftes oder gespeichertes Integrationsschema. Fotoauswahl liefert ein lokal verkleinertes JPEG als Data-URL; Speicherung und Freigaben liegen beim Host. `confirmDialog` bestätigt nur eine UI-Aktion. Wisch-/Aktualisierungsgesten sind optional über `bindGestures` einzubinden und beim Entfernen separat zu lösen. Terminberechnung, Wiederholungsinstanzen, Statistiksummen und Datumsnavigation berechnet weiterhin die Integration.

## Neue UI-Version übernehmen

1. Gewünschten Baukasten-Release auschecken, `npm run check` und `npm test` ausführen.
2. Kopierwerkzeug im Integrationsrepository ausführen. Alte Versionen werden nicht gelöscht. Geänderte Dateien derselben Version werden nicht still überschrieben.
3. Modulimport auf die neue Versionsadresse ändern. Unterschiedliche URL-Pfade verhindern, dass eine neue Karte versehentlich einen alten UI-Modulcache verwendet.
4. Karten-/Integrationsversion und Ressourcen-Cachekennung nach dem bestehenden Releaseverfahren erhöhen.
5. `vendor.mjs … --check`, Funktionsprüfungen und mobile Sichtprüfung durchführen. Eine veränderte Versionszeile allein zählt nicht als Umstellung.
6. Integration eigenständig veröffentlichen und `ADOPTION.md` mit der tatsächlich übernommenen Version aktualisieren.

Ein Rollback stellt die alte Integrationsversion samt Import und Lock-Datei wieder her. Alle benötigten Dateien liegen lokal bei der Integration.

## Schalter ohne sichtbaren Doppeltext ab 1.2.1

`toggle({label, action, iconOnly:true})` zeigt nur den Schalter. Die Beschriftung bleibt als `aria-label` für assistive Technik erhalten. `programRow` verwendet diese Variante automatisch; normale beschriftete Schalter bleiben unverändert.

## Bündige Programmtexte ab 1.2.2

`programRow` richtet Programmnamen und Metadaten (Wochentage, Zeiten) bei 28 px Einzug aus. Der gemeinsame 8-px-Abstand zum 20-px-Aufklapppfeil genügt; der allgemeine zusätzliche Icon-Text-Abstand wird für den Programmtitel aufgehoben. Andere Buttons behalten ihren bisherigen Symbolabstand. Die Korrektur gilt für Desktop und Mobil, auch bei umbrochenen Namen.

Die neue feste Version mit `vendor.mjs` übernehmen und den lokalen Import auf `family-ui/1.2.2/family-ui.js` ändern. Anwendungen mit `programRow` benötigen keine eigene CSS-Korrektur. Funktionen, Ereignisse und gespeicherte Daten bleiben gleich.

## Kontokacheln ab 1.3.0

```js
import {accountTile,accountTiles} from "./family-ui/1.3.0/family-ui.js";
const accounts=accountTiles({content:accountTile({id:"account-max",label:"Maximilian",value:25,unit:"min",status:"Guthaben",state:"success"})});
```

Das feste Raster liefert zwei halbe Breiten, auch mobil. Keine lokale CSS-Kopie ergänzen. Konten, Einheiten, Vorzeichenbedeutung, Detailtexte und Berechtigungen bleiben in der Anwendung.

## Musicplayer ab 1.5.1

`musicPlayerHeader`, `musicTransport`, `musicFavoriteTile`, `musicArtwork` und `musicActionButton` bilden den gemeinsamen Player. Zusätzlich zu `UI_CSS` wird unverändertes `MUSIC_PLAYER_CSS` innerhalb desselben ShadowRoot eingebunden. [Interaktives Beispiel](../examples/music-player.html).

Das Box-Dropdown steht links, ist 190 px breit und hat nur eine zugängliche, visuell versteckte Beschriftung; rechts steht das gemeinsame Zahnrad. Player-Tasten sind auch beim Hover kreisrund (48 × 48 px, Play/Pause 56 × 56 px). Favoritenkacheln zeigen ausschließlich Symbole oder Cover; `aria-label` und Tooltip erhalten den Namen. Schrift, Farben, Größen und Abstände stammen vollständig aus dem Kit. Der Host liefert Inhalte und entscheidet, welche Tasten und Einstellungen verfügbar sind.

`rangeControl({max:50, ...})` nutzt weiterhin die gesamte Reglerbreite: 0 links, 25 in der Mitte, 50 rechts. Die Obergrenze ist eine fachliche Entscheidung des Hosts. Musikdialoge übernehmen die vorhandene mobile Player-Anordnung zentral; normale Kit-Dialoge und bestehende Integrationen ändern sich nicht. Keine lokale CSS-Kopie oder Überschreibung dieser Komponenten verwenden.

Player-Kopf ab 1.5.1: `speakerSelect.compact:true` verwendet die gemeinsame 150-px-Variante für reine Raumnamen. `hideSpeaker:true` lässt ausschließlich das Zahnrad im Kopf stehen. Rechte und die Anzeige der Box in Einstellungen entscheidet weiterhin der Host.


## One-execution schedule controls (1.5.1)

Use `button({label:'Skip',icon:'skip-once',compact:true,action:'skip'})` for a narrow text/icon control. Compact buttons retain the shared font and theme colors, 16 px icons and a minimum 40 px touch target. Existing buttons keep their default geometry. Use `iconButton({icon:'reschedule',label:'Reschedule once',action:'reschedule'})` for the adjacent one-execution time control. The kit owns only markup and styling; applications validate dates, future times, ownership and execution rights.

Use actionRow({inlineActions:true}) when compact actions must stay side by side. The optional group prevents wrapping and shrinking; titles continue to wrap normally. Default action rows keep their existing behavior.

## Skipped schedule occurrences (1.5.2)

Use `actionRow({skipped:true,inlineActions:true})` for an omitted occurrence. The shared skipped state uses `--disabled-text-color` (fallback `#9e9e9e`) for text only; controls retain normal contrast. Omit redundant skip detail text and use `iconButton({icon:"restore-schedule",label:"Wieder einplanen",…})` instead of the skip icon. Do not change permissions or scheduling logic.

## Kompakte Benutzerzeile ab 1.6.0

```js
userAccessRow({id:user.id,title:user.name,description:"Eingeschränkt",value:roleId,options:roles,enabled:true,toggleAction:"user-activation",toggleLabel:"Family Access für "+user.name});
```

`select[data-user]` sendet native `change`-Ereignisse. Der kontrollierte Schalter meldet `checked` über `bindUI`; der Host übernimmt erst nach seiner Prüfung. Keine lokalen Breiten, Schriftgrößen oder Abstände ergänzen. Administratorzeilen verwenden `admin:true` und enthalten keine Eingaben.


## Sortieren durch Ziehen ab 1.7.0

`orderHandle({id,index,count,action,group,disabled,label,data})` und `programOrderButtons` rendern einen Sortiergriff ohne Pfeilbuttons, auch mobil. `bindUI` bindet die Pointer-/Touch-/Tastatursteuerung automatisch ein. Den Griff etwa 180 ms halten, ziehen und loslassen; Escape oder eine veränderte Liste bricht ab. Am fokussierten Griff sortieren Pfeil auf/ab und Pos1/Ende ebenfalls.

Das kontrollierte Ereignis enthält `data.program`, `data.offset`, `data.fromIndex`, `data.toIndex` und weiterhin `data.direction`. Die Anwendung verschiebt per Entfernen/Einfügen, prüft ihre Rechte und speichert einmal. Keine Berechtigungs-, Speicher- oder Automationslogik im Kit. Bereiche mit gleicher Aktion/Gruppe bleiben getrennt von anderen Programmgruppen. Suchansichten oder während einer Speicherung gesperrte Griffe über `disabled` deaktivieren.


## Datumsgrenzen ab 1.7.1

`dateNavigation` unterstützt optional `previousDisabled`, `nextDisabled` und `todayDisabled`. Die vorhandene Option `disabled` sperrt weiterhin alle drei Aktionen. Beschriftungen und Aktionen bleiben vom Host wählbar; das Kit verändert keine Datums- oder Berechtigungslogik. Für Tagesansichten am heutigen Datum `nextDisabled:true` verwenden. Darstellung, Symbole, Schrift und Abstände bleiben unverändert.


## Messkacheln und Kopfaktionen ab 1.8.0

`accountTile({metrics:[{label,value,unit,description},…]})` zeigt bis zu zwei Messwerte in einer gemeinsamen, automatisch hohen Kachel. Ohne `metrics` bleiben bestehende quadratische Kontokacheln unverändert. Werte und Texte werden escaped; Berechnung und Formatierung erfolgen im Host.

`navigation({actions:[{icon:'refresh',label:'Aktualisieren',action:'reload',disabled:false}]})` ergänzt feste Kopfaktionen neben Hilfe und Einstellungen. Die bestehenden Reiter bleiben horizontal scrollbar. Das Kit enthält nur Darstellung und Ereignisse, keine Lade- oder Speicherlogik.


## Energy displays (1.9.0)

`energyFlow({nodes,flows,animated})` supplies PV/grid/home/battery circles and directed animated paths. The host supplies labels, values and source allocations; `energy-node` carries `data.node`. Battery is optional. The number of moving dots per connection increases with its positive power value in watts. The scale is fixed across connections and tops out at eight dots. `seriesChart({id,title,series,unit,kind,min,max,formatX,formatValue})` supports line and grouped bar charts. Each series has `label`, semantic `role` and `points:[{x,y}]`. Null values break lines. `bindSeriesCharts(root)` enables pointer, touch and keyboard inspection above the plot and returns cleanup. Use roles solar/grid/home/battery/export/charge, HA theme colours, local assets and reduced-motion support. No local style overrides. No calculations, recording, or service calls occur in these components.

`seriesChart` accepts optional `width` (280–1000 SVG units). Hosts should pass their current inner width to retain readable 12 px chart labels on mobile. The plot height stays 264 units; hit testing uses the supplied geometry. Initial inspectors show the most recent interval.

Since 1.9.2, bars are sized to the closest timestamps and placed within the plot. Signed data shows a zero baseline between positive and negative columns. The component keeps the supplied intervals and values at every width.

Since 1.9.3, pass `legendAction` and stable `series[].id` values for a selectable legend. `bindUI` forwards the action with `data.series`. The host updates `series[].hidden` and renders again. Optional `series[].legendValue` is displayed and announced with the toggle. Swatches and bars use the same semantic UI Kit colours.

Set `integerTicks: true` for whole-number ticks on the value axis. `formatValue` still controls individual readings.


## Wettergrafiken und 3-Stunden-Spalten ab 1.10.0

`weatherGraphic({code,isDay,windy,kind,label})` enthält originale lokale SVGs für WMO-Wettercodes, Tag/Nacht und Wind. `kind:'thermometer'` kennzeichnet native Sensormessungen ohne erfundene Bewölkung oder Niederschläge; unbekannte Wetterlagen erhalten ein neutrales Fragezeichen. `WEATHER_GRAPHICS` nennt die verfügbaren Motive. `weatherMetricIcon(name)` liefert gemeinsame Symbole für rain, wind, feels, humidity, pressure, light und temperature.

`weatherStrip({label,items})` zeigt horizontal scrollbar je ein `weatherPeriod` pro Zeitraum. Ein Item enthält `time`, `kind:'actual'|'forecast'`, formatierte `temperature`, `temperatureLabel`, `range`, `condition`, `graphic` und `metrics:[{icon,label,value,detail}]`; optionale numerische `start`/`end` bewahren die Zeitgrenzen. `weatherNow({id,label,temperature,range,metrics})` zeigt aktuelle Messwerte ohne Kontokacheln. Alle Inhalte werden escaped, weder API-Aufrufe noch Aggregationen gehören ins Kit. Fehlende Werte formatiert die Integration als Gedankenstrich.

Quelle: neue Weather-Analysis-Darstellung nach Nutzerreferenz einer Wetterübersicht, keine kopierten Wettergrafiken. Auf ausdrücklichen Wunsch bleiben Messwerte #0277bd und Vorhersagen #000; dafür hat ausschließlich die Wetterlesefläche einen weißen Hintergrund in beiden Themes. Keine lokalen CSS-Abwandlungen. Große Symbole (96 × 80 px) und Temperaturen; Zeitspalten mindestens 172 px, mobil 152 px. Quellen auch mit Text unterscheidbar. Region mit Tastaturfokus, natives horizontales Scrollen/Touch-Wischen, kein automatisches Weiterspringen.


## Vertikale Wetterliste ab 1.11.0

`weatherList({label,items})` nutzt dieselben Daten und originalen Wettersymbole wie `weatherStrip`, ordnet die Zeiträume jedoch untereinander an. Das aktuelle Messergebnis kann als erstes Item mit `time:'Jetzt'`, `kind:'actual'` und optionaler, escaped `id` eingebunden werden; keine zusätzliche Kachel darüber. Ein aufklappbarer Ist-Bereich entsteht über die gemeinsame `section` der Integration. Die Integration entscheidet über den Inhalt und merkt den Faltzustand.

Die Liste scrollt gemeinsam mit der Seite. Desktopzeilen zeigen Zeit, Symbol, Temperatur und Messwerte nebeneinander; bei einer tatsächlichen Kartenbreite bis 620 px erscheinen die Messwerte in zwei Spalten darunter. Container Queries berücksichtigen auch schmale Karten auf großen Bildschirmen. Messwerte blau und Vorhersagen schwarz auf der gemeinsamen weißen Lesefläche. Keine lokale CSS-Kopie ergänzen.


## Stundenwerte in Wetterzeilen ab 1.12.0

Items für `weatherList` können `hours:[{time,temperature,kind,graphic,metrics,…}]`, eine im ShadowRoot eindeutige `detailsId` und optional `expanded:false` enthalten. Der Zeitbereich wird zum gemeinsamen, per Maus, Touch, Enter und Leertaste bedienbaren Faltbutton. `bindUI` steuert `aria-expanded` und die Sichtbarkeit, analog zu `section`. Die Integration speichert und restauriert die Faltzustände anhand stabiler IDs; beim laufenden Forecast dazu den ursprünglichen 3-Stunden-Beginn verwenden.

Die Stundenwerte sind kompakter und dezent hinterlegt. Ihre Temperatur- und Messspalten bleiben an den übergeordneten Zeilen ausgerichtet. `fui-weather-hour` und `data-weather-hour-kind` kennzeichnen Stunden, `fui-weather-period` und `data-weather-kind` weiterhin die übergeordneten Zeiträume. Die Integration liefert echte Stundenwerte und fehlende Werte als Gedankenstrich; das Kit teilt keine 3-Stunden-Werte auf und führt weder Datenabfragen noch Speicherzugriffe aus. Ohne `hours` erscheint kein zusätzlicher Button.


## Regenradar · 1.13.0

`radarMap({frames,index,baseImage,radarImage,legendImage,playing,busy,error,now,timezone,zoom})`: Frames enthalten Unix-Sekunden `time` und `kind` (`observation`/`prediction`). Auf `radar-*`-Aktionen reagieren; den nativen Zeitregler per `input` bedienen. Bilder nur aus vertrauenswürdigen Quellen. Netzwerk und Abspielen steuert die Integration.


## Lokale Radar-Grafiken · 1.14.0

Radar: `radarBackground` akzeptiert projizierte 512×512-Pixelkoordinaten; `kind` ist river/border. Die Integration liefert echte geografische Geometrien und höchstens vier Ortsnamen. Das Ergebnis wird als `baseImage` an `radarMap`/`updateRadarMap` übergeben, `radarLegend()` als `legendImage`. Die Datenerzeugung und Georeferenzierung bleiben im Host. `radar-scale.json` wird unverändert mit ausgeliefert und darf serverseitig zum Einfärben verwendet werden.

Mit `markerLabel` lässt sich die zugängliche Beschriftung für einen genauen Standort oder einen gekennzeichneten Ersatzort setzen.

## Blaue Radar-Skala · 1.15.0

`radarBackground` verwendet immer Weiß, auch im dunklen Theme. Die gemeinsame Skala ordnet steigenden Niederschlagswerten zunehmend dunkleres Blau zu. `radar-scale.json` und `radarLegend()` müssen gemeinsam mit der Version übernommen werden; keine zusätzliche Transparenz auf das Niederschlagsbild anwenden.

## Erweiterte Radarvorschau · 1.16.0

`radarMap` und `updateRadarMap` akzeptieren `horizon` (1/12) und `horizonChoices` für die gemeinsame Vorschauauswahl. `radar-horizon` liefert `data-hours`. Frames mit `kind: model` sind als Modellvorhersage gekennzeichnet. Netzwerk, Zeitraster und Quellen bleiben im Host. `bindRadarGestures(root,onZoom,onActive)` bindet Zwei-Finger-Gesten, liefert ganze Zoomschritte und eine Aufräumfunktion. Während der Geste bleibt die Standortmitte fest. Ein Finger darf die Seite scrollen.

Ab 1.16.1 wird die durchgehende Radarvorschau mit `horizon:12` und `horizonChoices:false` dargestellt. Die ersten 60 Minuten verwenden 5-Minuten-Schritte, danach 30-Minuten-Schritte. Eine Zeitmarke bei +1 Stunde und der gemeinsame Hinweis erklären den automatischen Übergang.

## Berichtsnavigation und Vergleich ab 1.17.0

Für eine Datumsauswahl zwischen Tagespfeilen `datePickerNavigation` verwenden. Keine sichtbare Beschriftung oder lokale Abstandsüberschreibung ergänzen. `comparisonTable` richtet Alt-/Neu-Werte gemeinsam aus und passt sich der tatsächlichen Containerbreite an. Datenvergleich, Datumsberechnung und HA-Dienste bleiben im Host.


## Essensbeteiligung ab 1.18.0

`meal` und `meal-off` sind gemeinsame 20-px-Bestecksymbole in unveränderten Symbolbuttons mit mindestens 40 × 40 px Bedienfläche. `iconButton({…, pressed: true})` meldet den Umschaltzustand per `aria-pressed`; ohne diese Option bleibt die bisherige Ausgabe erhalten. Beschriftung und Aktion bestimmt die Integration.

`weekCalendar` akzeptiert optional `count` (Standard 7) und `readOnly` (Standard false). `entries` können für ungeplante Tage Hinweise/Aktionen enthalten; nur ein nichtleerer Titel gilt als geplanter Eintrag. `description` und `detail` sind getrennte, escapte Textzeilen. `actions: ""` unterdrückt die Standardaktion. `readOnly` entfernt alle Kalenderaktionen, lässt aber Rezeptlinks bestehen. Fachliche Beteiligung und Berechtigungen liegen im Host.

Das Balkendiagramm `journey-statistics` öffnet die Statistik beobachteter Verbindungen.

Für Countdown-Programme nutzt die Navigation `{id:"timers",label:"Timer",icon:"timer"}`. Start und Stopp verwenden die gemeinsamen Symbolbuttons mit `media-play` und `media-stop`; die Laufzeit- und Geräteverwaltung bleibt in der Integration.

Für vier primäre Tabs kann `navigation({…,compact:true})` die gemeinsame mobile Verdichtung bis 360 px aktivieren.
