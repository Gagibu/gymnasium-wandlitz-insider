# Schulplan – Neubau mit einheitlichem Design

Arbeitsplan für den interaktiven Schulplan (`/schulplan`). Er ist so geschrieben, dass eine neue
Claude-Sitzung ohne Vorwissen direkt weiterarbeiten kann. **Den Fortschritt immer in der Checkliste
(Abschnitt 8) und im Protokoll (Abschnitt 10) nachtragen.**

## 1. Auftrag (vom Nutzer, 05.12.2026)

- Fotos der Flucht- und Rettungspläne sinnvoll benennen und sortieren (erledigt, siehe 2).
- Prüfen, welche Teile der Schule im Schulplan noch fehlen, und alles nachbauen, was sich aus den
  Fotos entnehmen lässt.
- Vorher ein **einheitliches grafisches Konzept** festlegen und **alle bestehenden Räume nach demselben
  Konzept neu bauen**, damit am Ende alles einheitlich aussieht: dickere Außenwände (damit Fenster
  erkennbar sind), sinnvolle Zoom-Stufen (was ist ab welcher Größe sichtbar), einheitliche Treppen,
  Türen mit Aufschlagrichtung, Fenster und Außentüren.
- „Baue wegen mir alles von Grund auf neu“ – Neubau ausdrücklich erlaubt.
- Arbeit über mehrere Sitzungen; eine geplante Aufgabe setzt die Arbeit fort (siehe 9).

## 2. Quellen

Alle Fotos liegen sortiert in `C:\Users\Enduser\Downloads\takeout-1-001\` (Zuordnung alt → neu in
`_Zuordnung.txt`). Dateinamen: `<Gebäude>_<Geschoss>-Ebene<N>_Fluchtplan_<Stand>[_PlanXvY][_Zusatz]`.

| Ordner | Inhalt | wichtigste Datei(en) |
|---|---|---|
| 00_Uebersicht | Lageplan, Etagentafel mit Raumnummern-Bereichen, isometrische Raumnummern-Karte | `Uebersicht_Raumnummern_isometrisch.jpg` (Raumnummern!), `Uebersicht_Etagentafel_Raumnummern.jpg` |
| 01_Haus1 | UG 2011, EG 2012, OG 2011 + 2026 | `Haus1_UG-Ebene1_…_Plan1v2.jpg`, `Haus1_EG-Ebene2_…_Plan1v2.jpg`, `Haus1_OG-Ebene3_…_2026_Plan2v2.jpg` |
| 02_Haus2 | UG 2011, EG 2011 + 2026 (3 Pläne), OG 2011 | `Haus2_EG-Ebene2_…_2026_Plan1v3.jpg`, `…_2026_Plan3v3.jpg` (Sporttrakt-Flur), `Haus2_OG-Ebene3_…_Plan3v3.jpg` / `…_Plan1v3_Foto2.jpg`, `Haus2_UG-Ebene1_…_Foto2.webp` |
| 03_Haus3 | EG (= Ebene 1) 2014 | `Haus3_EG-Ebene1_…_Plan2v2.jpg` |
| 04_Haus4_Feldschule | EG (= Ebene 2) | `Haus4_EG-Ebene2_Fluchtplan.jpg` |
| 05_Haus5 | EG 2026 | `Haus5_EG-Ebene2_Fluchtplan_2026_Plan1v2.jpg`; OG 2026 (Plan 1 und 2) hat der Nutzer im Chat geschickt |
| 06_Sporttrakt_kleine_Turnhalle | EG 2011 + 2026 | `Sporttrakt_EG-Ebene2_Fluchtplan_2026.jpg`, `…_2011_Foto2.jpg` |
| 07_Sporthalle_Neubau | Neubau-Sporthalle 2022 | `Sporthalle-Neubau_EG_Fluchtplan_2022_Foto2.jpg` |
| 08_Erweiterung_2024 | Haus 5 (Erweiterungsbau, SSB, 04.2024) EG Plan 1+2, OG Plan 5 | `Erweiterung_EG_Fluchtplan_2024_Plan2.jpg`, `Erweiterung_OG_Fluchtplan_2024_Plan5.jpg` (je mit Ausschnitten) |
| 09_Verbinder | Verbinder UG (= Ebene 1) 2011 | `Verbinder_UG-Ebene1_…_Foto2.webp` |

Weitere Grundlage: die Gebäudeumrisse in `lib/school-map/data.ts` stammen aus der Original-Vektorgrafik
des Nutzers (`Besser-Grundriss-gesammt - Orginal.svg`) und sind **maßgeblich** für Lage und Außenmaße.
Grundrisse aus Fotos werden in diese Umrisse eingepasst, nicht umgekehrt.

Für die Außenanlagen gibt es seit 08.12.2026 vier Ausschnitte eines Color-Infrarot-Luftbilds (vom Nutzer im Chat;
rot = Bewuchs). Sie sind schärfer als das DOP20 und wurden über die DOP-Ausschnitte auf die Karte eingepasst
(Abweichung rund 1 m).

## 3. Etagen und Gebäude in der App

- Ebene 1 = Untergeschoss, Ebene 2 = Erdgeschoss, Ebene 3 = Obergeschoss (Etagentafel).
  **In der App seit 08.12.2026 als Ebene 0 / 1 / 2 angezeigt** (Wunsch des Nutzers; intern bleiben die Etagen 1–3,
  `floorNumbers`/`floorLabels` in `constants.ts`). Die Karte öffnet auf Ebene 1 (Erdgeschoss, `DEFAULT_FLOOR`).
  Ausnahme Gelände: Haus 3 heißt im eigenen Plan „Erdgeschoss“, liegt aber auf Ebene 1.
- Raumnummern (Etagentafel): UG Haus 1 001–023 (Cafeteria/Kiosk 002), Haus 2 024–039 (Mediathek 038,
  Bibliothek 039), Haus 3 040–046 (isometrische Karte zeigt 041–049); EG Haus 1 101–118, Haus 2 119–136
  (Sekretariat 120, Schulleiter 121), Sporttrakt 137–147 (Sporthalle 145, Umkleiden 138–144), Haus 4 1–6
  (isometrisch 050–055); OG Haus 1 201–207 (isometrisch 203–215), Haus 2 218–238 (Aula 236).
- Gebäude-IDs in `data.ts`: `haus1`, `haus2`, `foyer` (Eingangshalle/Verbinder EG), `Foyer2`
  („unterm Foyer“, Ebene 1), `Archiv` (Verbinder UG), `Bibliothek` (Haus 2 UG), `haus3`, `building2`
  (Feldschule = Haus 4), `haus5`, `building1` (Neubau-Sporthalle, Ebene 1), `essenraum`
  (Cafeteria/Mensa?), `uUukH` (unter Umkleiden und kleine Halle), Hilfsumrisse `nTal` (grau: Haus 3 und Mensa
  auf Ebene 2/3) und `haus25` (Haus 2 + 5 + Sporttrakt im OG). `building2`, `haus3`, `haus5`, `essenraum` und
  `nTal` übernehmen ihren Umriss mit `planOutline(…)` aus den Plänen; `L1oB`, `zaub` und `Bergs-komp` sind seit
  M19e gelöscht (lagen nur noch unter Plänen). Seit 22.12.2026 sind alle Hilfsumrisse unsichtbar: Was es auf einer Ebene
  nicht gibt, zeichnet `renderFootprints` als eine zusammenhängende graue Fläche mit einem Rand aus den Umrissen der Pläne.
- **Höhen:** Die Schule steht am Hang. Der Boden am Langen Grund, um Haus 3, die Mensa und die Sporthalle liegt auf der Höhe
  von Ebene 0 (53–56 m), Hof 1–3, die Feldschule, Haus 5 und alles zur Prenzlauer Chaussee hin auf der von Ebene 1 (rund
  58 m). Dazwischen liegen Böschungen, Mauern und Außentreppen.

## 4. Design-System (verbindlich für alle Gebäude)

Maßstab: 1 Karteneinheit = 1,302 m (gemessen 10.12.2026, siehe `lib/school-map/geo.ts`). Alle Maße unten und in den
Grundrissdateien in Karteneinheiten; ältere Protokolleinträge schreiben dafür „m“. Gezoomt, verschoben und gedreht wird per
CSS-Transform (`translate(pan) rotate(Drehung) scale(zoom)`, Zoom 0,5–5); Linien in Karteneinheiten wachsen also
mit, wie bei einem echten Bauplan. Zentrale Werte stehen in `lib/school-map/plan/style.ts` – **nur dort ändern**.

| Element | Darstellung |
|---|---|
| Außenwand | Gebäudeumriss als Linie, 0,30 dick, Vordergrundfarbe |
| Innenwand | Raumumriss als Linie, 0,12 dick |
| Fenster | Öffnung in der Außenwand (Maske in Kartenfarbe, 0,36 breit) + zwei dünne Glaslinien (0,035) mittig. Werden **automatisch** pro Raum entlang der Außenwand verteilt (Regeln je Raumart, s. u.) |
| Tür | Öffnung in der Wand + Türblatt (Linie) + Viertelkreis-Bogen auf der Aufschlagseite, Linien 0,04. Doppeltüren = zwei Flügel. Außentüren schneiden die dicke Außenwand |
| Treppe | dünner Umriss der Laufbahn, Stufenlinien alle 0,3 quer zur Laufrichtung, Lauflinie in der Mitte mit Pfeilspitze am oberen Ende |
| Aufzug | Schacht als Raum + diagonales Kreuz |
| Außentreppen/Rampen | dünne Linien (frei definiert) |
| Schutzeinrichtungen | Schilder Brandmelder/Feuerlöscher (0,8 groß, aufrecht), standardmäßig eingeblendet, über das Menü (⋮) „Schutzeinrichtungen aus-/einblenden“ schaltbar |
| Raumbeschriftung | Kurzname (+ Raumnummer, falls bekannt), entlang der Gebäudeachse, Schrift automatisch an Raumgröße angepasst, max. 0,9 |
| Flure, Treppenhäuser, Foyers | ganz leicht hinterlegt (Verkehrsflächen), alle anderen Räume transparent |
| Außenanlagen | unter den Gebäuden, auf allen Etagen, unter Gebäudeumrissen von den deckenden Dächern verdeckt; alle Flächen deckend (Farbe mit dem Kartengrund gemischt, keine Masken): Straßen hellgrau, Parkplätze grau mit blauem „P“, Höfe sandfarben, Grünflächen grün, Sportflächen rot – alles stark zurückgenommen (`OUTDOOR_STYLE`) |
| Beschriftung Außenanlagen | feste Bildschirmgröße (Straßen 11 px, Flächen 10 px kursiv, „P“ 14 px), immer aufrecht; Flächennamen nur, wenn sie hineinpassen; Straßennamen wiederholt, Wiederholungen fallen weg, wenn sie zu dicht stehen |
| Drehung | Raumnamen und Straßennamen werden um 180° gewendet, sobald sie auf dem Kopf stünden; Schilder und Flächennamen bleiben waagerecht |

Fensterregeln je Raumart: Unterricht/Fachraum/Büro/Halle: Fensterband (Fenster 1,35, Pfeiler 0,45);
Flur/Treppe/Foyer: Fenster alle ~3 m; WC/Lager/Sammlung: ein Fenster pro Außenwandstück;
Technik/Aufzug/Elektro: keine. Einzelne Abweichungen werden im Grundriss überschrieben.

Detailstufen (Level of Detail) nach Zoomfaktor:

| Zoom | sichtbar |
|---|---|
| immer | Gebäude, Außenwände, Räume (Innenwände), Außenanlagen mit Beschriftung, Auswahl/Suche |
| ab 1,8 | Türen, Fenster, Treppen, Aufzüge, Außentreppen, Schutzeinrichtungs-Schilder (wenn eingeblendet) |
| ab 2,6 | Raumbeschriftungen |

## 5. Architektur

- `lib/school-map/plan/types.ts` – Datenmodell eines Geschoss-Grundrisses (`FloorPlan`).
- `lib/school-map/plan/style.ts` – Design-Werte und Schwellen der Detailstufen (Pixel je Karteneinheit, seit 14).
- `lib/school-map/plan/engine.ts` – erzeugt aus einem `FloorPlan` die klickbaren Räume (`BuildingData`)
  und die Detail-Geometrie (Wände, Fenster, Türen, Treppen, Beschriftung). Reine Funktionen.
- `lib/school-map/plan/plans/*.ts` – je Gebäude und Ebene ein Grundriss (z. B. `haus1-og.ts`), seit 17.12.2026 nur
  die Geometrie (`FloorPlanShape`: Räume mit Kennung und Form, Türen, Treppen, Schilder); `plans/index.ts` listet sie.
- `lib/school-map/raeume.json` – Nummer, Name, Kurzname, Nutzung und Infotext jedes Raums nach seiner Kennung;
  `plan/room-info.ts` liest die Datei und hängt die Angaben an die Grundrisse (`withRoomInfo`). Anleitung zum Ändern
  ohne Programmieren: `docs/schulplan/RAEUME-AENDERN.md`.
- `lib/school-map/plan/index.ts` – Liste aller Grundrisse (Geometrie + `raeume.json`), fertige Räume und
  Detail-Ebenen je Etage.
- `lib/school-map/render.tsx` – zeichnet Räume (Innenwand-Stil) und Detail-Ebenen mit Zoom-Stufen, außerdem die
  Außenanlagen (deckende Flächen, darüber deckende Dächer aus den Umrissen aller Grundrisse; klickbare Flächen,
  Beschriftung). Seit 22.12.2026 je Ebene: Außenflächen auf einer anderen Höhe sind blasser (`OUTDOOR_STYLE.here`/`away`),
  und Keller, die unter einen Hof reichen, fehlen auf den Ebenen darüber (`roofFootprints` in `data.ts`).
- `lib/school-map/layers.tsx` – die Ebenen der Karte als gemerkte Komponenten (Außenanlage, Dächer,
  Außenbeschriftungen, Gebäudeformen, Pläne nach Detailstufe, Schilder + Auswahl).
- `components/school-map.tsx` – Gesten setzen nur das `transform` der Kartenebene, die CSS-Variablen
  `--map-zoom` (in Stufen) und `--map-u` und die Deckkraft der Raumnamen (`fadePlanLabels`) direkt am DOM (`applyView`); React rendert die Ansicht nur bei Drehung, neuer Detailstufe,
  Wechsel der Standardansicht oder wenn die Geste ruht (`commitView`/`flushView`).
- `lib/school-map/nav/` – Navigation: `graph.ts` (Räume, Ebenenwechsel, Außenraster), `route.ts` (A* über Räume und
  Raster), `streets.ts` (Wegenetz von Wandlitz, Dijkstra), `outside.ts` (`planRoute`: Schule und Wegenetz verbunden,
  Enden auch `ort:…`/`standort:…` aus `route-points.ts`), `worker.ts`/`client.ts` (Rechnen im Web Worker).
- `lib/school-map/kiosk.ts` – Infobildschirm (`?kiosk=1`, `&hier=`, `&gross=1`).
- `lib/school-map/dev.ts`, `components/school-map-dev.tsx` – Entwicklermodus (`?dev=1` oder Taste D auf der Karte, seit
  23.12.2026): schreibt an jede Form ihre ID und nennt alle IDs unter dem Zeiger, dazu die Lage in Karteneinheiten und in
  den Metern des Grundrisses. Wird erst beim Einschalten geladen. Woher die IDs kommen, steht im Kopf von `dev.ts`:
  Räume und Außenflächen haben ihre feste Kennung, Türen, Fenster, Treppen und Linien sind in der Reihenfolge der
  Grundriss-Datei gezählt (`h1-eg-tuer-12` = 12. Eintrag in `doors`) – kommt dazwischen etwas dazu, rücken die Nummern
  dahinter weiter.
- `lib/school-map/outdoor.ts` – Außenanlagen (Höfe, Grünflächen, Sportflächen, Parkplätze, Straßen), an den Luftbildern
  gemessen; seit 22.12.2026 in den Achsen der Gebäude (`campus(…)`) oder des Langen Grunds (`langer(…)`) notiert, damit
  Kanten gerade und Ecken rechtwinklig bleiben. `ground` = Ebene, auf der man dort steht (1 = Ebene 0, 2 = Ebene 1,
  „hang“ = dazwischen), `more` = weitere Teilstücke, `dense` = Hecke oder Beet (Routen gehen außen herum),
  `LOWER_GROUND` = Boden auf Ebene 0, `OUTDOOR_WALLS` = Stützmauern, `STEEP_GROUND` = zu steil für Rollstühle.
  `WORLD_BOUNDS` = Ausdehnung des Luftbilds. Die Flächen sind als `BuildingData` mit `style: "outdoor"` auf allen Etagen
  klickbar (`visual: "none"`, eigene Ebene) und erscheinen in der Suche einmal – auf der gerade gezeigten Etage,
  Kennzeichen „Außen“; die Infotafel nennt ihre Höhe.
- `lib/school-map/zoom.ts` – Ansicht (`MapView`: Zoom, Verschiebung, Drehung) und ihre Mathematik: Zoomen/Drehen um
  einen Bildschirmpunkt, Begrenzung (der Kartenpunkt in der Bildmitte bleibt in `WORLD_BOUNDS`). Bedienung: Ziehen =
  verschieben (bei jedem Zoom), Mausrad = zoomen, Umschalt + Mausrad / Rechtsklick + Ziehen / Strg + Ziehen = drehen,
  zwei Finger = zoomen, verschieben und (ab 12° Verdrehung) drehen, Kompass: Tippen = Norden oben, Ziehen = drehen,
  Pfeiltasten = ±15°. „Zoom zurücksetzen“ erscheint, sobald die Ansicht von der Standardansicht abweicht, und stellt
  Zoom 1, keine Verschiebung, keine Drehung wieder her – das ist genau der bisherige Ausschnitt.
- Norden: Die Karte ist fast genordet; laut Luftbild steht Norden 0,18° gegen den Uhrzeigersinn
  (`NORTH_UP_ROTATION` = 0,18° in `constants.ts`). Der Kompass dreht auf diesen Winkel.
- Grundrisse arbeiten in einem **lokalen Koordinatensystem in Metern**: x entlang der Gebäudeachse,
  y quer dazu („oben“ auf dem Fluchtplan-Foto). Ein `Frame` (Ursprung + Winkel) bildet auf die Karte ab.
  Der gemeinsame Campus-Rahmen `CAMPUS_FRAME` passt für Haus 1, Foyer und Haus 2 (Ursprung = südliche
  Ecke von Haus 1, Achse Haus 1). Gebäude mit anderer Drehung bekommen einen eigenen Frame.
- Wird ein Gebäude-Geschoss als Grundriss gebaut, wird der Gesamtumriss dieses Gebäudes auf der Ebene
  auf `visual: "none"` gestellt (bleibt über die Suche auffindbar) und die alten Einzelräume/Deko
  dieses Geschosses werden aus `data.ts` bzw. den alten `*-decor.ts` entfernt.

## 6. Werkzeuge (`tools/schulplan/`, nur Entwicklung)

- `grid-crop.mjs <foto> <out.png> <x> <y> <w> <h> [zoom] [raster]` – Ausschnitt eines Fotos mit
  Pixelraster zum Ablesen von Koordinaten.
- `to-meters.mjs` – `axis(anker)`: Foto-Pixel → lokale Meter über Ankerpunkte (Foto-Pixel ↔ bekannte
  Umriss-Meter); `localFromMap([x, y])`: Kartenkoordinate (z. B. Umrisspunkt aus `data.ts`) → lokale Meter
  im Campus-Frame. Kommandozeile: `node tools/schulplan/to-meters.mjs <x> <y>`.
- `check-geometry.ts` – Geometrie-Prüfung der ganzen Karte: `npm run check:schulplan` (läuft über das vorhandene
  `jiti`). Rastert alle Formen (20 Zellen je Einheit) und meldet Überlappungen von Räumen (A), Räume außerhalb des
  Umrisses (B), Flächen ohne Raum (G), Überlappungen der Umrisse einer Ebene (C), Hilfsumrisse aus `data.ts` durch
  Gebäude mit Plan (D), überlappende Außenflächen (E, ausgeschnittene Flächen zählen nicht), Wege unter Flächen (F),
  Straßen über Flächen (S), Doppelwände – Umrisskanten einer Ebene, die bis 0,9 nebeneinander laufen (N) –, Tore neben
  ihrem Weg oder neben dem Zaun (T), Wege, die außerhalb des Zauns nicht genau am Straßenrand enden (Z), und Türen ins
  Freie, vor denen der Boden auf der Höhe einer anderen Ebene liegt (H, seit 22.12.2026). Listet
  die gemeinsamen Wände (werden dünn gezeichnet). Gewollte Fälle stehen mit Begründung in `EXCEPTIONS`; Exit-Code 1
  bei allem anderen und Hinweis auf veraltete Ausnahmen.
- `wege.ts <overpass.json>` – baut das Wegenetz `public/data/wandlitz-wege.json` aus einem OSM-Auszug (Abfrage im
  Kopf der Datei); `check-navigation.ts` plant damit auch Routen nach Wandlitz.
- `check-raeume.ts` – prüft `lib/school-map/raeume.json` gegen die Grundrisse und erklärt Fehler ohne Fachsprache
  (Zeile, Kennung, was fehlt); Teil von `npm run check:schulplan`.
- `check-kennungen.ts` – IDs des Entwicklermodus: keine doppelt, alles Anklickbare hat eine, ein Klick auf jede
  Beschriftung findet ihre Form (Teil von `npm run check:schulplan`).
- `check-uebergaenge.ts` – Routen von drei Stellen der Schule in zwölf Richtungen nach Wandlitz: Jede muss an einem
  Tor über den Zaun gehen, ohne Sprung oder Kehrtwende zwischen dem Raster der Schule und dem OSM-Wegenetz (Teil von
  `npm run check:schulplan`).
- `perf-handy.ts [URL] [Faktoren]` – misst am Produktions-Build (`npx next build && npx next start -p 3001`), wie
  flüssig die Karte im Handy-Format (Pixel 7, Touch) mit gebremster CPU läuft: Ladezeit, blockierte Zeit und je Geste
  (Pinch, Wischen) die Bildabstände. Die Gesten sind echte Touch-Ereignisse; die fertigen CDP-Gesten blieben im
  Headless-Browser hängen. Braucht einen Chromium-Browser (Firefox kann die CPU nicht bremsen).
- `npm run test:e2e` – Browser-Tests (`tests/e2e/schulplan.spec.ts`, Einstellungen in `playwright.config.ts`). Unter Windows
  laufen sie seit 19.12.2026 im installierten Firefox. Firefox kann kein Handy nachahmen, „handy“ prüft dort nur das
  schmale Layout. Nach größeren Änderungen deshalb ein zweiter Durchlauf in Chromium, mit Touch und mobiler Seite:
  `PW_CHANNEL=chrome` oder `PW_EXECUTABLE=<Programmdatei>`. Bei wenig freiem Arbeitsspeicher laufen die Tests am Dev-Server
  in Zeitüberschreitungen; dann am Produktions-Build testen (`npx next start -p 3001`, dazu `PW_PORT=3001`).
- Kontrolle der Darstellung im Browser-Panel (Etage wählen, auf 2–5 zoomen, Räume anklicken).
- Ablauf je Gebäude: Umriss des Gebäudes in lokalen Metern bestimmen (`data.ts`-Umriss in den Frame
  umrechnen) → Foto rastern → Wand-/Türpositionen ablesen → über Anker in Meter umrechnen → Grundriss-
  Datei schreiben und in `plan/index.ts` eintragen → `npx tsc --noEmit` → im Browser prüfen (Etage
  wählen, zoomen, Klicktest) → Checkliste/Protokoll aktualisieren.

## 7. Regeln für die Arbeit

- Nach jedem `npx tsc --noEmit` die Datei `tsconfig.tsbuildinfo` mit `git checkout -- tsconfig.tsbuildinfo`
  zurücksetzen (sie ist eingecheckt).
- **Committen und pushen ist erlaubt** (Freigabe des Nutzers vom 06.12.2026 für die Arbeit an diesem
  Projekt): nach jedem abgeschlossenen Meilenstein und am Ende jeder Sitzung committen und auf den Branch
  `feldschule-putzmittelraum-fix` (PR #28) pushen. Nur gezielt die Projektdateien stagen (nie
  `tsconfig.tsbuildinfo`, keine Fotos, keine Geheimnisse). Commit-Nachricht endet mit der Zeile
  `Co-Authored-By: Claude …`, die die Sitzung vorgibt. Nicht force-pushen, nicht mergen.
- Dev-Server über das Browser-Panel (`preview_start` mit Name `dev`), Seite `/schulplan`. Der Service Worker läuft
  seit 09.12.2026 nur in Produktion; im Dev-Modus meldet die Seite ihn ab und löscht seine Caches selbst.
- Nach Code-Änderungen `npx eslint` auf die geänderten Dateien (Konfiguration `eslint.config.mjs`, seit 09.12.2026).
- Unsicheres (Fensterzahl, nicht fotografierte Bereiche, angenommene Türen) im Protokoll vermerken.
- Außenflächen mit wenigen geraden Kanten und rechten Winkeln zeichnen, in der Achse des Gebäudes oder der Straße daneben.
  Das Luftbild gibt nur Lage und Größe vor; Pflasterkanten nicht Punkt für Punkt nachzeichnen (Nutzer, 19.12.2026).
- Nach jeder Änderung an Plänen, Umrissen oder Außenanlagen `npm run check:schulplan` laufen lassen; neue Befunde
  beheben oder – nur wenn gewollt – mit Begründung in `EXCEPTIONS` eintragen.
- Namen, Nummern, Nutzung und Infotexte der Räume stehen in `lib/school-map/raeume.json` (seit 17.12.2026). Ein neuer
  Raum braucht eine Form in `plans/*.ts` und eine Zeile in `raeume.json`; Kennungen nie umbenennen (Links, QR-Codes,
  Infobildschirm). `check-raeume.ts` meldet fehlende, doppelte oder überzählige Zeilen.
- Bei inhaltlichen Kartenänderungen `MAP_STAND` in `lib/school-map/constants.ts` nachziehen; meldet die Prüfung eine
  veraltete QR-Linkliste, `npx jiti tools/schulplan/qr-links.ts` ausführen (seit 10.12.2026).

## 8. Meilensteine / Checkliste

- [x] M0 Fotos sortiert und benannt
- [x] M0 Plan geschrieben, Fortsetzungs-Aufgabe angelegt
- [x] M1 Engine + Design-System + Zoom-Stufen + Beschriftung + Schutzeinrichtungen-Schalter
- [x] M2 Haus 1 OG (Ebene 3) ins neue System übertragen (bisherige Räume ersetzen)
- [x] M3 Foyer + Haus 2 EG (Ebene 2) ins neue System übertragen
- [x] M4 Sporttrakt + kleine Turnhalle (Ebene 2) nach Fotos 2026/2011 (ersetzt die geschätzten „Umkleideräume“/„Kleine Turnhalle“)
- [x] M5 Haus 1 EG (Ebene 2) neu
- [x] M6 Haus 2 OG (Ebene 3) neu nach Fotos (ersetzt die aus der Vektorgrafik übernommenen Räume)
- [x] M7 Haus 4 / Feldschule EG (Ebene 2) neu nach Foto (ersetzt die übernommenen Räume)
- [x] M8 Haus 3 (Ebene 1) neu nach Foto (ersetzt die übernommenen Räume)
- [x] M9 Haus 1 UG (Ebene 1) neu – **vorläufig**, Lage aus Indizien, Bestätigung durch den Nutzer offen
- [x] M10 Verbinder UG + Haus 2 UG (Ebene 1) neu
- [x] M11 Haus 5 EG (Ebene 2) neu; Haus 5 OG (Ebene 3) am 07.12.2026 aus Erweiterung Plan 5 ergänzt
- [x] M12 Neubau-Sporthalle (Ebene 1, Gebäude `building1`) neu
- [x] M13 Erweiterung 2024 zugeordnet und gebaut: Plan 1 = Essenraum (Ebene 1), Plan 2/5 = Haus 5 EG/OG
- [x] M14 Raumnummern aus der isometrischen Karte zuordnen (Haus 1 EG/OG, Haus 2 EG/OG; Haus 3 und Feldschule hatten sie schon)
- [x] M15 Alte Deko-Dateien/Einzelräume entfernen, Gesamtabnahme im Browser (alle Ebenen, alle Zoomstufen, Suche)
- [x] M16 Karte drehbar (Kompass/Norden, Gesten), verschiebbar bei jedem Zoom, herauszoombar bis 0,5; Außenanlagen
  (Höfe, Sportflächen, Parkplätze, Prenzlauer Chaussee, Langer Grund) nach Luftbild – Namen seit M17 nach der Skizze
- [x] M17 Abgleich mit der PDF-Skizze des Nutzers (`Gymnasium Wandlitz Karte_260728_230756.pdf`): Raumnummern/-namen
  Haus 3, Haus 1 UG, Haus 5, Mensa; Hof 1–3, Sprintbahn, Beach-Volleyballfeld, Basketballplatz, Fahrradständer,
  Außentreppen, Zaun mit Toren, Feuerwehrstellplatz – **offene Punkte in §11**
- [x] M18a Bedienung: Ebenen 0/1/2, Start auf Ebene 1, Kompass nur wenn nicht genordet, Menü (drei Punkte) nur im
  Vollbild, Schutzeinrichtungen standardmäßig aus, kleinerer Vollbild-Knopf mit großer Touch-Fläche
- [x] M18b Antworten des Nutzers eingearbeitet (Haus 1 UG, Haus 2, Haus 3, Haus 5, Feldschule, Aufzüge, Verbinder UG);
  Engine kann Luftraum (schraffiert) und mobile Trennwände (gestrichelt)
- [x] M18c Außenanlagen: Wirtschaftshof, Zugangswege, Parkplätze, Müll, F in Hof 3, Weitsprung, Außen-Essbereich
- [x] M18d Überschneidungen der Ebenen (dunkle Löcher) beheben, alle Ebenen prüfen
- [x] M18e Einstellungen im Burger-Menü: App-/Webdesign, Leiste unten bzw. links im Querformat
- [x] M18f Türen aller Ebenen noch einmal Raum für Raum mit den Fluchtplänen abgeglichen
- [x] M18g Treppen: Außentreppe West an Haus 1 als Außentreppe zeichnen, verschobene Treppen auf den Höfen
- [x] M18h Wege ohne unschöne Überschneidungen, Weg Hof 1 → Prenzlauer Chaussee, Basketballfeld und
  Fahrradständer an der Prenzlauer größer
- [x] M18i Außenanlagen mit dem Infrarot-Luftbild abgeglichen: Grünflächen, Basketballplatz, Feuerwehrzufahrt,
  Zaun am Feldrand, Grenze Wirtschaftshof (Haus 3 und die Treppe an seiner Südwestecke offen, siehe 11)
- [x] M18j Haus 3 nach dem Luftbild verkleinert (mit Räumen, Türen, Wegen, Treppen), Basketballplatz auf den dunklen Belag
- [x] M18k Haus 1 UG Ostteil nach dem Fluchtplan von 2026 (Speiseraum, Kiosk, Umkleide, WCs, Ausgang Ost)
- [x] M18l Haus 5 OG nach dem Fluchtplan von 2026 (Raumnamen, Rampe und Treppe im Verbindungsgang), Haus 2 OG Flur
  und Ostende (Vorraum mit Tür, Unterrichtsräume ab −20,16)
- [x] M18m Überlappungen und Wanddicken überall geprüft: gemeinsame Wände zweier Gebäude dünn, Außenflächen ohne
  Mischfarben
- [x] M19a–e Stabilität und Struktur (siehe 12)
- [x] M20a Service Worker nur in Produktion, ESLint eingerichtet und Befunde behoben
- [x] M20b Detail-Leiste: bis auf einen kleinen Griff einklappbar; Raum und Gebäude getrennt (Raum: Ebene, Gebäude,
  Raumnummer, dann Beschreibung); Raumliste der Gebäude anklickbar
- [x] M20c Hof 1 am Kelleranbau von Haus 1 ohne Lücken und Überschneidungen
- [x] M20d Grünflächen mit dem Infrarot-Luftbild nachgezogen
- [x] M21a Tore aus den Wegen abgeleitet, die den Zaun kreuzen; Prüfregel T (siehe 13.3 N1)
- [x] M21b Navigation: Raumgraph, Ebenenwechsel, Außenraster, A*, ohne Treppen, Fluchttreppen gesperrt (13.3 N2)
- [x] M21c Routenplanung in der Karte: Start/Ziel, Route auf der Karte, Schritte, Link (13.3 N3)
- [x] M21d Recherche Verbesserungen/Stabilität (13.5) und erste Stabilitäts-Korrekturen
- [x] M22 Umgebungskarte und Ortssuche (13.4 U1–U3, in Lauf 1 vorgezogen)

## 9. Fortsetzung über mehrere Sitzungen

Fortsetzungen laufen als geplante Starts direkt im Chat des Nutzers (Opus 5.5, Aufwand „Extra hoch“, Auto-Modus) –
zuletzt am 09.12.2026 ab 01:54 Uhr (Plan in 12); nächster Lauf am 10.12.2026 um 03:33 Uhr mit dem Plan in 13.4
(CronCreate in dieser Sitzung, läuft nur, solange diese Chat-Sitzung offen ist). Der Lauf am 06.12. um 03:53 blieb an einer Berechtigungsabfrage hängen, weil die
damalige geplante Aufgabe mit anderen Einstellungen startete.
Ablauf jeder Sitzung:
1. Diese Datei vollständig lesen, `git status` und `git log --oneline -10` prüfen.
2. Mit dem ersten offenen Meilenstein weitermachen (Reihenfolge in 8).
3. Nach jedem Meilenstein: Checkliste abhaken, Protokoll ergänzen, committen und pushen.
4. Zum Schluss im Protokoll festhalten, was offen ist und was als Nächstes kommt.

## 10. Protokoll

- 05.12.2026: Fotos sortiert (43 verschoben, 19 Chat-Anhänge kopiert), Plan erstellt.
- 05.12.2026: M1–M3 fertig (nicht committet – Commit/Push wurde ohne ausdrückliche Zustimmung des
  Nutzers abgelehnt). Engine unter `lib/school-map/plan/`; Haus 1 OG (`plans/haus1-og.ts`) und Foyer +
  Haus 2 EG (`plans/haus2-eg.ts`) aus den bisherigen Messungen übernommen; alte Einzelräume und
  `haus1-decor.ts` entfernt, `BuildingId` ist jetzt ein String. Treppen ohne bekannte Laufrichtung haben
  keinen Pfeil (`up: "x"`/`"y"`). Fenster werden automatisch verteilt. Beschriftungen sitzen im größten
  Rechteck des Raums. Unsicher: Türen von Umkleiden und kleiner Turnhalle (werden in M4 ersetzt).
- 05.12.2026: M4 fertig (in `plans/haus2-eg.ts`). Achsen Foto „Sporttrakt 2026“: Foto rechts = +y
  (Richtung Haus 2), Foto unten = +x; Foto leicht verkippt (y' = y + 0,0164·(x − 930)). Anker x: 630→−53,18,
  931→−43,14, 1490→−25,12; Anker y': 260→8,32, 568→19,42, 856→28,75. Der Karten-Umriss des Sporttrakts
  schließt ein Vordach ein; die echte Außenwand liegt bei x = 25,64, das Vordach ist als Linie bei x = 27,94
  gezeichnet. Angenommen: Türen WC/Duschen ↔ Umkleiden und Technik ↔ Flur. Neu: `openings` (Tor ohne Türblatt).
  Browser-Tipp: Karte per JS verschieben (mousedown/mousemove/mouseup auf dem SVG) und per WheelEvent zoomen;
  der Screenshot zeigt nur einen Ausschnitt der Seite (Faktor ≈ 1,36 zwischen CSS-Pixeln und Screenshot).
- 05.12.2026: M5–M8 fertig (nicht committet).
  - M5 `plans/haus1-eg.ts` (Westwand seit 13.12.2026 bei x 0, siehe Protokoll): Anker x 330→0, 372→1,65, 750→14,23, 945→22,43, 1105→29,06, 1448→42,08;
    y 283→12,74, 340→10,33, 604→0. Die Eingangshalle bleibt Teil von `haus2-eg.ts` (keine doppelten Türen).
  - M6 `plans/haus2-og.ts`: Wandlagen aus den früher übernommenen Vektor-Räumen (lokale Bounding-Boxen),
    Namen/Türen nach Fotos. Bühne an der Stirnseite der Aula geschätzt (B −40,3 … −37,66; seit 13.12.2026 nach Plan 3
    vermessen: Aula bis −39,80, Bühne bis zur Hallenwand −43,14). Alte Räume
    `haus2Raum*`/`haus2Treppe*` und `haus2-decor.ts` entfernt.
  - M7 `plans/feldschule-eg.ts` mit eigenem `FELDSCHULE_FRAME` (Winkel −129,3°): Wandlagen und Nummern aus
    der Vektorgrafik, Türbögen der alten Zeichnung als Türen übernommen, Windfang nach Foto. Alte
    `feldschule*`-Einträge und `feldschule-decor.ts` entfernt.
  - M8 `plans/haus3.ts` mit `HAUS3_FRAME` (Winkel 140,7°). Raumnummern 041–049 aus der isometrischen
    Karte abgeleitet (Etagentafel sagt 040–046 → unsicher). Alte `haus3*`-Räume und `haus3-decor.ts` entfernt.
  - Vorgehen für Gebäude mit eigener Drehung: Umriss aus `data.ts` lesen, längste Kante = x-Achse,
    Ursprung = Startpunkt dieser Kante; alte Räume per Bounding-Box in lokale Meter umrechnen (siehe
    `localFromMap` in `tools/schulplan/to-meters.mjs`, dort den Frame übergeben).
- 06.12.2026 (Nacht): M9 analysiert, aber **zurückgestellt** (siehe Offene Fragen). Reihenfolge für die
  nächste Sitzung: M11 (Haus 5) → M12 (Neubau-Sporthalle) → M14 (Raumnummern) → M15 (Aufräumen/Abnahme);
  M9, M10 und M13 erst nach Rückfrage beim Nutzer. Werkzeug `grid-crop.mjs` rundet jetzt die Zielgröße
  (Zoomfaktoren wie 1,4 gingen vorher nicht). Klicktest aller Etagen: keine verdeckten Räume, keine Konsolenfehler.
- 06.12.2026: Stand bis M8 committet und gepusht (`7f5a2b0`). Der geplante Lauf um 03:53 ist an einer
  Berechtigungsabfrage für ein Shell-Kommando hängen geblieben (niemand konnte freigeben) und hat nichts geändert.
- 06.12.2026, 14:55: Vorarbeit M11 (Haus 5). Haus 5 liegt achsparallel im `CAMPUS_FRAME` (kein eigener Frame
  nötig). Umriss lokal: `[[64.7,-18.76],[61.39,-18.76],[61.39,-32],[55.59,-32],[55.59,-43.63],[45.24,-43.63],
  [45.24,-53.92],[66.67,-53.92],[66.67,-32],[64.7,-32]]`, also schmaler Verbindungsgang x 61,39–64,7 vom Ostende
  des Haus-2-Flügels (y −18,76) bis y −32, dann Hauptblock x 55,59–66,67 bis y −43,63 und Fuß x 45,24–66,67 bis
  y −53,92. In `data.ts`: Ebene 1 disabled, Ebene 2 und 3 hidden/klickbar. Grundlage für das EG:
  `05_Haus5/Haus5_EG-Ebene2_Fluchtplan_2026_Plan1v2.jpg` (Musik, Vorbereitung Musik, DS-Sammlung,
  Präsentationsraum, Allg. Unterricht, Sammlung, 2 WC, Elektro, Flur mit Treppe, drei unbeschriftete große Räume).
  Nächster Schritt: Foto rastern, Ausrichtung über den Verbindungsgang zu Haus 2 bestimmen, `plans/haus5-eg.ts` bauen.
  Erste Sichtung des Fotos (Foto-Pixel, Vollauflösung): linker Block x 260–830 / y 240–800 mit Musik (oben links),
  Vorbereitung Musik, DS-Sammlung, Treppenflur mit Treppe (x 410–550, y 430–680), Mittelreihe Sammlung/WC/WC
  (x 560–830, y 545–630), Flur y 630–690, unten Präsentationsraum und Allg. Unterricht (y 690–800); rechts davon
  ein senkrechter Flurstich nach oben zu einem Ausgang (x 840–900) und ein langer schmaler Flur (x 830–1290,
  y 700–780) mit Treppe (x 1030–1130), am rechten Ende ein Treppenbereich (x 1250–1390). Die drei großen Räume
  oberhalb des langen Flurs sind nur angedeutet (evtl. Teil der Erweiterung 2024).
  **Ausrichtung bestimmt:** Foto rechts = lokal +y (Richtung Haus 2), Foto unten = lokal +x (echte Drehung,
  keine Spiegelung). Begründung: die leere Ecke oben rechts im linken Block entspricht der Aussparung des
  L-Umrisses (kleines x, großes y), und der lange schmale Flur rechts unten ist der Verbindungsgang
  (x 61,39–64,7, y −32 … −18,76). Erste Anker: Block px 260→y −53,92, px 830→y −32; py 240→x 45,24,
  py 800→x 66,67 (≈ 0,038 m/px). Der Verbindungsgang ist auf dem Foto gestaucht (eigene Anker nötig,
  px 830→y −32, Ende am Haus-2-Flügel → y −18,76; py-Lage auf den Umriss x 61,39–64,7 einpassen).
- 06.12.2026, 14:56: **M11 erste Fassung** `plans/haus5-eg.ts` (nicht committet). Anker: px 262→y −53,92,
  px 894→y −32 (rechte Blockkante inkl. Flurstich/Elektro); py 240→x 45,24, py 836→x 66,67; Verbindungsgang
  px 894→−32 … 1294→−18,76. Im Browser kurz geprüft (Ebene 2, alle 17 Einträge da, Anordnung wie Foto).
  Offen für M11: Türlagen mit Rasterausschnitten nachmessen (bisher aus einer Übersicht geschätzt), Treppe
  im Verbindungsgang prüfen, Haus 5 OG (Ebene 3) fehlt noch ein Foto.
- 06.12.2026, 19:15–20:05 (geplanter Lauf): M11 weitergeführt, **noch nicht abgeschlossen**. In `plans/haus5-eg.ts`
  Türen, Treppe und Schutzeinrichtungen des Haupttrakts mit `grid-crop` (Ausschnitt px 240–920 / py 220–860,
  Zoom 1,4) nachgemessen; Umrechnung y = −53,92 + (px − 262)·0,03468, x = 45,24 + (py − 240)·0,03596. Neu:
  Außentüren Musik und Präsentationsraum, Tür Musik ↔ Vorbereitung, Tür WC 2 ↔ Vorraum, drei zweiflügelige
  Flurtüren, Feuerlöscher im Elektroraum. Annahme: der unbeschriftete Raum zwischen den WCs ist der Vorraum
  (nur über WC 2 erreichbar); die Elektro-Tür ist weiter geschätzt. Typprüfung ok; **im Browser nicht geprüft**
  (Zeit überschritten – die Uhrzeitprüfung lag zwischen zwei Schritten zu weit auseinander).
  Nächste Sitzung: Haus 5 EG im Browser prüfen, Verbindungsgang (Treppe, Feuerlöscher/Brandmelder) mit
  Ausschnitt px 820–1420 / py 480–860 nachmessen, dann M11 abhaken → M12 Neubau-Sporthalle → M14 → M15.

- 07.12.2026, 01:03 (geplanter Start im Chat): **M11 abgeschlossen.** Verbindungsgang mit Ausschnitt px 1020–1310 /
  py 690–790 nachgemessen (y = −32 + (px − 894)·0,0331, x = 61,39 + (py − 705)·0,043): zwei kurze Treppenläufe
  (y −27,25 … −25,7 und −24,9 … −23,35, Haus-2-Seite), Tür zum Treppenhaus Ost (gleiche Lage wie in `haus2-eg.ts`),
  Feuerlöscher/Handmelder, Elektro-Tür und Elektro-Fenster. Der Gang liegt an der Stirnwand des Haus-2-Flügels
  (x = 61,39, y −25,12 … −18,76) → dort in beiden Plänen keine Fenster. **Widerspruch der Quellen:** der Haus-2-Plan
  2026 zeigt die beiden Läufe weiter nördlich (y −20,9 … −24,0, ganz neben Haus 2); übernommen wurde die Lage aus dem
  Haus-5-Plan, der den ganzen Gang zeigt. Die alte Skizze des Gang-Anfangs (Linien + zwei Treppen) aus `haus2-eg.ts`
  entfernt, der Gang wird nur noch von `haus5-eg.ts` gezeichnet. Im Browser geprüft (Ebene 2, Zoom 5).
- 07.12.2026, ~01:30: **M12 abgeschlossen** – `plans/sporthalle.ts` mit neuem `SPORTHALLE_FRAME` (Ursprung = Ecke der
  Eingangsseite am unteren Umkleidetrakt, Winkel 140,69° wie Haus 3). Grundlage: `…_2022_Ausschnitt.jpg`,
  x = (px − 155)·0,01938, y = (1866 − py)·0,01908; Außentüren der Halle nach dem Gesamtfoto. Ausrichtung über den
  Lageplan auf dem Foto bestimmt (Eingang/Windfang zeigt zu Haus 3, Foto oben = Karten-Richtung von P0 nach P5 des
  Umrisses, keine Spiegelung). Die Halle liegt wie Haus 3 auf Ebene 1; neu `levelName` (Haus 3 und Sporthalle heißen
  in den Beschreibungen „Erdgeschoss“) und `buildingOf` („im Erdgeschoss der Sporthalle“). Der Plan hat **keine
  Raumbezeichnungen** – Namen aus den Symbolen abgeleitet (Umkleide 1–4, Duschen, WC, barrierefreies WC, Sanitätsraum
  mit Erste Hilfe/Notruftelefon, Geräteräume mit Toren zur Halle, fünf Nebenräume). Annahmen: Glastüren des Windfangs
  als Öffnungen ohne Türblatt, Fenster automatisch, Schilder vom Eingang (auf dem Foto außen neben dem Windfang) in
  den Windfang gesetzt. Der Karten-Umriss hat vor der Glasfassade ein 9,6 m langes Vorbau-Rechteck; auf dem Foto ist
  nur der obere Teil (4,6 m) Windfang, der Rest ist als Vordach-Linie gezeichnet. Tribünen als Stufen ohne Pfeil.
  Gebäude `building1` in `data.ts` heißt jetzt „Sporthalle (Neubau)“. Im Browser geprüft (Ebene 1, Zoom 1,85–3,
  alle 34 Einträge anklickbar, keine Konsolenfehler).
- 07.12.2026, ~01:45: **M14 abgeschlossen.** Zuordnung über Zeilen und Raumgrößen der isometrischen Übersicht (hintere
  Zeile = Nordseite mit den kleinen Räumen, vordere Zeile = Südseite mit den Unterrichtsräumen; der Haupteingang liegt
  vorne an 104):
  - Haus 1 EG: 106/105/104 = Unterricht 1–3, 107 Lehrmittel, 108 WC-H, 109 Lehrmittel 2, 110 WC-D, 111 Stellv. SL,
    112 Oberstufenkoordinator, 114/115 Beratung 1/2, 116 Lehrerzimmer, 117 Physik, 118 Vorb. Physik.
  - Haus 1 OG: 205/204 Unterricht 1/2, 203 Demo Chemie, 206 Lehrmittel, 207 WC, 208 Aufgang Boden, 209 WC 2
    (verdeckt, erschlossen), 210 Informatik, 213 Biologie, 215 Chemie. 211/212 liegen im Bereich der Sammlung Biologie
    (im Fluchtplan ein Raum) → nicht vergeben; Vorb./Sammlung Chemie sind in der Übersicht ohne Nummer.
  - Haus 2 EG: 120 Sekretariat, 121 Schulleitung, 123 Medienraum, 124 Lehrmittel, 125/126 WC, 127 Lehrmittel 2,
    128 Vorbereitung, 134 … 130 = Unterricht 1–5.
  - Haus 2 OG: 220 Unterricht 6, 221 Lehrerarbeitsraum, 222 Kursraum, 223 Bodenzug, 224 Lehrmittel, 225 WC-H,
    226 WC-D, 227 Lehrmittel 2, 228 Vorbereitung, 234 … 230 = Unterricht 1–5 (Aula 236 wie bisher).
  - Haus 3 (041–049) und Feldschule (050 ff.) stimmen mit der Übersicht überein. Die Etagentafel nennt für Haus 1 OG
    201–207 – das widerspricht der Übersicht (203–215); übernommen wurde die Übersicht. Sporttrakt-Umkleiden
    138–144 und Haus 1 UG (004–020) offen (Umkleiden nicht eindeutig, Haus 1 UG noch nicht gebaut).
  Im Browser geprüft: Suche „123“ findet den Medienraum, Beschriftungen zeigen die Nummern.
- 07.12.2026, ~01:55: **M15 abgeschlossen.** Keine alten `*-decor.ts`/Einzelräume mehr. Klicktest im Browser
  (Vollbild, Zoom 1): jeder klickbare Umriss ist an einem Punkt in seinem Inneren oben getroffen – Ebene 1: 41,
  Ebene 2: 76, Ebene 3: 38, keiner verdeckt. Detailstufen: Zoom 1 ohne Details/Schilder/Beschriftung, ab 1,9 Türen,
  Fenster, Treppen und 36 Schilder (Ebene 2), ab 2,6 Beschriftungen. Suche findet Räume über Name, Nummer und
  Beschreibung. Keine Konsolen- oder Serverfehler.
- 07.12.2026: **M13 geprüft, nicht gebaut.** Lage: der rote Bau im Übersichtsplan von `Erweiterung_EG_…_Plan1.jpg`
  liegt nördlich vom Ostteil von Haus 1, rechts neben Haus 3 – das ist genau der bisher unbenannte Umriss `essenraum`
  (lokal x 26,65–40,41, y 10,33–22,85; Anbindung an die Nordwand von Haus 1 bei x 26,65–28,92, Hauptblock
  x 30,51–40,41 / y 15,34–22,85). Plan 1 zeigt dort einen großen Raum mit Tischreihen. Die Pläne 2 (EG) und 5 (OG)
  zeigen aber einen deutlich größeren Bau (Verbindungsgang mit Treppe, mehrere Unterrichts-/Gruppenräume, WCs), der
  nicht in den Umriss passt; der Umriss ist vermutlich älter als der Bau. Welche Ebene „EG“ der Erweiterung entspricht
  (Ebene 1 wie Haus 3 oder Ebene 2 wie Haus 1 EG), ist ebenfalls offen → siehe Offene Fragen.
- 07.12.2026, ~02:10: **Haus 2 UG gebaut** (`plans/haus2-ug.ts`, Teil von M10) – unabhängig von der offenen Frage zu
  Haus 1 UG, weil der Plan nur das Ostende des Haus-2-Flügels zeigt. Grundlage `Haus2_UG-…_2011_Foto2.webp`
  (lesbar, im Gegensatz zum unscharfen Hauptfoto). Foto unten = Ostende, rechts = Nordseite; bestätigt durch den
  Umriss „Bibliothek“ aus der Vektorgrafik, dessen Westkante (x 42,13) genau auf der Wand Mediathek/Bibliothek liegt.
  Räume: Kellerraum (auf dem Foto abgeschnitten, bis x 27,94 verlängert), Mediathek 038, Bibliothek 039, Flur,
  Windfang mit Ausgang nach Norden, 2 WC, Treppenhaus, Schülerraum. Die Südhälfte westlich des Schülerraums ist
  „nicht unterkellert“ (keine Fenster zu diesen Wänden). Ersetzt auf Ebene 1 die Umrisse `Bibliothek` und `zaub`.
  Treppenläufe nur grob. Im Browser geprüft (Ebene 1: 49 klickbare Flächen, alle erreichbar, keine Fehler).
  Hinweis zu M13: Der Umriss `L1oB` der Vektorgrafik enthält den Umriss `essenraum` – der Nutzer hat die
  Erweiterung also auf Ebene 1 gezeichnet.
- 07.12.2026, ~02:20 – **Stand am Ende des Nachtlaufs:** M11, M12, M14, M15 und Haus 2 UG fertig, alles committet und
  gepusht. M9 (Haus 1 UG) noch einmal geprüft: Der Verbinder-Plan bestätigt, dass der Gang mit Pumi, WC-D und den
  beiden Treppenräumen zwischen dem Verbinder-Flur („Archiv“) und Haus 1 liegt, also unter dem Foyer (Südseite). Der
  Widerspruch zur Länge bleibt (Gang auf dem Foto bei x 31–36 statt 22–30) → weiter Rückfrage. **Nächste Schritte:**
  Antworten des Nutzers zu M9/M10 (Haus 1 UG, Verbinder UG) und M13 (Erweiterung 2024) abwarten; danach diese bauen.
  Sonst nur noch Feinschliff (z. B. Treppenläufe im Verbindungsgang Haus 2/Haus 5, wenn ein Foto vor Ort klärt,
  welcher der beiden Pläne stimmt).

- 07.12.2026, Vormittag (Auftrag: M9/M10/M13 so weit wie möglich, alles noch einmal prüfen; Fragen beantwortet der
  Nutzer später):
  - **M9 Haus 1 UG** (`plans/haus1-ug.ts`, ersetzt auf Ebene 1 `haus1`, `Foyer2`, `L1oB`). Der Plan hängt um 180°
    gedreht. Lage aus drei Merkmalen: Gang mit Treppenräumen = Umriss `Foyer2`, Fachraum Musik = Vorbau von Haus 1
    (x 14,23–22,43, 2,4 m nach Norden), Cafeteria-Ausgänge = Anschluss des Gangs zu Haus 3. Westlich von Haus 1 ein
    Kelleranbau (Lagerräume, x −5,68 … 1,65; seit 13.12.2026 x −7,33 … 0) mit Außentreppe – auch die isometrische Übersicht zeigt das UG dort länger.
    Der Ostteil (ab x 33,94) ist auf dem Foto abgeschnitten → „Untergeschoss Ost (ohne Plan)“. Nur Cafeteria 002 hat
    eine Nummer (Etagentafel); die isometrischen Nummern 004–020 ließen sich nicht sicher zuordnen.
  - **M10 Verbinder UG** (`plans/verbinder-ug.ts`, ersetzt `Archiv`): Archiv 1–4, Heizung, Fluchttreppe, Vorraum, Flur,
    Technikraum, BMZ/SAA. Querwand zum Gang unter dem Foyer bei y −10,8 (beide Fotos stimmen überein), Südende bei
    −28,8 statt −29,67 (Umriss). Annahmen: Tür Archiv 3, Zugang zur Heizung unklar.
  - **Haus 2 UG korrigiert:** Den Kellerraum (Westteil) entfernt – laut Verbinder-Plan ist der Bereich „nicht
    unterkellert“; Umriss beginnt jetzt bei x 36,95.
  - **Haus 1 EG/OG:** Die Prüfung (Skript, s. u.) fand eine nicht abgedeckte Ecke im Südwesten. Laut Fotos ist die
    Treppe West eine Außentreppe → Umriss dort ausgespart (EG bis y 5,24, OG bis 5,32), Raum heißt „Außentreppe West“,
    keine Fenster zur Treppe. Auch der Gesamtumriss `Bergs-komp` (Ebene 2) in `data.ts` hat jetzt diese Aussparung
    (vorher blieb dort eine dünne Geisterlinie stehen).
  - **Haus 2 EG:** zwei falsch sitzende Brandmelder verschoben.
  - **M13 gelöst:** Der Übersichtsplan auf Plan 2 und Plan 5 markiert den Bau am **Ostende des Haus-2-Flügels** –
    das ist **Haus 5**, nicht der Bau nördlich von Haus 1 (nur Plan 1 markiert diesen). Plan 5 passt genau auf den
    Haus-5-Umriss (Verbindungsgang x 61,39–64,7, L-Form, Treppe über der EG-Treppe, WC-Wände wie im EG ±0,2 m).
    - **Haus 5 OG neu** (`plans/haus5-og.ts`, Ebene 3): Foto links = +y, oben = +x; Anker y: px 565 → −18,76,
      740 → −25,12, 925 → −32, 1223 → −43,63, 1454 → −53,92; x: py 298 → 66,67, 557 → 55,59, 816 → 45,24.
      Raumnamen fehlen auf dem Plan → aus Möblierung/Symbolen abgeleitet (Gruppenraum und Konferenzraum mit
      gestrichelter Trennwand, Besprechungsraum mit Teeküche, Unterricht, vier WC, Technik, schmale Nebentreppe
      – vermutlich zum Dach –, Nebenraum ohne Tür). Treppe im Verbindungsgang steigt laut Lauflinie zu Haus 2.
    - **Haus 2 OG angepasst:** Der Gang von Haus 5 mündet bei y −18,9 … −20,1 in Haus 2. Damit er nicht in Unterricht 5
      führt, reicht der Treppenraum Ost an der Stirnwand jetzt bis −20,16 (wie das Treppenhaus Ost im EG); Unterricht 5
      hat dort eine kleine Ecke weniger. Stirnwand am Gang ohne Fenster, Durchgang als Öffnung.
    - **Essenraum neu** (`plans/essenraum.ts`, Ebene 1, ersetzt `essenraum`): Speisesaal mit Terrassentüren und Flur.
      Der Flur endet an der Nordwand von Haus 1 genau vor dem Ostausgang der Cafeteria → der Bau liegt auf Ebene 1
      (Plan sagt „EG“, wie bei Haus 3). Nördlich des Vorraums zeigt der Plan einen umbauten Bereich mit Tür zum
      Speisesaal (vermutlich Innenhof) – außerhalb aller Umrisse, nicht gezeichnet.
  - `data.ts`: Etagentexte für Haus 1 (UG/EG/OG) nach den Fluchtplänen; Haus 5 EG/OG nach den Plänen (vorher
    „Biologie/Chemie“ bzw. „Physik/Informatik“ – beides stimmte nicht); `essenraum` auf Ebene 1 sichtbar/klickbar.
  - **Prüfung:** Konsistenz-Skript über alle Pläne (Räume im Umriss, Überlappungen, Abdeckung, Türen auf Wänden,
    Treppen in einem Raum, Schilder im Raum). Übrig sind nur bekannte Fälle (Flurtüren ohne Wandstück, Schilder dicht an
    Wänden, Schacht zwischen Werkstatt und Kunst in Haus 1 UG). Browser: Klicktest Ebene 1/2/3 – 79/76/52 klickbare
    Flächen, alle erreichbar; Suche findet die neuen Räume; keine Konsolen- oder Serverfehler.

- 07.12.2026, Mittag (Auftrag: Karte per Knopf nach Norden ausrichten und frei drehen; Höfe, Sportplätze/-anlagen,
  Parkplätze, Prenzlauer Chaussee und Langer Grund einzeichnen; Standardausschnitt bleibt, aber weiter verschieben und
  herauszoomen) – **M16 fertig.**
  - Luftbild (Google Maps, vom Nutzer, Norden oben) über eine Ähnlichkeitstransformation an 17 Gebäudeecken an die
    Karte angepasst (Restfehler ≤ 2,4 m, 5,94 px/m, Drehung −0,18°). Formel und Werte stehen in `outdoor.ts`.
  - Flächen: Schulhof, Innenhof mit Sammelplatz (Sammelplatz laut Übersicht auf Erweiterung Plan 5), Hof an der
    Feldschule, Garten zwischen Haus 1 und Haus 3, Hof nördlich von Haus 2, Kleinspielfeld (≈ 22 × 26 m, rot, u. a.
    Basketball), Laufbahn (≈ 90 m), Parkplatz an der Prenzlauer Chaussee (mit Zufahrt), Parkplatz am Langen Grund.
    Höfe folgen den Gebäudeumrissen, die übrigen Flächen sind aus dem Luftbild abgelesen.
  - Straßen: Mittellinie durch die Straßennamen des Luftbilds, 20 m über das Bild hinaus verlängert; Breite geschätzt
    (Prenzlauer Chaussee 9 m, Langer Grund 5 m). Der Lange Grund ist auf dem Luftbild kaum als Fahrbahn zu erkennen.
  - Ansicht: Standardansicht unverändert (gleicher Transform, gleiche SVG-Größe); die SVG zeichnet jetzt über ihren
    viewBox hinaus (`overflow: visible`), deshalb sind im Vollbild und am unteren Rand der eingebetteten Karte auch
    Teile der Umgebung zu sehen. Beim Wechsel ins Vollbild bleibt die Drehung erhalten. Suchtreffer außerhalb des
    sichtbaren Bereichs (z. B. Parkplatz am Langen Grund) werden in die Mitte geholt.
  - Prüfung im Browser: Klicktest Etage 1/2/3 – weiterhin 79/76/52 Gebäudeflächen erreichbar, dazu je 11 Außenflächen
    (auch außerhalb des alten Ausschnitts); Drehen per Rechtsklick-Ziehen und Zwei-Finger-Geste, Kompass, Zurücksetzen,
    Suche, Vollbild auf Handygröße; Raumnamen und Schilder bleiben gedreht lesbar; keine Konsolen- oder Serverfehler.

- 07.12.2026, Nachmittag (Auftrag: alles noch einmal mit den Fotos und der neuen PDF-Skizze abgleichen, am Ende alle
  Fragen zusammenfassen) – **M17.**
  - PDF: 11 Seiten. Seite 1 = gedrehtes Luftbild mit Straßennamen, Seiten 2–4 = Ebenen-Überlagerungen, Seite 8 =
    handgezeichnete Skizze mit Raumnummern/-namen und Außenanlagen, Seite 9 = Legende (rot Zaun, dunkelgrün Tore,
    hellblau Sportanlagen, lila Treppen, dunkelblau Parkplätze, hellgrün Fahrradständer, rosa/gelb Eingänge, F =
    Feuerwehrstellplatz) und Drohnenfoto. Die Seiten sind in den Achsen von `CAMPUS_FRAME` gezeichnet.
  - Bezug zur Karte: Das Luftbild von Seite 1 (eingebettetes Bild, 1272 × 1987 px) per SIFT-Merkmalsabgleich auf das
    Luftbild der Karte bezogen (1651 Punktpaare, Restfehler 0,5 px, Maßstab 0,588, Drehung −38,2°). Damit lassen sich
    Seitenpixel direkt in Kartenkoordinaten umrechnen; die Gebäudeecken der Skizze treffen die Karte auf ≤ 1,5 m.
    Die farbigen Striche wurden nach Farbe getrennt, als Mittellinie umgerechnet und mit dem Luftbild verglichen.
  - Räume (Skizze = heutiger Stand, Fluchtpläne = Wände):
    - Haus 3: oben 041 Mathe, 043 „Pb“ (als Politische Bildung eingetragen), 045 Mathe; unten 040, 042, 044 (Kursräume),
      046 „Raum mit Bühne“ über zwei Raumbreiten (Trennwand des Fluchtplans von 2014 weggelassen, beide Türen
      bleiben), „Theater-Kostüme“ (ohne Nummer); WC Damen oben, Herren unten. Passt jetzt zur Etagentafel (040–046).
    - Haus 1 UG: Kunst = 011, der frühere Musikraum = 013 (Name offen), beide Vorbereitungsräume = Kunst,
      Werkstattbereich = Hausmeister.
    - Haus 5: Musik = 155, Raum darüber = Informatik 255; WCs unten Herren, oben Damen (barrierefreies WC unverändert).
    - Essenraum heißt jetzt Mensa.
    - Unverändert, weil schon passend: Feldschule (alle Nummern, W/M, Lehrerzimmer, Musikschule Barnim,
      Vorbereitungsraum), Haus 2 (130–134 / 230–234, 220, Sekretariat, Schulleitung, Technik/Reinigung, Aula, Bühne,
      Umkleiden, kleine Turnhalle), die „A“-Kästchen der Skizze = die beiden Aufzüge an Haus 2 (schon in der Karte).
  - Außenanlagen: Schulhof → Hof 1, Kleinspielfeld → Hof 2 (Ballsportplatz), Innenhof → Hof 3, Laufbahn → Sprintbahn;
    „Hof an der Feldschule“ entfällt, stattdessen das Beach-Volleyballfeld (Sandfläche, deckt sich mit dem Luftbild).
    Neu: Basketballplatz, zwei Fahrradständer, zwei Außentreppen an der Westseite von Haus 3 (beide auf dem Luftbild
    erkennbar), Feuerwehrstellplatz (Schild „F“, Fläche nur angedeutet), Schulzaun (gestrichelt) mit sechs Toren
    (grün). Der Parkplatz an der Prenzlauer Chaussee reicht laut Skizze und Luftbild weiter nach Nordosten – angepasst.
  - Nicht übernommen (Bedeutung unklar, siehe §11): blaue Dreiecke, „Lehrer /“-Text in Haus 5, „Team Sofa“, „RIP“,
    Schulsozialarbeiter, Kopierraum, Krankenzimmer, Nummern 150–152 / 250–252.
  - Neue Darstellung: `OutdoorKind` um `sand`, `fahrrad`, `treppe`, `feuerwehr` erweitert; Treppen mit Stufenlinien;
    Zaun und Tore als Linien unter der Gebäudemaske; Schilder (P, F) über `OUTDOOR_STYLE.signs`.
  - Prüfung: `tsc` sauber; im Browser alle neuen Flächen anklickbar (nichts liegt darüber), Info-Karte, Suche
    („Mathe“, „155“, „Mensa“), Vollbild; keine Konsolenfehler.
- 08.12.2026: M18a/M18b (Antworten des Nutzers zur Skizze, Bilder 36–50 im Chat).
  - Bedienung: Ebenen heißen 0/1/2, Start auf Ebene 1; Kompass erscheint nur, wenn die Karte gedreht ist; das
    Drei-Punkte-Menü nur im Vollbild; Schutzeinrichtungen standardmäßig aus; Vollbild-/Kompass-Knöpfe 32 px groß
    mit 44 px Touch-Fläche (wie Google Maps).
  - Haus 3: Nummern nach der isometrischen Übersicht (unten 042–049, 048 „Raum mit Bühne“, 049 Lehrerzimmer).
  - Haus 1 UG: 013 = Fachraum Kunst 2; Treppe im Gang nach dem schärferen Verbinder-Ausschnitt (Stufenband, Lauf an
    der Westwand nach Norden hinauf, Tür bei y −1,63); nördlicher Aufzug ergänzt (fährt Ebene 0–2).
  - Haus 2: 221 Kopierraum, 120 Sekretariat mit Krankenzimmer, WCs 125/126 und (Haus 1) 207/209 als Herren/Damen;
    OG: südlicher Aufzug (nur Ebene 1–2) mündet in die offene Westhälfte von 222, Osthälfte = Raum der Stille; die
    Treppe Ost gibt es im OG nicht mehr (halbhohe Mauer, Luftraum); Aula nach …_Plan3v3_Ausschnitt_Aula.jpg:
    Außentreppe und Notausgang weiter nördlich (Podest y −37,8 … −36,34), Bühnenstufen, Seitentür, Hintertür mit
    Stufen, Bühnenkante als dünne Linie. (Überholt: seit 13.12.2026 liegen Aula-Südwand, Notausgang und Podest
    rund 2 weiter südlich, siehe Protokoll vom 13.12.2026.)
  - Haus 5: Theaterraum mit Bühne (EG), DS-Sammlung mit Kostümen; OG: Sofaecke „Temu-Sofa“, Lehrerzimmer mit
    Teeküche, Luftraum statt Nebenraum, mobile Trennwand Gruppen-/Konferenzraum. Feldschule: mobile Trennwand 050/051.
  - Verbinder UG nach …_Ausschnitt.jpg: Zugang zur Heizung über Tür und Podest am Nordende des Fluchtwegs (offen in
    den Ostteil der Heizung, Treppe hinunter); die angenommene Tür Archiv 2 → Treppe und Treppe → Technikraum
    entfallen; Tür Archiv 3 am Ostende des Flurs, Tür Archiv 4 schlägt in den Flur.
  - Engine: `voids` (Luftraum, schraffiert, mit Beschriftung) und `partitions` (mobile Trennwand, gestrichelt).
  - Werkzeug: Pläne lassen sich ohne Browser prüfen – `jiti` lädt `lib/school-map/plan/index.ts`, ein kleines
    Skript zeichnet eine Ebene als PNG (sharp).
- 08.12.2026: M18c Außenanlagen nach den Antworten und dem DOP20-Luftbild (nur im Browser angesehen, nichts
  heruntergeladen; 1 Karteneinheit ≈ 1,31 m):
  - Neu: Wirtschaftshof (eingezäunt, mit Parkplatz und Müllplatz), Zugangswege als gepufferte Linien
    (`OUTDOOR_PATHS`: Tor Langer Grund → zwischen Sporthalle und Haus 3 → Hof 1, Parkplatz an der Sporthalle,
    Fahrradständer → Wirtschaftshof, Feuerwehrzufahrt Prenzlauer Chaussee → Hof 3, Zufahrt Parkplatz Süd, Zufahrt
    Sprintbahn), Schilder P (alle Parkplätze) und F (Hof 3 = Feuerwehrstellplatz und Sammelplatz), Weitsprung-Anlauf
    bis in den Beach-Volleyball-Sand, Außen-Essbereich nördlich des Mensa-Vorraums.
  - Geändert: Garten zwischen Haus 1 und Haus 3 ist nur noch eine Grünfläche ohne Namen; der Hof nördlich von Haus 2
    gehört zum Wirtschaftshof; Fahrradständer beidseitig, rund 75 m; Straße Langer Grund 1–2 Einheiten nach Süden
    verschoben (passt jetzt zum Luftbild); Parkplatz NW heißt „Parkplatz an der Sporthalle“.
  - Haus 1, 2, 3 und 5 nennen in der Beschreibung die Bergschule (damit die Suche den Begriff findet).
- 08.12.2026: M18d Überschneidungen der Ebenen. Bisher schnitt die Maske der Außenanlagen die Umrisse *aller* Ebenen
  aus – Gebäude, die es auf der gezeigten Ebene nicht gibt, erschienen als schwarze Löcher. Jetzt zeichnet
  `renderFootprints(floor)` alle Umrisse als dezente „Dachflächen“ (7 % Vordergrundfarbe, als Gruppe, damit sich
  Überlappungen nicht verstärken) und deckt darüber die Gebäude der gezeigten Ebene (`floorFootprints`: Pläne dieser
  Ebene + Gesamtumrisse mit Zustand „visible“) in der Hintergrundfarbe der Karte ab. Die Farbe kommt aus der
  CSS-Variable `--map-bg` am SVG (Karte: `--card`, Vollbild: `--background`); auch die Türaussparungen nutzen sie
  jetzt, vorher waren sie im Vollbild etwas heller als der Hintergrund. Geprüft auf Ebene 0, 1 und 2 (auch der Fall
  aus Bild 45: Haus 5 OG neben dem Sporttrakt).
- 08.12.2026: M18e Einstellungen im Burger-Menü: „Darstellung“ App / Web. Die Wahl steht in `localStorage`
  (`gwi-design`) und als `data-design` an `<html>`; ein kleines Skript im `<head>` (`lib/design.ts`) setzt sie vor dem
  ersten Zeichnen, damit nichts flackert. Ohne gespeicherte Wahl startet die installierte App (PWA, standalone) im
  App-Design, der Browser im Webdesign (wie bisher).
  - App-Design: Leiste unten mit Startseite, Schulplan, Anmelden, Impressum; im Querformat als Leiste links.
    Platzbedarf über `--app-bar-bottom` / `--app-bar-left` (globals.css); `body` bekommt den Abstand, `min-h-page`
    ersetzt `min-h-screen` auf den Seiten. Die Vollbild-Karte endet an der Leiste, die Leiste bleibt also sichtbar;
    die Höhe für das Bottom-Sheet misst jetzt die Unterkante der Karte statt der Fensterhöhe.
  - Startseite: Fußzeile im normalen Fluss statt `absolute` (überlappte im Querformat den Text).
  - Geprüft im Browser: 375 × 812 (hoch) und 812 × 375 (quer), Webdesign unverändert.
- 08.12.2026: M18f Türen. Der Nutzer meldete noch viele falsche Türen (z. B. 041, 043, 045). Alle Ebenen wurden noch
  einmal mit den Fluchtplänen abgeglichen: Türlagen je Raum zwischen den Wänden interpoliert (statt einer Umrechnung
  für das ganze Foto), zur Kontrolle die Plantüren als Overlay auf die Fotos gezeichnet.
  - Haus 3: alle Türen neu (041–049, WCs; die Flurtüren schlagen in Fluchtrichtung auf). Die Technik ist nur über den
    Vorraum des WC Herren erreichbar; die Nische am Westausgang ist eine Öffnung ohne Tür.
  - Haus 1 EG: Türen 104–118 neu vermessen (mehrere lagen 0,5–1 m daneben, 104 und 118 schlugen falsch herum auf),
    neue Verbindungstür 112 ↔ 111, Lehrerzimmer 116, Türen am Foyer. Haus 1 OG: Biologie → Sammlung und Flur →
    Treppenhaus.
  - Haus 2 EG, Sporttrakt nach dem Plan 2026: Technik nur über Umkleide 2, WC/Duschen 2 und 3 mit eigenen Türen,
    neue Flurtür zum Sporttrakt, Außentür, Notausgang und Geräteraum 1 der Halle.
  - Haus 2 OG: alle Raumtüren lagen rund 0,5 m zu weit westlich, die Tür von WC-D liegt am Ostende des Raums;
    Kopierraum, 220 und die Tür zum Treppenraum schlagen in Fluchtrichtung auf. Haus 2 UG: Windfangtür leicht
    verschoben.
  - Feldschule: die Klassenraumtüren schlagen in die Klassenräume auf (nicht in den Flur), 051 liegt am Südende des
    Raums; Lehrerzimmer, WC Mädchen (Vorraum am Südende) und Windfangtür (in Fluchtrichtung) korrigiert.
  - Sporthalle: Duschtüren mit den Bändern am Mittelsteg; Nebenraum 2/3 sind schmaler (Wand bei x 3,68), ihre Türen
    schlagen in den Nebenraum auf; WC 3 liegt weiter westlich (nach Foto 3, auf dem Ausschnitt ohne Türblatt).
  - Ohne Änderung geprüft: Haus 1 UG, Haus 2 EG (Flügel, Foyer, Westeingang), Haus 5 EG/OG, Mensa, Verbinder UG.
- 08.12.2026: M18g Treppen.
  - Außentreppe West an Haus 1: Sie liegt jetzt außerhalb des Gebäudes (x −0,3–1,65 vor der Westwand; seit 13.12.2026
    x −2,13 … 0, Westwand bei x 0); der Umriss
    von Haus 1 EG/OG endet an der Westwand. Räume mit `outside: true` (neuer Gebäudestil „exterior“) werden mit
    dünner Kante und heller Tönung statt mit Wänden gezeichnet, ohne Fenster. EG: Podest am Ausgang, ein paar Stufen
    nach Süden ins Freie, zwei Läufe nach Norden hinauf; OG: Podest und die zwei Läufe hinunter.
  - Hoftreppen: In der Skizze sind nur die zwei Treppen an der Stirnseite von Haus 3 lila (die drei anderen lila
    Treppen liegen in Haus 1 und Haus 2). Die Treppe an der Südwestecke lag zu 39 % unter Haus 3 und ist jetzt vor
    die Stirnwand gerückt (Haus-3-Koordinaten x 34,49–37,8, y −4,0..1,7, wie in der Skizze neben der Südreihe und
    etwas über die Südwand hinaus). Die Treppe am Notausgang lag schon außen und bleibt.
  - Annahme: Beide Treppen liegen direkt an der Stirnwand auf dem Weg zwischen Sporthalle und Haus 3; das Luftbild
    ist dort gegen die Gebäude um einige Meter verschoben und gibt die Lage nicht genauer her.
- 08.12.2026: M18h Wege (erster Teil).
  - Darstellung: Alle Wege werden als eine gemeinsame Fläche gezeichnet (Deckkraft der ganzen Gruppe), die Kante
    nur außen um alle Wege zusammen (doppelt breiter Strich, die innere Hälfte liegt unter einer Maske aus den
    Wegen). An Kreuzungen und Einmündungen gibt es damit keine inneren Kanten und keine dunkleren Überlappungen
    mehr. Unter Höfen und anderen Flächen werden Wege nicht gezeichnet, sie scheinen also nicht mehr durch;
    Wegenden dürfen deshalb in eine Fläche hineinragen. Klickbar bleibt jeder Weg einzeln (transparente Fläche).
  - Weg Langer Grund → Hof 1: beginnt am Straßenrand (nicht mehr in der Straße), läuft direkt vor der Stirnwand von
    Haus 3 über beide Außentreppen (vorher zum Teil unter Haus 3), dann zwischen Kelleranbau von Haus 1 und
    Kleinspielfeld nach Süden und biegt in Hof 1 ein. Die Grünfläche zwischen Haus 1 und Haus 3 reicht jetzt bis an
    den Weg.
  - Weg vom Parkplatz an der Sporthalle: beginnt am Parkplatz, endet jetzt im Weg zwischen Sporthalle und Haus 3
    (vorher 2 m davor zu Ende).
  - Neu: Weg von Hof 1 zur Prenzlauer Chaussee. Annahme nach dem DOP20 und dem Schrägluftbild der Skizze: gerade
    von der Südspitze von Hof 1 am Aula-Flügel von Haus 2 entlang, zwischen Parkplatz und Fahrradständer zum
    südlichen Tor an der Parkplatzeinfahrt (das Tor liegt genau auf der Linie des Wegs, rund 2 m vom Parkplatzrand).
  - Zufahrten: Feuerwehrzufahrt beginnt senkrecht am Straßenrand und reicht bis an Hof 3 (vorher blieb ein Spalt);
    Parkplatz- und Sprintbahnzufahrt reichen bis an den Straßenrand.
- 08.12.2026: M18h Basketballplatz und Fahrradständer an der Prenzlauer Chaussee (Antworten des Nutzers).
  - Der Nutzer hat den neuen Weg von Hof 1 zum südlichen Tor bestätigt.
  - Basketballplatz: laut Nutzer rund 15 × 15 m (DOP20 und Luftbild zeigen nur die dunkle Fläche von gut 8 m).
    Ausrichtung wie die dunkle Fläche, von der Feuerwehrzufahrt aus Richtung Straße und Fahrradständer vergrößert;
    0,5 m Abstand zur Feuerwehrzufahrt, 0,7 m zum Zaun.
  - Fahrradständer: laut Nutzer die ganze Pflasterfläche zwischen dem Weg am Parkplatz, dem Aula-Flügel von Haus 2
    und dem Basketballplatz (rund 13,5 × 18,5 m, statt des schmalen L aus der Skizze).
- 08.12.2026: M18i Abgleich mit dem Infrarot-Luftbild (vier Ausschnitte vom Nutzer, rot = Bewuchs).
  - Einpassung: Merkmale (SIFT) zwischen dem Blaukanal des Infrarotbilds und dem Grünkanal der DOP-Ausschnitte,
    daraus je Ausschnitt eine affine Abbildung auf die Karte. Dächer von Sporthalle, Haus 2, Haus 5, Feldschule und
    Mensa liegen damit auf rund 1 m genau auf den Umrissen; Kleinspielfeld, Sprintbahn, Weitsprung, Beachvolleyball,
    Parkplätze, Fahrradständer am Langen Grund, Hof 1, Hof 3, der Garten an Haus 3 und die Wege passen.
  - Neue Grünflächen (ohne Beschriftung, wie der Garten): Rasen zwischen den Fahrradständern am Langen Grund, Haus 3
    und der Mensa bis an den Wirtschaftshof (Pflaster nordöstlich der Mensa ausgespart); Rasen östlich und südlich
    von Haus 5 bis zum Zaun und zur Feuerwehrzufahrt; Hecken- und Gehölzstreifen an der Sporthalle (Feldseite und
    zwischen Sporthalle und Hof 2) und entlang der Sprintbahn.
  - Zaun Südwestseite: lag bis zu 7 m im Acker. Das Bild zeigt direkt neben der Sprintbahn einen rund 3,5 m breiten
    Heckenstreifen und dann das Feld; der Zaun liegt jetzt parallel zur Sprintbahn 3,75 m neben ihr (Feldkante).
  - Basketballplatz: Der dunkle Belag ist im Infrarotbild und im DOP20 gut 8,5 × 10 m groß; seine Nordwestkante liegt
    2,4 m weiter südöstlich, seine Nordostkante 3,8 m weiter nordöstlich als bisher gezeichnet (die alte Fläche
    schnitt den Belag ab und reichte 9 m in Hecke und Bäume). Der Platz beginnt jetzt an diesen beiden Kanten und
    reicht laut Nutzer 15 m Richtung Fahrradständer; Richtung Straße nur 11,6 m, weil dort nach 12 m der Zaun kommt.
    Die Fahrradfläche reicht weiter bis an den Platz.
  - Feuerwehrzufahrt: die Pflasterkante liegt 1–2 m nördlicher, südlich davon ist Rasen; Mittellinie verschoben.
  - Wirtschaftshof: die Pflasterfläche hinter dem Tor reicht bei y −11 … −7 rund 2 m weiter nach Osten, an der
    Einfahrt (y −14 … −12) ist es 3 m schmaler; Grenze zur Grünfläche angepasst.
  - Nicht geändert: Haus 3 und die Außentreppe an seiner Südwestecke (siehe 11).
- 08.12.2026 (abends): M18j Antworten des Nutzers zum Luftbild, dazu zwei Farb-Luftbilder (gleiche Befliegung wie das
  Infrarotbild, über rund 2.700–3.500 SIFT-Punkte je Bild auf die Infrarot-Ausschnitte und damit auf die Karte
  eingepasst; `rgb/5x_to_map.npy` im Arbeitsordner).
  - Haus 3 (Nutzer: „das Luftbild wird ja wohl kaum lügen“): Traufen des Walmdachs über Helligkeitsprofile gemessen
    (x −4,6 / 30,55, y −13,1 / +1,5, schmaler Teil bis −7,35, Knick bei 14,2); Wände 0,4 m innerhalb (Dachüberstand
    angenommen). Neuer Umriss x −4,22 … 30,15, breiter Teil y −12,7 … 1,1, schmaler Teil ab −6,85; der Gang zum
    Verbinder bleibt. Räume in x mit 0,874 skaliert, in y nach den Anteilen des Fluchtplans (Nordräume 5,85 m, Flur
    1,95 m, Südräume 6,0 m), Türen mit unveränderter Breite. Die Proportionen des Fluchtplans (2,5 bzw. 4,5) passen
    zu den neuen Maßen. Hilfsumrisse `haus3`, `L1oB`, `nTal` in `data.ts` mitgezogen.
  - Außen an Haus 3: Grünfläche am Langen Grund bis an die neue Nordwand und als Beet vor der Stirnseite; Weg
    zwischen Sporthalle und Haus 3 führt nach dem Luftbild über einen Vorplatz (neu, Teil der Wegfläche) vor dem
    Westausgang und dann direkt an der Stirnwand nach Süden; die Treppe an der Südwestecke liegt in diesem Weg
    (x 31,35–34,35, y −2,4 … 2,2; Stufenkanten bei verstärktem Kontrast erkennbar). Das Gebüsch zwischen diesem Weg
    und der Sporthalle gehört jetzt zum Grünstreifen an der Sporthalle; der Garten reicht bis an Südwand und Weg; der
    Außen-Essbereich spart die Ecke des WC-Trakts aus.
  - Basketballplatz (Nutzer: „vermutlich hattest du recht“): auf den dunklen Belag gelegt, rund 8,4 × 9,9 m; die
    Fahrradfläche endet am Heckenstreifen 1 m davor.
- 08.12.2026 (spät): M18m Prüfung aller Überschneidungen und Wanddicken (Nutzer: Überlappungen sollen zueinander
  passen; nur Außenwände dick). Geprüft per Rasterung (20 px/m) im Arbeitsordner: Räume je Plan untereinander und
  gegen den Umriss, Umrisse je Ebene, Hilfsumrisse aus `data.ts` gegen Pläne, Außenflächen untereinander, Wege und
  Straßen gegen Flächen; dazu Umrisskanten, die eine andere Umrisskante derselben Ebene teilen oder ihr bis 0,9 m nahe
  kommen.
  - Dicke Wände im Gebäude: 7 Stellen (39 m), an denen zwei Pläne dieselbe Wand als Außenwand zeichneten – Haus 1 EG
    / Foyer, Haus 2 / Verbindungsgang (EG und OG), Haus 1 UG / Haus 3 / Essenraum / Verbinder – dazu die Aufzugsschächte
    an Haus 1 und Haus 2. Neu in der Engine (`plan/index.ts` `sharedWalls`, `engine.ts` `ringPieces`): solche
    Abschnitte werden automatisch als Innenwand gezeichnet, bekommen keine Fenster, Türen darin schneiden nur die
    dünne Wand; die Außenwand endet dort mit eckigem Abschluss. Keine Doppelwände (parallel bis 0,9 m) gefunden.
  - Außenflächen: Parkplatz und Müllplatz liegen im Wirtschaftshof – Flächen, die ganz in einer früher gelisteten
    Fläche liegen, werden jetzt aus ihr ausgeschnitten (`areaPath` in `outdoor.ts`), sonst mischen sich die halb
    durchsichtigen Farben. Beachvolleyball ragte 1,2 m auf die Sprintbahn (Ecke an der Bahnkante abgeschnitten), der
    Weg an der Stirnwand von Haus 3 lag bis 0,35 m unter dem Garten (jetzt parallel zur Wand, bündig), die Einfahrt
    des Parkplatzes Süd ragte 0,9 m auf die Prenzlauer Chaussee (endet jetzt am Straßenrand).
  - In Ordnung gelassen: Treppen, die im Weg liegen (Haus 3), Wegenden unter Höfen und Parkplätzen, ein 0,75 m
    breiter Schacht ohne Raum in Haus 1 UG (zwischen Werkstatt, HAR-Elektro und Kunst), der graue Foyer-Umriss im OG,
    der genau unter der Außenwand von Haus 1 liegt.
- 08.12.2026 (spät): M18l Fluchtplan „Schulgebäude 5, Obergeschoss, Stand Juli 2026“ (Pläne 1 und 2; Nutzer: im
  markierten Teil – Verbindungsgang und Ostende von Haus 2 – ist nur die eingezeichnete Treppe Quatsch).
  - Annahme: gemeint ist die L-Treppe am Ostende von Haus 2 (frühere Treppe Ost) – die gibt es laut Nutzer im OG
    nicht mehr; die Karte zeigt dort weiter Luftraum hinter einer halbhohen Mauer.
  - Verbindungsgang: Rampe (Nordhälfte, Keil-Symbol wie auf dem Plan) und Treppe (Südhälfte) nebeneinander bei
    y −22,4 … −25,8 (Foto-x 610 … 762,5; y = −18,76 − (px − 446,75)/44,8). Vorher eine Treppe in der Mitte
    (y −21,4 … −27,1 nach dem Plan von 2024). Brandmelder am Westende ergänzt.
  - Haus 2 OG: Der Plan von 2026 und noch einmal der von 2011 (…_Plan1v3_Ausschnitt.jpg, 35,5 px/m quer) zeigen den
    Flur rund 2,3–2,4 m breit; die Unterrichtsräume sind halb so tief wie das Haus (4,9 m) und beginnen wie im EG
    bei y −20,16 (vorher −19,23 aus den Vektor-Räumen). Raumwände 230–234, Türen und Treppenraum West (−20,02 →
    −20,16) angepasst. Der frühere Treppenraum Ost reicht wie im EG ab x 57,62: Vorraum mit Tür vom Flur (Plan 2026)
    und Öffnung zum Verbindungsgang, nördlich davon Luftraum hinter der halbhohen Mauer; Vorbereitung 228 endet an
    dieser Wand.
  - Haus 5 OG: Technikraum → Elektro (mit Tür), „Nebentreppe“ → Heizung (Treppe entfernt), Gruppen-/Konferenzraum
    → zweimal Allg. Unterricht (mobile Trennwand bleibt), WC 4 → Sammlung; Lehrerzimmer und Informatik bestätigt.
    Wandlagen unverändert nach dem Plan von 2024 (der Plan von 2026 ist dort ungenauer, z. B. Heizung nur ~1,3 m).
- 08.12.2026 (abends): M18k Haus 1 UG Ostteil nach dem neuen Fluchtplan „Schulgebäude 1, Untergeschoss, Stand Juli
  2026“ (Foto des Nutzers, gleiche Ausrichtung wie der Plan von 2011; Maßstab über West- und Ostwand der Halle und
  Süd-/Nordwand, 39,5 bzw. 38,1 px/m). Die Küche liegt auf 0,2 m dort, wo sie schon nach 2011 lag – die Einpassung
  passt. Neu: Speiseraum (x 34,2 … 42,08, Nordhälfte), Flur nach Osten mit Ausgang Ost, Kiosk, Umkleide und zwei WCs
  in der Südostecke; die Halle mit den Stützen (Cafeteria 002) reicht bis zur Flurtür bei x 36,1. Türen nach dem
  Plan, die Kiosktür ist angenommen (auf dem Foto verdeckt). Feuerlöscher und Brandmelder am Ostflur ergänzt.
- 09.12.2026 (01:54, geplanter Lauf nach 12): Schritt 0 – Grundlinie mit sichtbarem Browserbereich, gleiche Methode
  wie 12.1: Zoom 0,5 (306 Knoten) Median 6,8 ms, 90 % 32,2 ms, max. 38 ms; Zoom 4,2 (515 Knoten) Median 12,4 ms,
  90 % 61,4 ms, max. 98 ms. Bildabstände per `requestAnimationFrame` nicht messbar: Das Fenster war nicht im
  Vordergrund, der Browser gab nur etwa ein Bild pro Sekunde. Ab Schritt 1 wird `requestAnimationFrame` während der
  Messung durch einen sofortigen Takt (MessageChannel) ersetzt, damit gebündelte Arbeit mitgezählt wird.
  - Stolperstein beim Testen: Der Service Worker der App (`public/sw.js`) liefert `/_next/…`-Dateien „cache-first“.
    Im Dev-Modus haben die Chunks feste Namen, daher lief im Browser alter Code (Hydration-Fehler, Server neu, Client
    alt). Abhilfe beim Testen: `caches.delete('gw-insider-v1')` und neu laden. In Produktion sind die Namen gehasht,
    dort tritt das nicht auf (siehe 11).
- 09.12.2026: M19a Schnelle Gewinne. Gebäudeformen nur noch mit `transition-colors` (vorher `transition-all`, das bei
  jedem Zoomschritt die Strichstärke 200 ms lang animierte); Strichstärke der Gebäudeumrisse als
  `calc(1,2px / var(--map-zoom))` – die Variable sitzt nur an den beiden Gruppen der Gebäudeformen, nicht am ganzen
  SVG (sonst müsste jeder Zoomschritt alle Knoten neu stylen); `renderBuildingShape` braucht keinen Zoom mehr;
  Straßenbeschriftungen in einem Durchlauf statt rekursiv; `commitView` setzt die Ansicht sofort in `viewRef` und
  rendert höchstens einmal pro Bild (`requestAnimationFrame`). Messung (3 Läufe, Spanne): Zoom 0,5 Median 7,6–13,9 ms,
  90 % 21–35 ms; Zoom 4,2 Median 13–16 ms, 90 % 33–56 ms. Der Dev-Modus streut stark; der große Gewinn soll aus
  Schritt 2 kommen (kein React-Render während der Geste). Strichstärke bei Zoom 4,233 geprüft: 0,2835 px = 1,2/4,233.
- 09.12.2026: M19b Gesten ohne React-Render. `applyView` setzt bei jedem Gesten-Schritt nur das `transform` der
  Kartenebene und die CSS-Variablen `--map-zoom` (Strichstärke der Gebäude) und `--map-u` (Größe der
  Außenbeschriftungen und Schilder, neu: Schrift `calc(11px * var(--map-u))`, Schilder in Pixeln gezeichnet und mit
  `scale(var(--map-u))` skaliert) direkt am DOM. React bekommt die Ansicht nur einmal pro Bild bei Drehung (Beschriftungen
  bleiben aufrecht), beim Wechsel der Detailstufe der Pläne (`planLod`: 0 Wände, 1 Details ab Zoom 1,8, 2 Raumnamen ab
  2,6) oder beim Verlassen/Erreichen der Standardansicht; sonst 150 ms nach dem letzten Schritt bzw. sofort bei
  `mouseup`/`touchend`/Animationsende (dann werden die Außenbeschriftungen neu verteilt). Die Ebenen der Karte sind
  gemerkte Komponenten in `lib/school-map/layers.tsx` (Außenanlage, Dächer, Außenbeschriftungen, Gebäudeformen, Pläne
  nach Detailstufe, Schilder + Auswahl). Ein `useLayoutEffect` setzt nach jedem Render wieder die neueste Ansicht.
  - Getestet im Browser: Mausrad (Transform sofort, Details/Raumnamen/Zurücksetzen-Knopf ein Bild später), Ziehen,
    Drehen mit rechter Taste und Umschalt + Mausrad (Straßennamen bleiben aufrecht), Zwei-Finger-Pinch und Verdrehen
    (Drehung erst ab 12°) per Touch-Ereignissen, Ein-Finger-Verschieben, Kompass (nach Norden), „Zoom zurücksetzen“,
    Ebenen 0/1/2 bei Zoom 3,2 (Ansicht bleibt), Raum anklicken, Suche „Kiosk“ (Ebene 0, Karte schwenkt hin), Vollbild
    hin und zurück. Einen Doppelklick-Zoom gibt es in der Karte nicht.
  - Messung (2 Läufe): Gesten-Schritt Zoom 0,5 Median 2,5–4,1 ms, 90 % 5,7–6,9 ms (vorher 6,8/32,2); Zoom 4,1 Median
    7,5–13,2 ms, 90 % 12,4–15,9 ms, max. 24 ms (vorher 12,4/61,4/98). Davon reine DOM-Arbeit (Transform, Variablen,
    Stil) nur 2,4 ms Median; der Rest ist Mausrad-Handler, Dev-Modus und Taktung. Einmal am Ende der Geste rendert React
    für 19–24 ms (Median).
- 09.12.2026: M19c Deckende Mischfarben statt Masken. Alle Außenflächen, Straßen und Wege sind deckend:
  `color-mix(in srgb, <Farbe> x %, var(--map-bg))` statt `<Farbe>/x` – über dem Kartengrund dieselbe Farbe, aber
  Überlappungen werden nicht mehr dunkler oder heller, die spätere Fläche deckt die frühere ab. Reihenfolge: Straßen →
  doppelt breite Wegkante → Wegflächen → Flächen → Stufen → Zaun und Tore (jetzt über den Flächen) → Dächer. Die Dächer
  (alle Grundrisse, `OUTDOOR_STYLE.roof`) sind deckend und decken die Außenanlage unter den Gebäuden ab – damit
  entfallen alle drei SVG-Masken (Außenbereich unter Gebäuden, Wegfläche, Wegkanten) und die Gruppen-Deckkraft von
  Wegen und Dächern. Hover auf Flächen deckend in der Primärfarbe, auf Wegen weiter als Tönung über der Wegfläche.
  - Bildvergleich vorher/nachher (5 Ansichten, gleiche Schritte: Karte im Seitenfluss Ebene 1 Zoom 1 und gezoomt auf
    die Wege an der Sporthalle; Vollbild Ebene 0 Zoom 1, Ebene 2 gezoomt auf Hof 3, Ebene 1 gezoomt auf Zaun, Tore,
    Langer Grund): mittlere Abweichung 0,1–1,5 von 255, zwei Ansichten ohne jeden Unterschied über dem JPEG-Rauschen.
    Sichtbar anders nur Überlappungen: Die Tore sind jetzt durchgehend gleich grün (vorher heller, wo eine Straße oder
    ein Weg über ihnen lag), die gemeinsame Kante von Fahrradständer und Grünfläche ist einen Hauch dunkler (vorher
    lagen dort zwei halbdurchsichtige Füllungen übereinander). Die Karte im Seitenfluss (`--card`) und im Vollbild
    (`--background`) mischen jeweils mit ihrem eigenen Grund. Die App hat nur ein dunkles Farbschema.
  - Messung: 221 statt 326 Knoten (Zoom 0,5), 430 statt 524 (Zoom 4,1). Gesten-Schritt Zoom 0,5 Median 2,2 ms,
    90 % 3,5–4,4 ms; Zoom 4,1 Median 5,7–7,4 ms, 90 % 9,4–13,2 ms. Render am Gestenende 17–22 ms. Das Zeichnen selbst
    (dort wirkten die Masken) lässt sich im verdeckten Browserbereich nicht messen.
- 09.12.2026: M19d Geometrie-Prüfung im Repo: `tools/schulplan/check-geometry.ts`, Aufruf `npm run check:schulplan`
  (über das schon installierte `jiti`, keine neue Abhängigkeit). Die Prüfungen aus M18m (bisher Python/OpenCV im
  Arbeitsordner) in TypeScript: Rasterung in `Uint8Array`-Masken, Zelle zählt mit ihrem Mittelpunkt, Überlappungen
  unter 0,05 Dicke werden weggeätzt. Erster Lauf: dieselben Ergebnisse wie M18m – 38,9 gemeinsame Wand in 7 Paaren,
  9 Befunde, alle bekannt und als Ausnahme mit Begründung eingetragen: Schacht in Haus 1 UG (G), grauer Foyer-Umriss
  unter der Wand von Haus 1 im OG (D), sieben Wegenden bzw. Treppen unter Höfen, Treppen, Wirtschaftshof und
  Parkplatz Süd (F). Gegentest: alte Beachvolleyball-Ecke wieder eingesetzt → Befund E „beachvolleyball und laufbahn
  überlappen“, Exit-Code 1; danach zurückgesetzt. Laufzeit etwa 4 s.
- 09.12.2026: M19e Hilfsumrisse aufgeräumt. Vorher per Rasterung (20 Zellen je Einheit) jeden Gesamtumriss aus
  `data.ts` mit den Plänen verglichen:
  - Deckungsgleich mit Plänen (Abweichung 2–19 mm): `building2` = `fs-eg`, `haus3` = `h3`, `haus5` = `h5-eg`,
    `essenraum` = `essen`, `nTal` = `h3` + `essen`. Diese übernehmen den Umriss jetzt mit `planOutline(…)` aus
    `plan/index.ts` (hängt die Ringe der Pläne aneinander; die gemeinsame Wand Haus 3/Mensa bleibt als Linie, wie
    vorher im alten `nTal` – beide Pläne liegen dort 4,6 cm auseinander, unter einem Pixel).
  - `Bergs-komp` (Ebene 1 sichtbar) lag bis auf den überdachten Gang am Sporttrakt (36 m², außerhalb der Wand laut
    Fluchtplan) und einen 1,3 m breiten Streifen an der Außentreppe West von Haus 1 (6,6 m²) nur unter den Plänen.
    Bildvergleich mit/ohne: Außenwände gleich (die Pläne zeichnen sie), nur der Gang erscheint jetzt als Dachfläche
    statt als Gebäudeinneres → gelöscht.
  - `L1oB` und `zaub` waren seit M9/M10 überall „none“, aber durch die Übernahme in `data.ts` (Plan ersetzt Umriss →
    `clickable: true`) in der Suche zu finden („L1oB“, „zaub“, „Sonderbereich“, „Bereich …“) → gelöscht, aus
    `replaces` von Haus 1 UG und Haus 2 UG genommen. Die Übernahme behält jetzt `clickable` des Umrisses und meldet
    unbekannte Kennungen in `replaces` als Fehler.
  - Dächer: alle drei gelöschten Umrisse lagen vollständig unter anderen Umrissen (0,00 m² frei), die Dachfläche
    bleibt gleich.
  - Bleibt von Hand: `haus25` (Ebene 2 sichtbar) – deckt zusätzlich den Sporttrakt im OG (221 m²), für den es keinen
    OG-Plan gibt; `haus1`, `haus2`, `building1`, `Archiv`, `foyer` enthalten Außentreppen, Gänge bzw. Teile anderer
    Pläne und bleiben ebenfalls eigene Umrisse (für Auswahl, Suche und Dach).
  Geprüft: tsc, `npm run check:schulplan` ohne Befunde, Suche („l1ob“, „zaub“ leer; „Haus 5“ unverändert), Auswahl
  Haus 5 auf Ebene 2, alle Ebenen bei Zoom 0,5, Standard und 5.
- 09.12.2026: Abschluss des geplanten Laufs (12). Endmessung, gleiche Methode (Ebene 1, 60 Mausrad-Schritte ±40):
  Zoom 0,5 – 217 Knoten, Median 2,3 ms, 90 % 3,1 ms, max. 27 ms; Zoom 3,8–4,2 – 426 Knoten, Median 8,3–8,6 ms,
  90 % 11,0–14,5 ms, max. 23–33 ms (Grundlinie: 306/515 Knoten, Median 6,8/12,4 ms, 90 % 32,2/61,4 ms, max.
  38/98 ms). Direkt an der Standardansicht (Zoom ≈ 0,9) rendert React bei jedem Schritt einmal, weil der Knopf
  „Zoom zurücksetzen“ erscheint bzw. verschwindet (Median 7,6 ms, 90 % 12 ms) – nur dort, unkritisch. Commits:
  4814d49 (M19a), 6d249f6 (M19b), c3837df (M19c), 810861d (M19d), 02b8c65 (M19e).
- 09.12.2026: Antworten des Nutzers zu den offenen Fragen eingearbeitet (siehe 11, „Geklärt … 09.12.2026“).
  - M20a (c627b33, 9e1f18a): Der Service Worker wird nur noch bei `NODE_ENV === "production"` registriert
    (`components/service-worker.tsx`, im Root-Layout). Im Dev-Modus meldet dieselbe Komponente vorhandene
    Registrierungen ab und löscht die Caches `gw-insider-*`, damit kein alter Code mehr hängen bleibt. Offline-Verhalten
    lokal testen: `npm run build`, dann `npm run start`. ESLint mit `eslint-config-next` als Flat-Config
    (`eslint.config.mjs`; `components/ui/**` und `hooks/**` ausgenommen, unbenutzte Variablen mit `_` erlaubt).
    Befunde der React-Compiler-Regeln behoben: Zustand beim Rendern statt in Effekten anpassen,
    `useSyncExternalStore` für den Standalone-Modus der PWA und das Design. Stand: 0 Fehler, 1 Warnung (`<img>` in
    `app/login/page.tsx`).
  - M20b (2f3447a): Die Detail-Leiste im Vollbild rastet unten, in der Mitte (Vorschau) und oben ein und lässt sich
    ganz nach unten ziehen; dann bleibt nur ein schmaler Griff mit Pfeil, der sie wieder öffnet. Ein- und Ausklappen bei
    Auswahl steckt jetzt im Hook `use-bottom-sheet.ts` (ohne Effekt). Räume zeigen Ebene, Gebäude (anklickbar),
    Raumnummer und erst dann die Beschreibung; Gebäude zeigen ihre Räume als anklickbare Liste (aus den Plänen,
    nummerierte zuerst). Gilt auch für die Karte außerhalb des Vollbilds (`components/school-map-details.tsx`).
  - M20c (093476a): Hof 1 folgt jetzt dem Kelleranbau von Haus 1 auf Ebene 0 (vorher Lücken und Überschneidungen am
    Anbau und seiner Außentreppe). Das Rasenstück zwischen Hof 2, Hof 1 und Feldschule ist eine eigene Grünfläche.
  - M20d (6d74a07): Grünflächen nach dem Infrarot-Luftbild. Bewuchs = NDVI aus Nahinfrarot und Rot über 0,12; dann
    alle Flächen innerhalb des Zauns gesucht, die zu keiner Außenfläche gehören. Neu: Grünstreifen am Zaun zum Langen
    Grund (mit der Hecke am Weg vom Tor), Rasenstreifen am Eingang der Sporthalle, Grünstreifen zwischen Hof 2 und
    Weitsprung, Grünstreifen an der Feldschule (Südwest- und Südostseite, Hecke am Parkplatz), Rasen an der Prenzlauer
    Chaussee (Basketballplatz ausgespart) und Grünstreifen zwischen Parkplatz Süd und Zaun; der Grünstreifen an der
    Sporthalle reicht jetzt bis zum Tor an der Parkplatzzufahrt. Bewuchsanteil der neuen Flächen 73–100 % (Rasen an der
    Prenzlauer ohne den ausgesparten Basketballplatz 74 %). An der Sporthalle liegt das Infrarotbild 2–3
    Einheiten versetzt; dort nach dem Grünanteil des Farbbilds. Nicht geändert: Fahrradständer Süd (laut Nutzer
    gepflastert, nur Baumkronen), Garten an Haus 3 (Schatten), Bäume auf Hof 1 und dem Parkplatz.
    Dabei aufgefallen: Eine Fläche galt schon als Loch einer früheren, wenn nur alle Ecken auf deren Rand lagen – so
    wurden das Rasenstück an Hof 1 und die Sprintbahn ein zweites Mal in Hof 1 bzw. den Grünstreifen gemalt. Jetzt muss
    auch der Schwerpunkt innen liegen (Karte und Prüfung gleich). Prüfung ohne Befunde, tsc und ESLint sauber.
    Übrig ohne Fläche: gepflasterte Bereiche (siehe 11) und schmale Reste an Wegen.

- 09./10.12.2026: Lauf 1 des Auftrags in 13 (ab 23:30 Uhr).
  - N1 (6993e2c): Die Tore entstehen jetzt aus den Wegen und Zufahrten, die den Zaun kreuzen (bzw. der Zaunkante der
    Wirtschaftshof-Einfahrt); dadurch liegen sie immer genau auf dem Zaun und genau so breit wie der Weg. Dafür die
    Zufahrt an der Sprintbahn, den Parkplatz Süd, den Weg vom Parkplatz an der Sporthalle (Knick innen statt am Zaun)
    und eine Ecke des Parkplatzes an der Sporthalle angepasst. Neue Prüfregel T: Torenden auf dem Zaun, Wege kreuzen
    den Zaun nur in Toren und mit beiden Kanten an den Torenden, keine Fläche liegt auf beiden Seiten des Zauns.
  - N2 (f3d4d6c): Navigationskern in `lib/school-map/nav/` – `graph.ts` (213 Räume, 544 Wegpunkte, 36 Ausgänge,
    Außenraster 428 × 358 Felder), `links.ts` (10 Ebenenwechsel, Durchgänge ohne Tür, Räume mit Stufen), `geometry.ts`
    (kürzester Weg im Raum), `route.ts` (A*, Wegbeschreibung). Annahmen: Treppenhaus Haus 1 OG zum Flur offen;
    Aufzüge öffnen zur längsten gemeinsamen Wand mit Flur/Foyer/Treppenraum; das Stufenband im Gang unter dem Foyer
    (Haus 1 UG) trennt Cafeteria- und Verbinder-Seite für Rollstühle; Stufen ohne Rampe im Verbindungsgang Haus 5 EG,
    vor der Heizung und an der Bühne. Ohne Treppen nicht erreichbar (28 Räume): Haus 2 UG, Verbinder UG, Haus 5 OG,
    Südteil des Gangs in Haus 1 UG (WC Damen, Putzmittelraum). `check:schulplan` prüft jetzt auch die Navigation
    (`tools/schulplan/check-navigation.ts`): Erreichbarkeit, Ausgänge, Ebenenwechsel, Fluchttreppen, 7 Beispielrouten,
    Rechenzeit (Aufbau ≈ 0,1–0,15 s, Route ≤ 0,07 s).
  - N3 (d44d66d): Routenplanung in der Karte (`components/school-map-route.tsx`): Routen-Knopf an der Karte, „Route
    hierher“/„Von hier“ in den Details, Start/Ziel als Suchfelder oder aus der Auswahl auf der Karte („Als Start“/„Als
    Ziel“), Tauschen, „Ohne Treppen (Aufzug)“, Dauer/Länge/Ebenenwechsel, Schrittliste (antippen = Ebene zeigen und
    das Stück bis zum nächsten Schritt ins Bild holen). Auf der Karte: aktuelle Ebene und Außenwege kräftig blau,
    andere Ebenen blass gestrichelt, Marken für Treppe (↑/↓) und Aufzug (↕), Start grün, Ziel als roter Stecknadelkopf
    (auf anderen Ebenen blass). Die Route wird nach der Berechnung und nach dem Wechsel ins/aus dem Vollbild eingepasst.
    Der Navigationscode wird erst beim ersten Bedarf geladen. Link: `?von=…&nach=…&ohne-treppen=1`. Geprüft im
    Browser (eingebettet, Vollbild, Handy 375 × 812), keine Konsolenfehler.
  - N4 (d48b2f6 + 13.5): Recherche; sofort umgesetzt: Mausrad in Zeilen/Seiten (Firefox) wird in Pixel umgerechnet,
    Trackpad-Pinch (Mausrad mit Strg) zoomt passend, ein Schritt höchstens Faktor e^0,5; Safaris Pinch-Gesten
    (`gesturestart/-change/-end`) zoomen die Karte statt der Seite; Fehlergrenze um die Karte
    (`components/school-map-boundary.tsx`); Fehler beim Rechnen der Route werden zur Meldung. Bei Zoom 5 ist die Schrift
    in Chrome trotz `will-change: transform` scharf (geprüft; am 20.12.2026 widerlegt und behoben).
  - Danach aus 13.5: Knopf „Teilen“ in der Routenleiste; Suche mit Synonymen („Klo“ → WC, „Fahrstuhl“ → Aufzug,
    „Direktor“ → Schulleitung …), Tippfehler-Toleranz und besserer Reihenfolge (Gebäude „Sporthalle“ vor den Flächen
    „… an der Sporthalle“, Brandmelder hinten).
  - U1 vorgezogen: Georeferenz `lib/school-map/geo.ts` (Karte ↔ Web-Mercator ↔ WGS84). Ähnlichkeitstransformation,
    per ICP an die OSM-Umrisse der 11 Gebäude auf/an dem Schulgelände (Weg 997035067) angepasst: Median 0,48 m,
    80 % unter 3,1 m (Ausreißer: Sporthalle in OSM kleiner, kleiner Anbau nördlich von Haus 2 fehlt in OSM).
    1 Einheit = 1,302 m (bisher 1,31 angenommen; die Navigation rechnet jetzt damit), Karten-oben = 0,53° östlich von
    Norden (Luftbild-Schätzung 0,18°; `NORTH_UP_ROTATION` bleibt vorerst, Entscheidung mit der Kachel-Ebene in U2).
    Zaun und OSM-Schulgelände decken sich (Schwerpunkte 0,9 m auseinander), Straßen liegen auf den OSM-Straßen.
    Werkzeug `tools/schulplan/georef.ts <overpass.json>` rechnet die Konstanten nach (Abfrage im Kopf der Datei);
    `check:schulplan` prüft jetzt auch die Georeferenz (`check-geo.ts`). Overpass-Hauptserver war ausgelastet, der
    Spiegel maps.mail.ru lieferte (Stand der Daten 09.12.2026 23:11 UTC).
  - U2 vorgezogen: **Hintergrundkarte basemap.de Web Raster** (BKG; Lizenz laut Nutzungsbedingungen CC BY 4.0,
    Quellenvermerk „© GeoBasis-DE / BKG (Jahr) CC BY 4.0“ mit Links auf BKG und Lizenz, dazu ein Veränderungshinweis;
    ohne Schlüssel, CORS erlaubt, 3 Tage Cache, Stufen bis 19). Gegenüber OSM-Kacheln: amtliche Gebäude (passen auf
    rund 1 m zur Georeferenz), keine Last-Richtlinie für fremde Apps nötig. `lib/school-map/tiles.ts`: eigene
    `<div>`-Ebene je Kachelstufe unter dem Plan, eine CSS-Matrix je Stufe (Rechenprobe: Abweichung zur Plan-Transformation
    < 1e-7 px bei jedem Zoom und jeder Drehung); Kachelsatz alle 250 ms während einer Geste (Stufe bleibt, solange
    Kacheln 0,5–2-fach gezeigt werden), nach der Geste die ideale Stufe; neue Stufe liegt über der alten, die erst nach
    dem Laden verschwindet; höchstens 180 Kacheln (sonst eine Stufe gröber), gemessen 24–42 Kacheln im Fenster.
    Die Seite ist immer dunkel (`:root`), darum Kacheln invertiert + Farbton gedreht + gedämpft (Wald dunkelgrün, See
    dunkelblau). Zoom bis 0,004 (ganz Wandlitz, 27 km Nord–Süd, passt in ein Querformat-Fenster), Verschieben bis zum
    Rand der Gemeinde (Box der OSM-Relation 1335915, `WANDLITZ_BOUNDS`). Maßstabsstufen (`mapScale`): unter 1,2 px je
    Einheit keine Beschriftungen und Schilder, unter 0,4 px nur Umrisse + Marke „Gymnasium Wandlitz“ (antippen = Flug
    zurück). „Zoom zurücksetzen“ fliegt jetzt (Zoom gleichmäßig auf der Log-Skala, Schule gleichmäßig auf dem
    Bildschirm). Kompass-Norden = Georeferenz (0,53°). Quellenvermerk im Vollbild über dem Sheet (eine Zeile, Knöpfe
    6 px höher), eingebettet unter der Karte. Geprüft: Desktop und 375×812 (eingebettet, Vollbild), keine
    Konsolenfehler; die Bildrate ließ sich nicht messen (Browser-Bereich ohne Zuschauer liefert keine Animationsbilder).
  - U3 vorgezogen: **Ortssuche für ganz Wandlitz.** `tools/schulplan/places.ts` macht aus einem Overpass-Auszug der
    Gemeinde (Abfrage im Dateikopf: Läden, Einrichtungen, Bahnhöfe, Haltestellen, Ortsteile, benannte Straßen,
    Hausnummern, Gewässer) die Datei `public/data/wandlitz-orte.json` (Stand 09.12.2026: 630 Orte, 577 Straßen,
    11 071 Hausnummern, 12 Ortsteile; 244 KB, gzip 90 KB; Koordinaten als 1e-5°-Abstand zu einem Ursprung). Deutsche
    Bezeichnungen je OSM-Merkmal, Ortsteil aus `addr:suburb` oder dem nächsten Ort, Dubletten zusammengefasst, Straßen
    je Name zu Abschnitten gebündelt (eine Straße mit gleichem Namen in zwei Ortsteilen bleibt zweimal), Flächen mit
    Mittelpunkt außerhalb der Gemeinde fallen weg. `lib/school-map/places.ts` lädt die Datei erst beim ersten Tippen in
    die Suche und bewertet wie die Schulsuche (Namensanfang, Wortanfang, Teilwort, Art „Supermarkt“/„Apotheke“,
    Tippfehler nur ohne bessere Treffer); Abkürzungen „Str.“, „Ch.“, „Pl.“; „Straße Nr“ findet die Hausnummer; bei
    gleicher Bewertung zuerst Bahnhof → Ortsteil → Laden/Einrichtung → Natur → Haltestelle → Straße → Adresse, dann
    die Nähe zur Schule. In der Liste stehen die Treffer der Schule immer zuerst, darunter „In Wandlitz“ mit höchstens
    8 Orten (5, wenn die Schule schon mehr als 4 Treffer hat) und dem Vermerk „© OpenStreetMap-Mitwirkende“ (ODbL).
    Pfeiltasten laufen durch beide Teile, die gewählte Zeile bleibt sichtbar. Auswahl: Plan-Auswahl und Route
    schließen, Flug zum Ort (Zoom je Art: Ortsteil weit, Adresse nah), rote Marke mit Namen (gleich groß auf dem
    Bildschirm, steht aufrecht), Infokarte im Sheet bzw. unter der Karte mit Art, Ortsteil, Luftlinie zur Schule und
    den Links „Fußweg zur Schule“ (openstreetmap.org, OSRM zu Fuß) und „Auf OpenStreetMap ansehen“. Prüfung
    `tools/schulplan/check-places.ts` in `check:schulplan` (Mindestzahlen, alles in der Gemeinde, 10 Beispielsuchen
    mit erwartetem ersten Treffer, langsamste Suche gemessen 10–18 ms). Geprüft im Browser: Desktop eingebettet
    („bahnhof“ → Bahnhof Wandlitz), Vollbild („sport“: 61 Schultreffer, dann 5 Orte, Auswahl per Tastatur), 375×812
    („Lanker Weg 1“ → Hausnummern, Anflug, Infokarte); Kacheln am Ziel nach 2–3 s geladen, keine Konsolenfehler.
  - U4 (Teil) **Tore und Straßen geprüft:** Die 5 in OSM eingetragenen Tore liegen 0,6–2,6 m neben den Toren im Plan
    (neue Regel in `check-geo.ts`, Grenze 3,5 m). Straßen: Im Orthofoto DOP20 (WMS LGB, nur über die Georeferenz
    gelegt) liegen Fahrbahn und Tore genau auf dem Plan; die Straßenachsen von basemap.de (ATKIS-Basis-DLM, ±3 m)
    und OSM liegen an der Prenzlauer Chaussee nach Süden bis 2 m östlich, am Langen Grund bis 2,5 m nördlich – darum
    bleibt der Plan unverändert. **Bushaltestelle „Wandlitz, Gymnasium“** (Schulseite, nach OSM-Bussteig und DOP20)
    als Außenfläche mit H-Schild, Suchwörter bus/haltestelle, als Start/Ziel einer Route. **Wegbeschreibung:** neuer
    Schritt „Durch das Tor … aufs Schulgelände/hinaus“, wo die Route den Zaun quert (Symbol Zaun); Prüfungen dazu in
    `check-navigation.ts`.
- 10.12.2026, Lauf 2 (ab 03:33): Haltestelle und Tor-Schritte im Browser geprüft (Route Haltestelle → Foyer 131 m,
  Schritt „Durch das Tor an der Prenzlauer Chaussee (Süd) aufs Schulgelände“ mit Zaun-Symbol); Start- und Zielfläche
  stehen nicht mehr in „über …“. **QR-Linkliste** `docs/schulplan/QR-LINKS.md`, erzeugt von
  `tools/schulplan/qr-links.ts` aus den Kartendaten: 20 Räume mit Tür ins Freie, 15 Treppenhäuser/Aufzüge,
  Haltestelle und 3 Parkplätze, je mit Link `…/schulplan?von=<Kennung>` (Adresse
  gymnasium-wandlitz-insider.vercel.app aus Startseite/Impressum); `check:schulplan` prüft mit `--check`, dass die
  Liste aktuell ist und jede Kennung gilt. Unter den „Eingängen“ sind auch Nebeneingänge (Lager, Bühne,
  Sporthallen-Nebenräume) – welche Türen Schilder bekommen, entscheidet die Schule. **Stand der Karte** (10.12.2026,
  Quellen) unter dem Platzhalter der Leiste bzw. der Karte.
  - U5 **Service Worker:** lieferte alle Anfragen der eigenen Seite außer Seitenaufrufen „Cache zuerst“ unter festem
    Cache-Namen – Seitendaten (RSC) und `/data/wandlitz-orte.json` wären nach einem Update nie neu geladen worden, der
    Cache wuchs mit jeder Veröffentlichung. Jetzt „Netz zuerst“ mit Cache als Rückfall ohne Netz, „Cache zuerst“ nur
    für `/_next/static/` und die Icons, neuer Name `gw-insider-v2` (räumt den alten Cache), höchstens 300 Einträge.
    Geprüft am Produktions-Build (`npm run build` fehlerfrei; neuer Eintrag `prod` in `.claude/launch.json`, Port
    3001): veraltete Datei im Cache → Seite bekommt die neue vom Server; Server gestoppt → Schulplan und Ortsdaten
    kommen aus dem Cache. Die zwei 404 auf der Startseite sind die Vercel-Analytics-Skripte (gibt es nur auf Vercel).
  - U5 **Firefox 162** (kopflos, eigenes Wegwerf-Profil, gesteuert über WebDriver BiDi ohne neue Abhängigkeit;
    Skript `tools/schulplan/firefox-test.mjs`): Vollbild, Mausrad-Zoom, Ziehen, Herauszoomen bis ganz Wandlitz
    (15 Kacheln Stufe 13), Rückflug, Ortssuche „edeka“ → Flug, Marke, Infokarte – alles wie in Chromium, keine
    Warnungen oder Fehler in der Konsole, Schrift nach dem Zoomen scharf. Bildzeiten kopflos (Software-Rendering, ohne
    GPU, Produktions-Build): Median 16–32 ms, einzelne Bilder 150–200 ms. Zeitleiste der Hauptthread-Pausen: beim
    Hineinzoomen und Ziehen **keine** Pause über 40 ms (der Code blockiert nicht), beim Herauszoomen 69–95 ms, wenn
    18–33 Kacheln einer neuen Stufe eintreffen (Zeichnen/Einblenden, `decoding="async"` ist gesetzt) – vertretbar.
    Im eingebauten Chromium ließ sich wieder nicht messen: ohne Zuschauer zeichnet der Browser-Bereich keine Bilder.
    Lebenszyklus der Kachel-Ebene geprüft (wird beim Verlassen abgebaut, nicht bei jedem Zoom neu erzeugt);
    Beschriftungen und Marken bekommen nach dem Rückflug aus der Gemeindeansicht die richtige Größe.
  - U6 **Gesamtabnahme** (Firefox 162 kopflos am Produktions-Build, Chromium-Bereich für Text/DOM; alle drei
    Ebenen, Zoom, Ziehen, Gemeindeansicht, Suche, Routen, Handy): Ebenen 0/1/2 schalten (125/117/93 anklickbare
    Flächen). Suche: „aula“ → Aula, „klo“ → WCs (Synonym), „chemie“ → Chemieräume, „sekretariat“ → Sekretariat,
    „bushaltestelle“ → Haltestelle im Plan, „Wandltz“ (Tippfehler) → Haltestelle, Bahnhof Wandlitz, Wandlitzsee,
    „bahnhof“ → Bahnhöfe, „Prenzlauer Ch. 130“ → Adresse. Routen per Link: Informatik → Sporthalle stufenlos
    3 min/155 m über den Aufzug; Haus 3 Flur → Aula 2 min/98 m über zwei Treppen; `?von=aussen-bushaltestelle`
    öffnet die Routenkarte mit Start. Handy 375×812: Vollbild, „bahnhof“ → Flug → Infokarte. Keine Warnungen oder
    Fehler in der Konsole. Nachgebessert: (1) Die Haltestelle stand doppelt in der Suche (Plan und OSM) – der
    OSM-Eintrag „Wandlitz, Gymnasium“ fällt in `tools/schulplan/places.ts` weg (`IN_PLAN`), 629 Orte. (2) Ein Link
    nur mit Start (QR-Code) scrollt jetzt zur Routenkarte, damit auf dem Handy auch das Ziel-Feld sichtbar ist
    (vorher lag es unter dem Bildschirmrand). Neu offen in 11: Gebäudenamen mit „???“.

- 10.12.2026 (Auftrag 18:52, siehe 14): **Flackern, Navigation, große Displays.**
  - Flackern: Beim Herauszoomen und schnellen Verschieben blieben bis zu 1,5 s schwarze Flächen, bis die neue
    Kachelstufe geladen war (Bildfolgen aus Firefox kopflos, 420×860). Neu: grober Hintergrund drei Stufen gröber unter
    den Kacheln (`LevelStack` in `tiles.ts`, startet 600 ms nachdem die Hauptstufe geladen ist, 1–3 Kacheln), Kacheln
    von der Mitte nach außen mit `fetchPriority`, `preconnect` zum Kachelserver, und bei jedem Flug oder Einpassen
    werden die Kacheln am Ziel schon beim Start geladen (`TileLayer.prefetch`). Danach keine schwarzen Flächen mehr
    beim Herauszoomen; nur extremes Wegschleudern zeigt kurz einen dunklen Rand.
  - Navigation, Test über alle 374 Ziele (2614 Routen): keine Ausnahme, Median 14 ms, 90 % 72 ms, höchstens 374 ms.
    Umwege kamen von fehlenden Durchgängen: Haus 2 UG Windfang ↔ Treppenhaus, Haus 5 EG/OG Flur ↔ Verbindungsgang
    (Öffnungen eingetragen, als Annahme in 11). `check-navigation` prüft dazu, dass jeder Flur/jede Treppe einen
    Nachbarn auf der eigenen Ebene oder einen Ausgang hat.
  - Routen zu Orten in Wandlitz: Wegenetz aus OSM (`tools/schulplan/wege.ts` → `public/data/wandlitz-wege.json`,
    5384 Wege, 19 560 Punkte, 116 KB gzip; Gehwege ohne Namen übernehmen den Namen der Straße daneben). Start/Ziel
    kann jetzt ein Raum, ein Gebäude, ein Ort aus der Suche (`ort:<lat>,<lon>:<Name>`) oder der GPS-Standort
    (`standort:<lat>,<lon>`) sein; der Schulteil läuft wie bisher, außerhalb des Zauns geht es über das Wegenetz
    (Dijkstra in `nav/streets.ts`, Übergang am Zaun in `nav/outside.ts`). Beispiele: Informatik → Bahnhof Wandlitz
    942 m/13 min über Prenzlauer Chaussee, Bernauer Chaussee, Bahnhofsgasse; Bahnhof Wandlitzsee → Aula 834 m;
    Basdorf → Wandlitz 4,4 km. Die Infokarte eines Orts hat „Route hierher“/„Von hier“ (der externe OSRM-Link ist
    weg), die Routenfelder suchen Räume und Orte, das Fadenkreuz setzt den eigenen Standort als Start.
  - Ohne Treppen unerreichbar → Route mit Treppen und Hinweis statt nur Fehlermeldung; fehlt nach einer
    Veröffentlichung ein Programmteil, bittet die Meldung ums Neuladen.
  - Route folgen: Leiste über der Karte (Schritt, „dann …“, zurück/weiter), die Karte fliegt zu jedem Schritt,
    wechselt die Ebene und markiert den Punkt; die Route ist jetzt in jeder Zoomstufe sichtbar.
  - Rechnen im Web Worker (`nav/worker.ts`, `nav/client.ts` mit Rückfall auf den Hauptthread); das Öffnen der
    Routenplanung bereitet Graph und Wegenetz vor. Gemessen (Dev): Route umdrehen 184 ms, keine lange Aufgabe im
    Hauptthread. `check-navigation` plant fünf Routen nach Wandlitz mit (erste 260 ms mit Laden, dann ≤ 170 ms).
  - Große Displays: Detailstufe der Pläne nach Pixeln je Karteneinheit statt nach Zoom (`PLAN_LOD` 4,4/4,9 px,
    Raumnamen blenden zwischen 4,5 und 6 px Schrifthöhe ein) – Tablet, Monitor und Smartboard zeigen schon bei Zoom 1
    Türen, Treppen und Raumnamen, das Handy etwa wie bisher. Ab 1280 px: Karte und Details/Route nebeneinander,
    im Vollbild feste Seitenleiste statt Bottom-Sheet. Einpassen höchstens bis 20 px je Einheit.
    `?kiosk=1` (Infobildschirm): Vollbild über der App-Leiste, „Sie sind hier“ (Foyer Haus 2 oder `&hier=<Raum>`),
    jede Route startet dort, nach 2 min ohne Berührung zurück auf Anfang. `&gross=1`: Schrift und Knöpfe 125 %.
    Geprüft bei 375×812, 1024×768, 1600×900 und 1920×1080.

- 13.12.2026 (Auftrag: „baue anhand aller Bilder … den Schulplan nochmal neu … vergleiche Gebäude für Gebäude …
  korrigiere alles sehr genau“): **Alle Gebäude unabhängig neu vermessen und mit der Karte verglichen.**
  Verfahren je Gebäude: alle Fotos (Fluchtpläne, Chat-Bilder, Skizze) über die Außenecken perspektivisch entzerrt und
  auf den Umriss gelegt, Wände/Türen/Treppen/Schilder neu ausgemessen, erst danach mit der Plandatei verglichen und
  jeden Unterschied am Foto nachgeprüft. Reihenfolge bei Widersprüchen: Aussage des Nutzers → neuester Fluchtplan →
  Umriss/Luftbild → ältere Pläne → Schätzung. Maße in Karteneinheiten.
  - **Haus 5 (EG, OG, Verbindungsgang):** Im EG lagen vier Innenwände 0,5–1,1 zu weit nordöstlich; jetzt stehen die
    Wände beider Geschosse übereinander (fünf Fotos auf rund 0,1 gleich). Eingang EG: nur eine zweiflügelige Haustür
    bei x 57,83, der Platz davor ist außen und überdacht (neuer Raum `h5-eg-eingang`); die zweite Außentür gab es auf
    keinem Plan. Flurtüren beider Geschosse an die richtige Stelle mit richtiger Aufschlagseite; neue Tür DS-Sammlung ↔
    Theaterraum; im OG Türen statt Öffnungen am WC barrierefrei und zu Haus 2. WC-Namen im EG waren vertauscht
    (Schlüssel gleich). Haupttreppe mit zwei Läufen und Podest. Treppe im Verbindungsgang: nach beiden Plänen eine
    volle Geschosstreppe EG ↔ OG (2024: 23 Steigungen, Haupttreppe 25; die Rampe im OG gleicht die zwei Steigungen
    aus) – jetzt ein Ebenenwechsel in `nav/links.ts`, der Gang im EG ist stufenlos.
  - **Haus 1 UG:** Wände im Westteil bis 0,2 verschoben, Flurtür des Flurs West bei x 21,8 mit der Nische der Halle
    davor, Südwand von Küche/Speiseraum bei y 5,19, alle Doppeltüren (Gang und drei Nordausgänge) auf 0,1 genau.
    Kiosktür an die Stelle aus dem Plan von 2026 (neben der Umkleide; zur Halle hin, wie vom Nutzer bestätigt). Neu:
    Tür Umkleide ↔ WC, WC-Kabinen in allen drei WCs, Stufen am Ausgang Ost, Aufzugtür zum Gang, Pfeiler, Mauerstücke.
    Gang unter dem Foyer: Treppe beginnt auf der Verbinder-Seite (y −6,4), daneben drei Stufen nach Süden hinauf –
    jetzt offen gezeichnet statt mit Wand (Stufen-Durchgänge aus `NAV_PASSAGES` bleiben für stufenlose Wege gesperrt,
    `graph.ts`). Außentreppe am Kelleranbau mit Podest. Raumnummern 004–006, 008, 012, 014, 015 aus der isometrischen
    Übersicht (gleiche Reihenfolge der Räume).
  - **Haus 2 EG mit Foyer, Sporttrakt, kleiner Turnhalle:** Der Flügel hing am falschen Punkt (Ostwand des Foyers statt
    seiner eigenen Außenwände); elf Querwände und ihre Türen lagen 0,2–0,55 zu weit östlich, die Wand WC Damen ↔
    Lehrmittel 0,74 zu weit westlich (Türkante statt Wand). Treppenraum: beide Läufe ganz gezeichnet, steigen nach
    Süden, mit Wänden daneben und Abstellraum; Treppenhaus Ost als L-Treppe aus dem UG; Foyertreppe 3,5 lang. Vorflur
    zum Sporttrakt steht 0,7 weiter vor als der Flur; Halle ↔ Geräteräume in der Flucht der Flurwand, Hallentür
    zweiflügelig, Turnhalle ohne Fenster; Brandabschnitte im Flur, Pfeiler am überdachten Gang. Aufzugstüren im Foyer
    nach den Plänen von 2026 (Westseite). Schilder auf die Geräte gesetzt.
  - **Beschriftungen:** Ein Raumname, der quer über einer Treppe läge, rückt daneben (`labelBox` mit `blocked`), solange
    er dort mindestens 0,45 groß bleibt (`minSizeBeside`); das betraf elf Namen, z. B. „Verbindungsgang“.
  - **Haus 3 mit Gang zu Haus 1 und Mensa:** Querwände neu ausgemessen (bis 1,4 daneben, z. B. Wand 047/048 jetzt bei
    x 9,33), Türnischen von 047–049, Stufe im Umriss bei x 14,4, WC-Streifen endet bei y 1,1. Gang zu Haus 1: linke
    Wand bei x −0,92 statt 0, Rampen als Linien, am Podest (y 5,75–7,39) Doppeltüren links ins Freie und rechts in den
    Mensa-Flur; die Quertür bei y 7,01 gibt es nicht, am Gangende nur eine Öffnung. Westausgang zweiflügelig, WC-Trennwände
    und Kabinen. Schilder an die Stellen der Pläne: drei Feuerlöscher, drei Brandmelder (vorher vier Brandmelder, zwei
    Feuerlöscher). Mensa: Nordwand des Vorraums bei y 17,53 statt 18,07, Band der Hoftür, fünfter Flügel zur Terrasse,
    Terrassenkante bis x 42,75 mit zwei Blöcken, Öffnung vom Mensa-Flur zum Gang. Garten, Essbereich im Freien und Rasen
    am Langen Grund an die neuen Wände gelegt (`outdoor.ts`).
  - **Haus 1, Westwand und EG/OG:** Die Westwand steht bei x 0, nicht bei 1,65 (Luftbild: Dachkante bei x ≈ 0, Terrasse
    des Kelleranbaus bis x −7,2; UG-Plan P11 und P26 im einheitlichen Maßstab; Schacht und Wände stehen in UG, EG und OG
    übereinander). Der Westteil des UG war um 12 % gestaucht: x 1,65 … 14,23 jetzt 0 … 14,23, der Kelleranbau reicht
    von x −7,33 bis 0. Außentreppe West in EG und OG gleich groß (x −2,13 … 0, y 5,33 … 10,51; Plan 2012: 2,13 m breit),
    Läufe mit Richtung; sie steht auf der Terrasse über dem Kelleranbau. EG: Trennwände, Türen und Schilder westlich des
    Vorbaus neu vermessen (0,2–1,6 daneben), verglaste Wand am Foyer bei x 21,85, dreiläufige Foyertreppe, Türen 104 und
    118 mit Band im Osten. Das Zeichen im Physikraum ist nach der Legende von 2011 eine Löschdecke (als Feuerlöscher
    eingetragen; `h1-eg-brandmelder-4` heißt jetzt `h1-eg-feuerloescher-5`, nirgends verlinkt). OG: Wände der Nordreihe
    bei x 2,35 · 7,23 · 9,15, der Südreihe bei 7,23 · 14,23 · 22,43; das Treppenhaus reicht wie das Foyer von der Glaswand
    21,85 bis 28,91; „Flur West“ (Schlüssel `flur` bleibt) und neuer Raum `flur-ost` mit dem Gang zum Aufzug; Sammlung
    Chemie mit abgeschrägter Ecke und Tür in der Schräge, Aufzugtür, 14 Türen neu vermessen, Treppe und Aufgang Boden mit
    Läufen, sechs Schilder verschoben (IDs bleiben). Der massive Schacht zwischen Werkstatt/HAR-Elektro und Kunst ist in
    allen drei Geschossen als Aussparung gezeichnet.
  - **Haus 2 OG mit Aula und Bühne:** Der Aula-Flügel war 2,8 zu kurz. Die Rückwand der Bühne ist die Wand der kleinen
    Turnhalle bei y −43,14 (wie `data.ts` und das EG; Plan 3 von 2011 hat längs und quer denselben Maßstab, Vektorgrafik
    und Luftbild zeigen dasselbe). Aula bis y −39,80, dahinter die Bühne mit einem Gang an der Ostwand; Notausgang,
    Außentreppe (16 Auftritte) und Podest rund 2 weiter südlich. Die Hintertür der Bühne ist nur Notausgang
    (`emergency`; vorher führte die Route Aula → Basketballplatz 37 m direkt aus dem OG hinaus, jetzt 63 m über die
    Treppe). Westwand von Flur und Treppenraum bei x 22,70 wie im EG (vorher 23,39). Aula-Eingang: zwei ungleiche
    Doppeltüren an einem Pfeiler, in Fluchtrichtung; die Techniktür schlug falsch herum auf. Neu: vier Stufen vom Podest
    vor der Aula zum Flur (in `STEP_ROOMS`, stufenlose Wege meiden sie), Laufrichtungen, Brüstungen, Wandstummel der
    Brandabschnitte im Flur, Aufzugstür, gewendelte Treppe im Bodenzugang. Die halbhohe Mauer im früheren Treppenraum
    Ost steht bei y −17,1 statt −17,86 (vermessen an der orangen Linie des Nutzers in Bild 034 vom 07.12.). Schilder nach
    den Plänen von 2011, zwei Brandmelder ergänzt; Tür 228 nach dem Plan von 2026.

- 17.12.2026 (Auftrag: „mach erstmal weiter, was … noch offen ist“; „statt ??? einfach die Ebene hinschreiben“;
  „Grenzen zwischen dem Plan und den Kartendaten checken, also die Übergänge“; „Ebenen-Auswahl überarbeiten“):
  - **Gebäudenamen:** Die Gesamtumrisse heißen „Haus 2“, „Feldschule“ usw. mit `levelInName`; gezeigt werden sie mit
    der Ebene, auf der man sie sieht („Haus 2 – Ebene 1“: Titel, Suchergebnisse; `buildingName` in `data.ts`). Als
    Start oder Ziel einer Route steht nur der Name.
  - **Ebenen-Auswahl:** senkrecht wie im Aufzug (oben Ebene 2), Überschrift „Ebene“. Nach jedem Wechsel steht
    4,5 s daneben, was auf der Ebene liegt („Ebene 0 · Untergeschoss: Haus 1, Haus 2, Verbinder · Erdgeschoss: Haus 3,
    Mensa, Sporthalle“; aus den Plänen berechnet, `levelContents` in `plan/index.ts`, auch für Screenreader als
    Status). Ebenen, über die die gezeigte Route führt, tragen einen Punkt. Pfeil hoch/runter wechselt die Ebene und
    nimmt den Fokus mit; mit Tab erreicht man nur die gezeigte Ebene.
  - **Übergänge Schulplan ↔ Kartendaten:** Mit und ohne Plan über der Hintergrundkarte verglichen (Übersicht und
    Nahaufnahmen an allen Seiten des Zauns). Die Straßen des Plans (Langer Grund, Prenzlauer Chaussee) liegen auf den
    Straßen der Hintergrundkarte, sind aber breiter und endeten mit einer harten Kante, wo die Hintergrundkarte die
    Straße schmal weiterzeichnet – jetzt laufen sie über die letzten 24 Einheiten weich aus (Maske mit Verlauf,
    `render.tsx`). Flächen außerhalb des Zauns gibt es nur, wo sie wirklich liegen (Schulparkplatz an der Sporthalle,
    Bushaltestelle, Zufahrten). Routen: von drei Stellen der Schule in zwölf Richtungen nach Wandlitz geplant; alle
    gehen höchstens 2,5 Einheiten neben einem Tor über den Zaun, ohne Sprung oder Kehrtwende zwischen dem Raster der
    Schule und dem Wegenetz aus OSM. Das prüft jetzt `tools/schulplan/check-uebergaenge.ts` (Teil von
    `npm run check:schulplan`, 36 Routen in etwa 3 s).
  - **Verbinder UG und Haus 2 UG nachgemessen** (Agent nach Order B, Fotos des Fluchtplans 2011 und der neue Plan
    Haus 2 EG):
    - Die Fluchttreppe zwischen Heizung und Vorraum ist ein durchgehender Lauf nach Süden hinauf ins EG (Antritt am
      Nordende, Pfeil am Südende; vorher zwei kurze Stufengruppen mit ebenem Mittelteil). Sie liegt unter dem linken
      Lauf des Treppenraums im EG.
    - Trennwand Technikraum/BMZ von x 23,55 auf 22,75; die Tür dazwischen schlägt in die BMZ. Die Tür BMZ → Vorraum
      hatte Band und Schließkante vertauscht.
    - Südostecke des Sporttrakts (Umriss und BMZ) von x 27,94 auf 26,33: dort steht die Wand auf dem Foto und im neuen
      EG-Plan; der Streifen bis 27,94 ist der überdachte Gang, nicht unterkellert.
    - Zwischen Technikraum und Heizung Stufen in einer Wandöffnung, quer zur Wand. Abwärts in die Heizung, weil die
      Heizung tiefer liegt (Treppe am Podest); der Agent hatte aufwärts gesetzt.
    - Zwei Feuerlöscher an ihre Standorte nach dem Foto (Reihenfolge unverändert).
    - Haus 2 UG, L-Treppe Ost: Der Nordlauf beginnt erst bei x 57,65 (davor ein ebener Gang). Ende des Nordlaufs und
      Ostlauf (nach Süden hinauf) wie im EG-Plan, damit beide Ebenen dieselbe Treppe zeigen.
  - **Feldschule EG und Sporthalle nachgemessen** (Agent, Vektorgrafik des Nutzers, Fluchtplan und Fotos):
    - Feldschule: Tür 051 und Tür zum Vorbereitungsraum hatten Band und Schließkante vertauscht.
    - Der Windfang liegt zwischen zwei Doppeltüren bei y −12,83 (außen) und −10,81 (Flur). Davor liegt eine
      Eingangsnische bis zur Fassade, neuer Raum `fs-eg-eingang` (außen, offen zur Fassade wie die Lücke im Umriss).
    - Feuerlöscher und Brandmelder am Eingang an der Wand zur Musikschule. HA-Technik mit 2 Fenstern. Nummern 059
      (Windfang) und 060 (Flur) aus der Raumliste des Nutzers.
    - Sporthalle, Mittelblock am Foyer: Südwand bei y 15,0 (vorher 14,62), Wand WC 3 / WC barrierefrei bei 18,87
      (vorher 18,53).
    - QR-Liste neu erzeugt: Der Feldschul-Eingang ist jetzt die Nische (`fs-eg-eingang`). Alte Links mit
      `fs-eg-windfang` gehen weiter.
  - **Flüssiger auf alten Handys (Punkt 12):** gemessen mit `tools/schulplan/perf-handy.ts` am Produktions-Build
    (Handy-Format, echte Touch-Gesten, CPU 1-, 4- und 6-fach gebremst). Auf einem normalen Handy war alles flüssig;
    gebremst ruckelte vor allem das Zoomen. Ursache war nicht die Außenanlage, sondern die Stilberechnung bei jedem
    Zoomschritt. Drei Änderungen, Ergebnis in §12.6:
    - Raumnamen blenden je Name ein (`fadePlanLabels`), nicht mehr über eine CSS-Variable am ganzen Plan.
    - Die Strichstärke der Gebäude folgt dem Zoom in Stufen.
    - Außennamen werden über `transform` skaliert statt über die Schriftgröße.
    Idee F (Außenanlage als Canvas) ist damit nicht nötig.
  - **Räume in eigener Datei (Punkt 13):** Nummer, Name, Kurzname, Nutzung und Infotext aller 218 Räume stehen jetzt
    in `lib/school-map/raeume.json`, nach Haus und Ebene gruppiert, eine Zeile je Raum. Die Grundrisse enthalten nur
    noch die Geometrie. Die Pläne sind vorher und nachher inhaltlich gleich (verglichen über alle 13 Pläne).
    `check-raeume.ts` erklärt typische Fehler (fehlendes Komma, geänderte Kennung, leerer Name, doppelte Zeile) mit
    Zeilennummer. Anleitung für die Schule: `docs/schulplan/RAEUME-AENDERN.md` (Änderung direkt im Browser auf
    GitHub).
  - **Richtungspfeile auf der Route (Teil von Punkt 5):** Auf dem durchgezogenen Teil der Route stehen Pfeile in
    Laufrichtung, etwa alle 90 px, gleichmäßig über jede zusammenhängende Strecke verteilt (drinnen, durch die Tür
    hinaus, ins nächste Haus) und mit Abstand zu den Enden; Größe immer gleich, Abstand passt sich nach jeder Geste an
    (`routeArrows` in `school-map-route.tsx`). Noch offen von Punkt 5: Wege entlang der Flurachsen statt quer durch
    die Räume und Abbiegehinweise („am Ende des Flurs links“) – ein größerer Umbau der Wegsuche.
  - **Druckansicht (Punkt 8):** `/schulplan/drucken?ebene=0|1|2` (`components/school-map-print.tsx`), erreichbar über
    „Ebene … drucken“ neben dem Stand der Karte (nicht am Infobildschirm). Je Ebene eine Übersicht mit den
    Gebäudenamen (im Flächenschwerpunkt, bei Haus 2 am nächsten Raumnamen) und eine Seite je Gebäude. Alles ist A4
    quer, hell (`.plan-paper` in `globals.css` setzt die Farbvariablen) und ohne Hintergrundkarte. Jede Seite ist so
    gedreht, dass ihr Gebäude das Blatt am besten füllt; bei Gleichstand gewinnt die Drehung mit Norden näher oben.
    Dazu kommen Maßstabsleiste, Nordpfeil, Stand und der Hinweis „Orientierungsplan, kein Flucht- und
    Rettungsplan“. Raumnamen, die gedruckt kleiner als 1,6 mm würden, fallen weg: auf der Übersicht alle, auf den
    Gebäudeseiten bei Haus 2 einige. Ebene 0 hat 7 Seiten, Ebene 1 hat 5, Ebene 2 hat 4. Als PDF geprüft: A4 quer,
    eine Seite je Blatt. Test „Druckansicht“ in `tests/e2e/schulplan.spec.ts`.
  - **Abbiegehinweise am Start- und Zielraum (Teil von Punkt 5):** Verlässt man einen Raum hinter einer Tür (nicht
    Flur, Foyer, Halle, Treppenhaus), sagt der nächste Schritt, wohin es danach geht: „nach links“, „halb links“,
    „geradeaus“, „halb rechts“ oder „nach rechts“. Ebenso endet der Zielschritt mit „rechts hinein“ usw. Gemessen wird
    zwischen der Richtung durch die Tür und der Sehne zum Punkt etwa 5 m weiter auf dem Weg (`leaveTurn`/`enterTurn`
    in `nav/route.ts`). Direkt dahinter biegt die Linie oft erst um eine Ecke; mit 3 m kam bei 052 deshalb „rechts“
    statt „halb rechts“ heraus. Unter 30° gilt „geradeaus“, unter 60° „halb“. Über 92 Räume × 4 Ziele: 254-mal
    links/rechts, 31-mal halb, 41-mal geradeaus. Stichproben auf der Karte (104 → 117, 052, 155, 210) stimmen.
    Von Raum zu Nachbarraum (Physik → Vorbereitung) gibt es keinen Hinweis.
    Dasselbe nach dem Betreten eines Gebäudes („drinnen nach rechts“, gemessen ab der Richtung durch die Außentür)
    und beim Verlassen von Treppenhaus oder Aufzug am Ende einer Treppe oder Aufzugsfahrt („oben nach links“, „unten
    geradeaus“, „aus dem Aufzug nach rechts“). Liegt die Treppe offen in Flur oder Foyer, gibt es dort keinen
    Hinweis; geprüft am Haupteingang von Haus 2 (052 → Aula: „drinnen nach rechts“).
  - **Meinem Standort folgen (Punkt 6):** neuer Knopf in der Leiste „Route folgen“ (nicht am Infobildschirm). Er
    startet die Schrittfolge, zeigt den eigenen Standort als blauen Punkt mit einem Kreis so groß wie die Ungenauigkeit
    und schaltet weiter, sobald einer der nächsten drei Schritte auf 12 m erreicht ist (`reachedStep`,
    `useLivePosition` in `school-map-route.tsx`). Das geschieht nur bei einer Ortung besser als 25 m, also praktisch
    nur draußen; drinnen bleiben die Schritte von Hand. Liegt der Standort außerhalb der Karte oder ist er nicht
    freigegeben, steht ein Hinweis in der Leiste. Der Standort bleibt im Browser. Getestet mit simuliertem GPS
    (Playwright): Einschalten, Sprung auf Schritt 4, Hinweis außerhalb der Karte, Ausschalten; keine Konsolenfehler.

- 19.12.2026 (Auftrag: „schau dir bitte erneut ganz genau die Übergänge von dem Schulplan und der restlichen Karte an,
  das passt an einigen Stellen noch nicht ganz“). Alle Seiten des Geländes vergrößert mit Hintergrundkarte, Luftbild
  (DOP20) und Liegenschaftskarte (ALKIS, beide LGB, nur angesehen) verglichen:
  - **Straßen:** Der Plan zeichnete Langer Grund und Prenzlauer Chaussee selbst, breiter und bis 3,4 Einheiten neben
    denen der Hintergrundkarte und leicht verdreht; an den Enden schien sich die Straße zu gabeln. Jetzt zeichnet sie
    allein die Hintergrundkarte. Der Plan legt nur noch eine durchsichtige, anklickbare Fläche genau darüber (Achse und
    Breite an den Kacheln gemessen, gleich mit OSM) und beschriftet sie dort, wo die Karte es nicht tut (`overMap` in
    `STREETS`). Im Druck und wenn keine Kachel lädt (`onAvailable` in `tiles.ts`), zeichnet er sie selbst. Der weiche
    Auslauf vom 17.12. ist damit weggefallen.
  - **Zaun** auf der Grundstücksgrenze (vorher bis 3 Einheiten daneben). Genau dort wechselt die Hintergrundkarte ihre
    Farbe, also bleibt kein Streifen mehr dazwischen.
  - **Zufahrten, Wege und Bushaltestelle** enden genau am Rand der Straße (neue Regel Z in `check-geometry.ts`), ohne
    Querlinie am Ende.
  - **Parkplatz an der Sporthalle** nach dem Pflaster im Luftbild statt als Rechteck, mit Zufahrt und dem Grün drumherum
    bis zur Grundstücksgrenze. Parkplatz Süd, Wirtschaftshof, Tore, Wege und Fahrradständer am Rand nachgezeichnet.
  - **Boden im Gelände:** Unter allen Flächen liegt jetzt eine geschlossene Pflasterfläche. Vorher schien zwischen ihnen
    die Farbe der Hintergrundkarte durch.
  - **Sprintbahn und Anlaufbahn** lagen bis 1 m daneben, die Bahn war um den gepflasterten Streifen zu breit. Hof 2 reicht
    bis an die Hecke vor der Sporthalle; zwischen Hof 3 und dem Basketballplatz liegt Pflaster, kein Rasen.
  - **Hintergrundkarte ohne Stufen:** Die Kacheln waren um einen halben Kachelpixel gestreckt, um Haarlinien zu
    verdecken. Stark vergrößert sprang die Straße deshalb an jeder Kachelgrenze um bis zu 5 Pixel. Jetzt hat das Bild
    seine genaue Größe, nur eine Kopie dahinter reicht 1–2 Bildschirmpixel unter die Nachbarn (`tileOverlap`). Mit einem
    aus den Originalkacheln zusammengesetzten Bild verglichen: gleich. Haarlinien an 49 Grenzen bei 14 Zoomstufen und
    drei Pixeldichten gesucht: keine. Gesten kosten gleich viel Rechenzeit.
  - **Quellen:** Die LGB (Luftbild, Liegenschaftskarte) steht jetzt mit Lizenz beim Stand der Karte und auf den
    Druckseiten.
- 19.12.2026, später Abend (Antworten des Nutzers zu den Toren, Wunsch zu den Parkplätzen, Tests in Firefox):
  - **Parkplätze gerade:** Seit der Überarbeitung vom selben Tag folgten ihre Ränder dem Pflaster im Luftbild Punkt für
    Punkt und sahen „krüppelig“ aus. Jetzt haben alle drei gerade Kanten und rechte Winkel: an der Sporthalle in der
    Achse des Langen Grunds (−14,1°), an der Prenzlauer Chaussee und auf dem Wirtschaftshof in der Achse der Feldschule
    (−39,3°). Die Fahrspur zum Tor läuft parallel zur Sprintbahn. Schmale Beete zwischen den Stellplätzen sind
    weggelassen. Der Rand des Wirtschaftshofs, der Müllplatz und die Grünflächen daneben sind angepasst.
  - **Tore:** Das Tor am Ende der Sprintbahn steht jetzt als Hauptzufahrt für Autos in den Texten (gezeichnet war es so).
  - **Feuerwehr:** Ob sie durch das nördliche Tor fährt, sagt der Plan nicht mehr. Der Weg dort heißt „Weg vom nördlichen
    Tor zu Hof 3“ (Kennung `zufahrt-feuerwehr` unverändert), Hof 3 bleibt Feuerwehrstellplatz.
  - **Browser-Tests** laufen unter Windows jetzt im installierten Firefox statt in Edge, dessen Programmdatei auf dem
    Entwicklungsrechner fehlt. Sie tippen Suchtexte mit echten Tasten ein, weil `fill` dort das Feld leer lässt.
- 20. und 21.12.2026 (Übergänge in Firefox geprüft, dabei eine Unschärfe in allen Browsern gefunden und behoben):
  - **Übergänge in Firefox:** Zehn Stellen rund um das Gelände in Firefox und Chromium nebeneinander verglichen: keine
    Lücke, kein Versatz. Haarlinien an den Kachelgrenzen im fertig gezeichneten Fenster bei 14 Zoomstufen gesucht:
    keine. Nur in Bildschirmfotos über Playwright weicht in Firefox etwa jede zehnte Probe um 2–3 von 255 Stufen ab,
    das ist nicht zu sehen.
  - **Plan nach dem Zoomen unscharf (behoben):** Ursache war `will-change: transform` an der Planebene. Chromium 159
    vergrößert die Ebene damit nur, statt sie neu zu zeichnen, Firefox 162 zeichnet sie gröber. In Ruhe blieben Wände
    und Linien weich: in Chrome je nach Stelle bei 50–98 % der möglichen Kantenschärfe (PC und Handy-Format), in Firefox
    weit hineingezoomt bei 76–89 %. Jetzt zeichnet der Browser den Plan neu, sobald die Karte eine halbe Sekunde ruht
    (`moveLayer` in `school-map.tsx`): Der Hinweis fällt weg, in Chrome nur für ein Bild, in Firefox bis zur nächsten
    Bewegung. Danach überall 100 %, nur die gedrehte Karte in Chrome 84–88 %; das ist selbst dreifach vergrößert kaum
    zu sehen.
  - **Eine halbe Sekunde**, weil Firefox eine Ebene nach der letzten Änderung noch kurz für bewegt hält: Nach 150 ms
    zeichnete es wieder grob, ab 300 ms genau.
  - **Geschwindigkeit:** Bliebe der Hinweis auch in Chrome in Ruhe weg, stockte der Anfang jedes Wischens
    (`perf-handy.ts`, CPU ×4 und ×6, je drei Läufe: im Mittel 11 statt 2 Bilder über 50 ms). Deshalb kommt er dort gleich
    wieder, der Unterschied beim Wischen liegt dann im Rauschen. Das Neuzeichnen nach dem Zoomen kostet auf einem sehr
    langsamen Handy etwas (CPU ×6, alt und neu abwechselnd in einer Sitzung, Bilder über 50 ms: Hineinzoomen 16 → 21,
    Herauszoomen 13 → 18). Ziehen in Firefox ist so flüssig wie vorher.
  - **Warum es nicht auffiel:** Die Prüfung vom 10.12. („bei Zoom 5 scharf“) lief über ein Bildschirmfoto, und das lässt
    die Seite oft selbst neu zeichnen. Schärfe deshalb am Bildstrom messen (Chromium: CDP `Page.startScreencast`) oder am
    fertigen Fenster (Firefox: `drawWindow` mit `DRAWWINDOW_USE_WIDGET_LAYERS`), und immer gegen ein Bild, das erst nach
    einer Pause neu gezeichnet wurde. Ein Browser-Test prüft jetzt, dass der Hinweis nach dem Zoomen wegfällt.
- 22.12.2026 (Auftrag: alle Außenanlagen und Grünflächen auf den Luftbildern nachmessen, ihr Verhalten über die Ebenen prüfen,
  die Stelle unter den Umkleiden der kleinen Halle auf Ebene 0 schön machen, die große Halle genau in der Mitte teilen):
  - **Alle Flächen neu gemessen** an den Luftbildern (DOP20 vom 01.05.2026 in Farbe und Infrarot; 2023, 2020 und 2017 für
    Stellen unter Bäumen und im Schatten), mit Raster in den Achsen der Gebäude und des Langen Grunds. Hof 2 ist 34 × 31 m
    groß. Neu gezeichnet: die Beete auf den Parkplätzen, in Hof 3 und bei den Fahrradständern, der halbrunde Platz in
    Hof 3, der Platz am Beach-Volleyballfeld, die Terrasse der Mensa, der tiefe Gang um die Sporthalle und die
    Stützmauern. Aus 34 Flächen sind 50 geworden (mit 70 Teilstücken), alle alten Kennungen gelten weiter.
  - **Was sich draußen geändert hat:** An der Hofseite des Foyers wurde zwischen 2020 und 2023 eine Rampe mit Podest gebaut
    (die Stufen der Pläne von 2011 sind weg). Die Außentreppe am Keller westlich von Haus 1 gibt es nicht mehr; vor den
    Ausgängen führen Stufen nach Norden hinauf. Beides ist gezeichnet, die alten Treppen sind aus den Grundrissen
    entfernt. Auf Ebene 1 steht jetzt auch der Fuß der Außentreppe an der Aula.
  - **Höhe je Fläche** nach dem Gelände- und Oberflächenmodell der LGB (nur angesehen). Auf jeder Ebene sind die Flächen
    voll gefärbt, auf die man dort hinausgehen kann, die anderen blasser; Böschungen und Außentreppen gehören zu beiden
    Ebenen. Alle Türen ins Freie passen dazu (neue Regel H). Die Terrasse über dem Keller westlich von Haus 1 ist auf
    Ebene 1 und 2 jetzt Teil von Hof 1, vorher lag dort ein graues Dach.
  - **Unter den Umkleiden der kleinen Halle:** Auf Ebene 0 lagen mehrere Hilfsumrisse nebeneinander, ein Streifen am
    überdachten Gang blieb ohne Rand. Jetzt hat alles, was es auf einer Ebene nicht gibt, eine gemeinsame graue Fläche mit
    einem durchgehenden Rand – auf allen Ebenen und im Druck.
  - **Große Halle:** genau in der Mitte (17,7 von 35,4 m) in gH1 und gH2 geteilt, gestrichelte Linie. Jede Hälfte hat ihre
    eigene Tür zum Foyer, einen Notausgang und einen Geräteraum. `sh-halle` ist jetzt gH1 (alte Links gelten weiter),
    `sh-halle-2` ist gH2. Welche Hälfte wirklich gH1 heißt, ist angenommen (siehe 11).
  - **Routen:** Mauern sperren, Hecken und Beete werden umgangen, Schritte im Freien stehen auf der richtigen Ebene. Ohne
    Treppen kommt man jetzt über die Rampe ins Foyer; über den steilen Garten an Haus 1 führt so ein Weg nicht mehr,
    sondern durch die Mensa zum Aufzug. Schmale Tore waren im Raster fast geschlossen, sie sind jetzt so breit wie
    gezeichnet.
- 23.12.2026 (Auftrag: kleiner Entwicklermodus mit eindeutigen IDs für jede Form; Frage zu basemap.de):
  - **Entwicklermodus** wie in Abschnitt 5 beschrieben: 1457 Formen, alle IDs verschieden. Neu dafür: Die Zeichenroutine
    meldet auf Wunsch jede Tür, jedes Fenster usw. (`onPart` in `engine.ts`), Teilstücke von Außenflächen, Tore, Mauern und
    Zaunstücke haben Nummern. Im normalen Betrieb ändert sich nichts, auch die Ladegröße nicht.
  - **Warum die Hintergrundkarte langsam wirkt** (gemessen in Chromium, 1600 × 900): Der Server von basemap.de antwortet
    schnell (Median 0,05–0,12 s je Kachel), spricht aber nur HTTP/1.1. Der Browser holt darum höchstens 6 Kacheln
    gleichzeitig, die übrigen warten im Mittel 1–2 s; die 24 sichtbaren sind 1,4–3 s nach der ersten Anfrage da. Abhilfe
    wäre, die Kacheln rund um die Schule mit auf die eigene Seite zu legen (CC BY 4.0 erlaubt es mit Quellenvermerk). Noch
    nicht umgesetzt, dem Nutzer angeboten.

## 11. Offene Fragen

Zum Abhaken beim Rundgang durch die Schule, nach Laufweg geordnet und ohne Koordinaten:
[BEGEHUNG.md](BEGEHUNG.md) (seit 17.12.2026, bei neuen Fragen mitpflegen).
Was der öffentliche Plan zeigt und wie man ihn einschränken könnte (für die Schulleitung):
[SICHERHEIT.md](SICHERHEIT.md).

### Später klären – der Nutzer hat darum gebeten, noch einmal nachzufragen
- **Ein- und Ausgänge:** Welche Ein- und Ausgänge sind in Benutzung (rosa/gelbe Eingänge aus der Legende der Skizze)?
- **Haus 2:** Sind 223/224 die Räume der Schulsozialarbeiter (heute in der Karte Bodenzug 223 und Lehrmittel 224)?
- **Haus 5:** Wie verteilen sich die Nummern 150–152 / 250–252 auf die Ostseite (je Etage nur zwei Räume)?
- **Haus 5 OG** (Nutzer klärt das): Neben Plan 2 von 2026 hängt ein Türschild „25… Reinigu…“ (nach dem Standortpunkt
  wahrscheinlich die Tür „Elektro“) – wie lautet es ganz, und haben die beiden Unterrichtsräume Nummern (250–252)?
  Ist die Heizung etwa 1,5 m breit (Plan 2026) oder 1,9 m (2024, so gezeichnet)?
- **Haus 5, Verbindungsgang:** Führt die Treppe im Gang vom EG ins OG? (Beide Pläne sprechen klar dafür, so gezeichnet
  und seit 13.12.2026 von der Wegsuche benutzt.)
- **Haus 5 OG, Lehrerzimmer:** Kommt man vom Flur zuerst ins Lehrerzimmer (Plan 2024, so gezeichnet) oder in die
  Teeküche (Plan 2026, Trennwand dort rund 1,8 m näher an der Informatik)? **Sammlung:** Sitzen die Türbänder auf der
  Seite zu Haus 2 (2024, so gezeichnet) oder zum Treppenhaus (2026)?
- **Haus 3:** 048 als „Raum mit Bühne“ und 049 als Lehrerzimmer (früher Kostüme) bestätigen.
- **Haus 3, Gang zu Haus 1:** Gibt es die Tür vom Podest in den Mensa-Flur, und ist sie im Alltag offen? (Plan 2014
  zeigt sie, so gezeichnet; die Wegsuche nutzt sie, Haus 3 → Speisesaal 47 statt 61 m. Falls zu: in `haus3.ts` die zwei
  Türen bei x −2,83 und in `essenraum.ts` die Öffnung entfernen.) Ist die Tür links am Podest ins Freie ein Notausgang?
- **Haus 2 OG:** Steht die halbhohe Mauer etwa in der Mitte des früheren Treppenhauses Ost? Gibt es die Rauchschutztür im
  Flur bei 232/233 noch (Plan 2011; im EG seit 2026 nicht mehr)? Was liegt hinter der Hintertür der Bühne, kommt man
  von dort ins Freie (jetzt nur Notausgang)? Ist die Aula ohne Stufen erreichbar (Rampe, Treppenlift)? Sonst führt kein
  stufenloser Weg hinein (vier Stufen vom Flur hinunter zum Podest vor der Aula).

### Weitere offene Punkte
- **Große Halle (22.12.2026):** Welche Hälfte heißt gH1? Angenommen: die zu Hof 2 (erste Tür vom Eingang, Geräteraum 1).
  Falls andersherum: in `raeume.json` die Angaben von `sh-halle` und `sh-halle-2` tauschen.
- **Außenanlagen nach dem Luftbild (22.12.2026), bitte vor Ort ansehen:**
  - Rampe und Stufen am Foyer (Hof 1): Stimmt die Lage, und ist die Rampe für Rollstühle gedacht?
  - Ausgänge an der Westecke von Haus 1 auf Ebene 0: Führen Stufen nach Norden zum Platz an Haus 3 hinauf?
  - Acht helle, gestreifte Gebilde auf der Terrasse über dem Keller von Haus 1 und vier an der Mensa: Bänke oder Tische?
  - Zwei quadratische Einfassungen auf dem Platz am Beach-Volleyballfeld: Bänke, Beete oder Spielgeräte?
  - Kommt man vom Parkplatz an der Feldschule direkt durch das Grün zum Beach-Volleyballfeld? (Routen gehen dort durch)
- **Verbinder UG (17.12.2026):**
  - Ist der Gang zwischen Heizung und Vorraum wirklich eine durchgehende Treppe ins EG?
  - Gibt es zwischen Technikraum und Heizung einen offenen Durchgang mit Stufen, und geht es dort hinunter?
  - Ist unter dem überdachten Gang neben dem Sporttrakt (x 26,33–27,94) kein Keller?
- **Haus 2 UG (17.12.2026):**
  - Schlägt die Außentür des Windfangs nach außen auf? Auf dem Foto verdeckt das Schild die Stelle.
  - Reicht der WC-Block direkt an den Ostlauf der Treppe?
- **Feldschule (17.12.2026):**
  - Liegt die Außentür wirklich rund 1,7 m hinter der Fassade, mit einer Nische davor? Gibt es dort Stufen oder eine
    Rampe?
  - Haben die WC-Vorräume eigene Nummern (064 und 066 fehlen in der Liste)? Sollen Vorraum und WC getrennt gezeichnet
    werden?
- **Sporthalle (17.12.2026):** Sind die beiden Räume mit eigener Außentür (oben links und unten links auf dem Plan)
  Technikräume? Nach innen haben sie keine Tür.
- **Haus 5:** Wie tief ist die Bühne im Theaterraum (geschätzt rund 2,1 m = 1,6 Einheiten)?
- **Lage von Haus 3:** Drei Quellen sprechen dafür, dass Haus 3 rund 0,7–1,0 m weiter von Haus 1 entfernt liegt (im
  Luftbild liegen alle Traufen versetzt; der Gang zu Haus 1 ist im Plan von 2014 12,1 m lang, im SSB-Plan 11,3–11,9 m, in
  der Karte 10,96 m). Die Größe stimmt auf ±0,3 m. Unverändert gelassen, weil Gang, Mensa und Außenanlagen mitwandern
  müssten.
- **Mensa-Flur:** Doppelte Querlinie mit Stütze bei y 13,55–13,8 (Höhe der Terrassenkante) – Stufe, Fuge oder Glaswand?
  Nicht gezeichnet. Die zwei Blöcke an der Terrassenkante: Stufen oder Sitzblöcke? (dünn gezeichnet)
- **Haus 2 OG, Ostwand des Aula-Flügels:** Umriss bei x 27,94, die Fotos zeigen 27,3–27,55. `data.ts` und das EG haben
  denselben Wert, ändern nur gemeinsam. Schornstein in 220 und WC-Trennwände im OG nicht gezeichnet.
- **Haus 2 EG, Tür zum Verbindungsgang (Haus 5):** Auf welcher Seite sitzen die Türbänder? Der Plan von Haus 2 zeichnet
  sie im Norden, der von Haus 5 im Süden (beide Juli 2026; gezeichnet wie auf dem von Haus 5).
- **Haus 1, Schacht:** Der 0,75 m breite Schacht zwischen Werkstatt, HAR-Elektro und Kunst (auch dem Nutzer unbekannt)
  geht nach den Plänen massiv durch alle drei Geschosse, vermutlich ein Schornstein; als Aussparung ohne Raum gezeichnet.
- **Haus 1 OG:** Aufzug und Gang zum Aufzug zeichnet der Plan von 2026 0,35–0,5 m weiter östlich; beibehalten, weil der
  EG-Plan 2012 und der OG-Plan 2011 (vor dem Aufzugeinbau) zum Umriss passen. Raumnummern im OG: Die Etagentafel nennt
  201–207, die isometrische Übersicht 203–215 – welche gelten?
- **Haus 1 EG:** Hängt im Physikraum ein Feuerlöscher oder eine Löschdecke (Plan 2011: Löschdecke; als Feuerlöscher
  gezeichnet, ein eigenes Zeichen fehlt)? Wohin schlägt die Tür zur Außentreppe West auf (nicht gezeichnet)?
- **Haus 1 UG, Raumnummern:** Stimmen 004 und 005 (Vorbereitung Kunst), 006 (Server), 008 (Hausmeister), 012
  (Vorb./Sammlung), 014 (Küche) und 015 (Speiseraum)? Gehören 007 zum HAR-Elektro, 017 zum WC, 019 zur Umkleide und 020
  zum Kiosk (aus der Übersicht nicht sicher, darum nicht eingetragen)?
- **Außenanlagen:** Tore, Wege und Müllplatz nach dem Luftbild, der Zaun seit 19.12.2026 auf der Grundstücksgrenze; die
  Grenze zwischen Wirtschaftshof und Schulgelände (Zaun) bitte vor Ort prüfen.
- **Südliches Tor an der Prenzlauer Chaussee (19.12.2026):** Im Luftbild steht es rund 2,5 m weiter innen als der Zaun.
  Stimmt das, und läuft der Zaun dort nach innen?
- „RIP“-Kästchen an der Sprintbahn (Skizze) – Bedeutung unklar.
- **Platz am Beach-Volleyballfeld:** Die Pflasterfläche zwischen Hof 2, Feldschule und Beach-Volleyballfeld ist seit
  22.12.2026 eine eigene Fläche mit diesem beschreibenden Namen. Gehört sie zu Hof 2, oder hat sie einen eigenen Namen?
- **Rasenstück an der Feldschule:** Im Luftbild liegen darauf etwa fünf runde helle Gebilde – Sitzsteine, Beete, Kunst?
- **Tor am Langen Grund (Nordost):** Es folgt genau der Einfahrt des Wirtschaftshofs, seit 19.12.2026 nach dem Luftbild
  5,7 Einheiten (7,4 m) breit – stimmt das vor Ort?
- **Wege außerhalb der Schule (seit 14):** Die Karte plant Fußwege nach Wandlitz selbst über das OSM-Wegenetz
  (Stand 10.12.2026); Wege mit `access=private/no` ohne Fußgängerfreigabe sind ausgelassen, Feldwege kosten etwas mehr
  als Straßen. Welches Tor Besucher nehmen sollen, ergibt sich aus dem kürzesten Weg – gibt es Tore, die außerhalb der
  Schulzeit geschlossen sind (dann bräuchte die Route eine Uhrzeit)? Gehwege ohne Namen tragen den Namen der Straße
  daneben; Fehlzuordnungen bitte melden.
- **Infobildschirm (`?kiosk=1`, seit 14):** Wo genau steht der Bildschirm (angenommen: Foyer Haus 2, Eingangshalle)?
  Soll er nach 2 min ohne Berührung zurückspringen (Wert `KIOSK_IDLE_MS` in `lib/school-map/kiosk.ts`)?
- **Navigation (seit N2/N3), bitte vor Ort prüfen:**
  - Nur die zwei Fluchttreppen (Außentreppe West an Haus 1, Außentreppe an der Aula) sind gesperrt. Dürfen andere
    Notausgänge im Alltag benutzt werden (z. B. der Westausgang von Haus 3 mit der Außentreppe am Notausgang, den
    Routen von der Sporthalle zur Cafeteria nehmen)? Falls nicht: Türen mit `emergency: true` markieren.
  - (Erledigt 13.12.2026: Das Treppenhaus in Haus 1 OG ist nach den Plänen durch verglaste Wände mit Türen vom Flur
    getrennt, so gezeichnet.)
  - Aufzüge im OG: Auf welcher Seite haben sie ihre Türen (angenommen: zur längsten Wand am Flur/Treppenraum)? Im UG und
    EG liegen sie auf der Westseite zum Gang bzw. Foyer (Pläne 2026).
  - Gibt es eine Rampe am Stufenband im Gang unter dem Foyer (Haus 1 UG)? Ohne Rampe sind WC Damen und Putzmittelraum
    im UG nicht stufenlos. (Im Verbindungsgang Haus 5 EG gibt es keinen Höhenversatz, siehe Protokoll 13.12.2026.)
  - Angenommen offen (seit 14, sonst liefen Routen außen herum): Haus 2 UG Windfang ↔ Treppenhaus. Ist dort eine Tür,
    die verschlossen ist? (Haus 5 Flur ↔ Verbindungsgang ist nach allen Plänen offen.)

### Geklärt (Antworten des Nutzers vom 19.12.2026)
- Tor am Ende der Sprintbahn: „hauptsächlich zufahrt für autos“. Das südliche Tor bei den Fahrradständern bleibt als
  Eingang zu Fuß gezeichnet.
- Feuerwehr durch das nördliche Tor zu Hof 3: „jaein, das ist kompliziert, erstmal weglassen“. Der Plan sagt dazu nichts;
  erst wieder ansprechen, wenn der Nutzer darauf zurückkommt.

### Geklärt am Luftbild (19.12.2026)
- Streifen zwischen Sprintbahn und Parkplatz Süd: eine Hecke, davor an der Bahn ein schmaler Pflasterstreifen.

### Geklärt (Antworten des Nutzers vom 17.12.2026)
- Gebäudenamen mit „???“: statt „???“ die Ebene, z. B. „Haus 2 – Ebene 1“ (erledigt 17.12.2026).

### Geklärt (Antworten des Nutzers vom 09.12.2026)
- Sporttrakt: Der überdachte Gang auf Ebene 1 als Dachfläche und der Sporttrakt im OG in der Größe von `haus25` passen.
- Haus 2/5 OG: Die „Quatsch“-Treppe war die L-Treppe am Ostende von Haus 2; der Flur im OG von Haus 2 (etwa 2,3 m)
  passt („erstaunlich gut“).
- Haus 3: Wände 0,4 m innerhalb der Dachtraufe, Flur etwa 1,95 m – passt.
- Haus 1 UG: Kiosk-Tür zur Halle stimmt; der Kelleranbau im Westen stimmt (auf Ebene 0 sauber an Hof 1 angeschlossen,
  M20c).
- Service Worker: nur in Produktion registrieren (M20a). ESLint einrichten (M20a).
- Grünflächen nach dem Infrarot-Luftbild nachziehen (M20d); Detail-Leiste einklappbar, Räume mit Ebene, Gebäude und
  Raumnummer, Raumlisten anklickbar (M20b).

### Geklärt (Antworten des Nutzers vom 08.12.2026)
- Haus 5 OG (Fluchtplan 2026): Elektro, Heizung, zweimal Allg. Unterricht, Sammlung, Lehrerzimmer, Informatik;
  im Verbindungsgang Rampe und Treppe nebeneinander; Haus 2 OG: Tür zwischen Flur und früherem Treppenraum Ost.
- Haus 3 nach dem Luftbild verkleinern („das Luftbild wird ja wohl kaum lügen“); Basketballplatz = der dunkle Belag;
  die Treppe an der Südwestecke von Haus 3 ist im Luftbild zu erahnen (jetzt im Weg an der Stirnwand).
- Dunkelblau in der Skizze = Parkplatz; „F“ = Feuerwehrstellplatz, gilt für ganz Hof 3.
- Haus 3: „Pb“ = Politische Bildung; die Wand zwischen den Räumen bleibt; Nummern nach der isometrischen Übersicht.
- Haus 1 UG: 013 ist der zweite Kunstraum; der Gang unter dem Foyer stimmt.
- Haus 2: Kopierraum 221, Krankenzimmer im Sekretariat 120, „M | W“ gilt auf beiden Etagen (auch Haus 1); Aula passt.
- Haus 5: EG-Präsentationsraum = Theaterraum mit kleiner Bühne an der Nordseite; Gruppen-/Konferenzraum mit mobiler
  Trennwand (wie Feldschule 050/051); „Temu-Sofa“ = Sofaecke am Westende des OG-Flurs; Besprechung = Lehrerzimmer mit
  Teeküche hinter der Trennwand; der „Nebenraum“ ist Luftraum.
- Aufzüge: der nördliche (Foyer) fährt über alle drei Ebenen, der südliche nur Ebene 1 ↔ 2.
- Außenanlagen: Weitsprung-Anlaufbahn neben der Sprintbahn endet im Beach-Volleyball-Sand; Bergschule = Hauptbau
  (Haus 1, 2, 3, 5); Parkplatz an der Turnhalle = Schulparkplatz außerhalb des Zauns, ein weiterer auf dem
  Wirtschaftshof (eingezäunt); der Garten hat keinen Namen und ist kein Pausenbereich; der Hof nördlich von Haus 2
  (steiler Hang, Mauer, Beton an Haus 1) gehört zum Wirtschaftshof.

## 12. Stabilität und Struktur (Plan für den Lauf am 09.12.2026, 01:54 Uhr)

Auftrag des Nutzers (08.12.2026): Beim Rein- und Rauszoomen ruckelt die Karte manchmal, weil es so viele Formen gibt.
Ideen sammeln – gern auch große Strukturänderungen –, die den Schulplan stabiler machen und gegen Fehler durch
Überlappungen helfen; umsetzen im geplanten Lauf um 01:54 Uhr, zwischendurch immer committen und pushen.

### 12.1 Ausgangslage (gemessen am 08.12.2026, Dev-Server, Browserbereich verdeckt → nur JS + Stil, ohne Malen)
Messung im Browser: 60 synthetische Mausrad-Schritte auf das Karten-SVG, nach jedem Schritt zwei MessageChannel-Runden
und erzwungenes Layout (Skript: siehe 12.4, Schritt 0).
- Zoom 0,5 (Ebene 1): 306–310 SVG-Knoten, je Schritt Median 10,4 ms, 90 % 38,7 ms, max. 74 ms.
- Zoom 5 (Details und Beschriftungen an): 515 Knoten, davon 97 Texte; Median 12,2 ms, 90 % 51,8 ms, max. 65 ms.
- 80 Elemente mit `transition-all`, 3 SVG-Masken (Außenbereich unter allen Gebäuden, Wegefläche, Wegkanten).
Ein Bild hat 16 ms – schon ohne Malen reißt jeder zehnte Schritt das Budget; dazu kommt das Neu-Rastern der Masken
bei jeder Skalierung.

### 12.2 Ursachen (aus dem Code)
1. Jeder Mausrad-/Touch-/Maus-Schritt ruft `setView` auf → `SchoolMap` rendert alles neu: alle Gebäudeformen dreimal
   gefiltert, alle Pläne (`renderPlanGeometry`), die ganze Außenanlage samt Masken und Beschriftungen.
2. Viele Attribute hängen direkt am Zoom: Strichstärke der Gebäudeumrisse (`STROKE_WIDTH / zoom`), Außenbeschriftungen
   (`unitsPerPx`), Detailstufen (`zoom >= PLAN_LOD…`) – jeder Schritt ändert also wirklich DOM-Attribute.
3. `transition-all duration-200` auf allen Formen: jede Änderung der Strichstärke startet CSS-Übergänge auf Dutzenden
   Elementen gleichzeitig.
4. SVG-Masken (`renderOutdoorMask` mit allen Grundrissen, `renderPathMasks` für Wege) und Gruppen-Deckkraft (Wege)
   werden bei jeder Skalierung neu gerastert – teuer bei Zoom 5.
5. `keptStreetLabel` ruft sich selbst für alle vorherigen Beschriftungen auf (exponentiell; heute nur wenige
   Straßenlabels, aber jede neue macht es doppelt so teuer).
6. Struktur: Umrisse stehen mehrfach im Code (Plan-Umriss + Hilfsumrisse `L1oB`, `nTal`, `Bergs-komp`, `haus25` in
   `data.ts`) – bei jeder Änderung (z. B. Haus 3 verkleinert) müssen drei Stellen von Hand nachgezogen werden;
   Überlappungen fallen nur auf, wenn man sie zufällig sieht.

### 12.3 Ideen (nach Nutzen/Risiko geordnet)
- **A Schnelle Gewinne:** `transition-all` → `transition-colors` (nur Hover/Auswahl-Farben); Zoom-Schritte pro
  Bild bündeln (`requestAnimationFrame`, höchstens ein `setView` pro Bild); `keptStreetLabel` iterativ (einmal je
  Straße, gemerkt je gerundetem Maßstab); Strichstärke der Umrisse über eine CSS-Variable `--map-zoom` am SVG statt
  pro Element.
- **B Große Änderung 1 – Gesten ohne React:** Während Zoom/Verschieben/Drehen nur das `transform` der Kartenebene per
  Ref setzen (im `requestAnimationFrame`), den React-Zustand erst am Ende der Geste übernehmen (z. B. 120 ms nach dem
  letzten Ereignis bzw. bei `touchend`/`mouseup`). Dazu die Ebenen als gemerkte Komponenten (`React.memo`):
  Außenanlage, Grundrisse, Gebäudeformen (abhängig von Ebene + Auswahl), Pläne (abhängig von Ebene + Detailstufe
  0/1/2 statt Zoom), Beschriftungen. Ergebnis: während der Geste keine React-Arbeit, danach nur die Ebenen, deren
  Detailstufe sich geändert hat.
- **C Große Änderung 2 – Deckende Mischfarben statt Masken:** Alle Außenflächen, Wege und Straßen mit deckenden
  Farben (`color-mix(in srgb, <Farbe> x %, var(--map-bg))`, hell und dunkel), Reihenfolge Straßen → Wegkanten (doppelt
  breiter Strich) → Wegflächen → Flächen → Zaun → Grundrisse deckend in Hintergrundfarbe → Dächer. Dann braucht es
  keine Maske mehr (Gebäude decken die Außenanlage einfach ab), keine Gruppen-Deckkraft und keine Wege-Masken;
  Überlappungen können nicht mehr dunkler werden. Vorher/Nachher-Bildschirmfotos (hell/dunkel, Zoom 1 und 5, alle
  Ebenen) müssen gleich aussehen.
- **D Große Änderung 3 – Geometrie-Prüfung im Repo:** Die Prüfungen aus M18m (Räume überlappen nicht, Räume im
  Umriss, Umrisse je Ebene überlappen nicht, Außenflächen disjunkt außer ausgeschnittenen Flächen, Wege nur unter
  erlaubten Flächen, gemeinsame Wände, Doppelwände bis 0,9 m, Hilfsumrisse laufen nicht durch Pläne) als
  `tools/schulplan/check-geometry.ts` in TypeScript (Rasterung in ein `Uint8Array`, 10–20 px/m) mit
  `npm run check:schulplan` (über das vorhandene `jiti`). Nach jeder Kartenänderung laufen lassen; bekannte,
  gewollte Fälle (Treppen im Weg, Schacht in Haus 1 UG, Wegenden unter Höfen) stehen in einer Ausnahmeliste.
- **E Eine Quelle für Umrisse:** Hilfsumrisse, die nur noch über Plänen liegen, abschalten (`Bergs-komp` auf
  Ebene 1, `haus25` auf Ebene 2 – die Pläne zeichnen dieselben Außenwände; vorher prüfen, dass Auswahl, Suche und
  Beschreibungen nicht daran hängen). Graue „darunter“-Umrisse (`nTal` u. a.) aus den Plan-Umrissen erzeugen statt
  Koordinaten zu kopieren.
- **F Nur falls A–C nicht reichen:** Außenanlage in ein `<canvas>` (neu zeichnen nur bei Ebene/Thema/Zoom-Ende) oder
  Kacheln; DOM-Knoten der Pläne bei kleinem Zoom zu einem Pfad je Ebene zusammenfassen, Treffer per Punkt-in-Polygon.

### 12.4 Ablauf für den Lauf um 01:54 (je Schritt: tsc, Prüfung, Bildvergleich, committen und pushen)
0. PLAN.md lesen, `git status`, `git log`. Grundlinie messen: Browserbereich sichtbar machen (`show_pane` „preview“),
   `/schulplan`, dann im Browser per JavaScript 60 Mausrad-Ereignisse auf `svg[aria-label="Interaktiver Schulplan"]`
   (abwechselnd ±40, vorher 45 × −120 für Zoom 5), je Ereignis Zeit bis nach zwei MessageChannel-Runden und
   erzwungenem Layout; zusätzlich mit sichtbarem Bereich die Bildabstände per `requestAnimationFrame`. Werte ins
   Protokoll.
1. Schnelle Gewinne (A). Messen, committen.
2. Gesten ohne React (B) mit gemerkten Ebenen. Testen: Mausrad, Ziehen, Drehen (Umschalt/rechte Taste), Touch-Pinch per
   Ereignis-Simulation, Doppelklick, Kompass, „Ansicht zurücksetzen“, Ebenenwechsel, Auswahl/Suche. Messen, committen.
3. Deckende Farben statt Masken (C). Vorher/Nachher-Bilder hell/dunkel; bei sichtbaren Unterschieden, die sich nicht
   beheben lassen, zurücknehmen und im Protokoll begründen. Messen, committen.
4. Geometrie-Prüfung (D) ins Repo, `package.json`-Skript, alle Befunde abarbeiten oder als Ausnahme begründen.
5. Hilfsumrisse aufräumen (E), danach wieder die Prüfung.
6. Abschluss: Messwerte vorher/nachher, offene Punkte, Checkliste (M19a–M19e unten) und Zusammenfassung im Chat.
Rahmen: keine neuen Abhängigkeiten ohne Rückfrage (Downloads brauchen die Zustimmung des Nutzers); Aussehen bleibt
gleich; nur auf `feldschule-putzmittelraum-fix` committen/pushen, nie mergen; nach `npx tsc --noEmit` immer
`git checkout -- tsconfig.tsbuildinfo`.

- [x] M19a Schnelle Gewinne (transition-colors, rAF-Bündelung, Straßenlabels iterativ, Zoom als CSS-Variable)
- [x] M19b Gesten ohne React-Render, Ebenen als gemerkte Komponenten mit Detailstufen
- [x] M19c Deckende Mischfarben statt SVG-Masken und Gruppen-Deckkraft
- [x] M19d Geometrie-Prüfung `npm run check:schulplan`
- [x] M19e Hilfsumrisse aufräumen (eine Quelle für Umrisse)

### 12.5 Ergebnis (09.12.2026)
| Messung (Gesten-Schritt, Dev-Modus) | vorher | nachher |
|---|---|---|
| Zoom 0,5: Knoten / Median / 90 % / max. | 306 / 6,8 / 32,2 / 38 ms | 217 / 2,3 / 3,1 / 27 ms |
| Zoom ≈ 4: Knoten / Median / 90 % / max. | 515 / 12,4 / 61,4 / 98 ms | 426 / 8,3–8,6 / 11,0–14,5 / 23–33 ms |
| SVG-Masken / `transition-all`-Formen | 3 / 80 | 0 / 0 |

Während einer Geste rendert React nicht mehr (nur bei Drehung, Wechsel der Detailstufe und an der Standardansicht);
das Zeichnen ohne Masken ließ sich im verdeckten Browserbereich nicht messen. Neu: `npm run check:schulplan` nach
jeder Kartenänderung; Gesamtumrisse von Haus 3, Haus 5, Feldschule, Mensa und der graue Umriss Haus 3 + Mensa kommen
aus den Plänen. Nicht umgesetzt (nicht nötig): F (Canvas/Kacheln).

### 12.6 Messung auf dem Handy (17.12.2026, Punkt 12)

`npx jiti tools/schulplan/perf-handy.ts http://localhost:3001/schulplan 1,4,6` am Produktions-Build
(`npx next build`, `npx next start -p 3001`). Pixel 7 in Edge, Touch-Gesten über CDP. Angegeben sind der Anteil der
Bilder über 50 ms und die blockierte Zeit, jeweils vorher → nachher. Die Werte schwanken zwischen zwei Läufen um bis
zu 30 %.

| Geste | CPU ×4 | CPU ×6 |
|---|---|---|
| Hineinzoomen ×3 (Schule) | 16 % / 1637 ms → 11 % / 664 ms | 21 % / 6125 ms → 24 % / 3235 ms |
| Wischen (Schule, nah) | 0 % / 15 ms → 0 % / 54 ms | 21 % / 1302 ms → 1 % / 118 ms |
| Herauszoomen bis Wandlitz | 10 % / 2319 ms → 2 % / 110 ms | 25 % / 12876 ms → 15 % / 2139 ms |
| Wischen (Wandlitz, Kacheln) | 0 % / 0 ms → 0 % / 0 ms | 1 % / 110 ms → 1 % / 69 ms |
| Zurück zur Schule hinein | 10 % / 665 ms → 0 % / 17 ms | 26 % / 4554 ms → 2 % / 193 ms |

Ohne Bremse (×1) war es vorher und nachher flüssig: höchstens 3 % der Bilder über 50 ms, höchstens 19 ms blockiert.

**Ursache.** Mit `Performance.getMetrics` aufgeteilt: Beim Zoomen gingen 40–50 % der Zeit in die Stilberechnung,
15–20 % ins Layout und 25–40 % ins Malen; das Skript brauchte nur 5–7 %. Je Änderung einer Zoom-Variablen in der
Schulansicht (Desktop-CPU):
- `--map-ppu` (Einblenden der Raumnamen) am ganzen Plan: 6–8 ms. Alle 213 Elemente wurden neu berechnet, obwohl sich
  nur wenige Namen ändern.
- `--map-zoom` (Strichstärke der Gebäude): 4–6 ms.
- `--map-u` als Schriftgröße der Außennamen: etwa 3 ms. Der Text wurde jedes Mal neu gesetzt.

**Änderungen.**
- Raumnamen: Die Deckkraft wird je Name gesetzt und nur dort, wo sie sich ändert (`fadePlanLabels` in `render.tsx`).
- Strichstärke: `--map-zoom` in Stufen von 2^(1/4). Höchstens ±9 % daneben fällt bei 1–2 px nicht auf.
- Außennamen: feste Schriftgröße, skaliert mit `transform: scale(var(--map-u))` wie die Schilder.

Die Masken an den Enden der Plan-Straßen (17.12.) machten im Hauptthread keinen messbaren Unterschied: mit und ohne
je zwei Läufe, die Unterschiede lagen im Rauschen.

**Rest.** Beim ersten Hineinzoomen baut React die Details des Plans auf einmal auf. Gebremst gibt es dabei einen langen
Schritt: bei ×4 bis 0,33 s, bei ×6 bis 1,25 s. Falls nötig: die Details in Stücken bauen, während der Browser
nichts zu tun hat, oder sie vorab verborgen im DOM halten.

## 13. Navigation, Umgebungskarte, Stabilität, Tore (Auftrag vom 09.12.2026, 23:26 Uhr)

### 13.1 Auftrag
- **Navigation:** von einem Raum den kürzesten Weg (über Treppen usw.) zu einem anderen Raum finden. Flucht- und
  Rettungstreppen dürfen nur im Notfall benutzt werden: die **Außentreppe an der Aula** (Haus 2 OG) und die
  **Außentreppe West an Haus 1** (EG/OG) – sie sind für die Navigation gesperrt.
- **Recherche:** was man am Plan noch verbessern könnte, und noch einmal, wie der Plan „schön stabil“ wird (ist schon
  deutlich besser geworden).
- **Umgebungskarte:** die Karte nach allen Seiten durch eine kostenlose Online-Karte erweitern, mindestens ganz
  Wandlitz; Läden, Bahnhöfe und die Häuser der umliegenden Wohngebiete über die Suche finden. Räume und Gebäude der
  Schule stehen in der Suche immer **vor** Wohnhäusern, Geschäften oder Bahnhöfen.
- **Tore und Ausfahrten:** alle Tore im Zaun und die Ausfahrten/Wege sollen sauber übereinanderliegen, nichts
  verschoben.
- Umfang: zwei volle 5-Stunden-Läufe. **Lauf 1** sofort hier im Chat, **Lauf 2** am 10.12.2026 um 03:33 Uhr hier im Chat
  (geplant per CronCreate in dieser Sitzung). Der Nutzer kann in der Zeit keine Fragen beantworten; die offenen Fragen
  in 11 bleiben offen, neue Unklarheiten kommen dorthin.

### 13.2 Entscheidungen und Annahmen
- **Sperre nur der zwei genannten Treppen:** Plan-Räume `h1-eg-treppe-west`, `h1-og-treppe-west` und die Tür
  „Notausgang Aula → Außentreppe“ (`emergency: true`). Andere Notausgänge (Türen) bleiben vorerst benutzbar – als
  offene Frage in 11 vermerkt.
- **Navigationsmodell (ohne neue Abhängigkeit):**
  - innen: Räume sind Knoten, Türen/Durchgänge verbinden genau zwei Räume (alle 296 eindeutig zuordenbar, 37 führen
    ins Freie); der Weg innerhalb eines Raums ist der kürzeste Weg im Raum-Polygon (Sichtlinie, sonst über die
    einspringenden Ecken, 0,35 m Abstand zur Wand);
  - Ebenenwechsel über eine **geprüfte Tabelle** (Treppen und Aufzüge, siehe `lib/school-map/nav/links.ts`), weil die
    Treppen in den Plänen unregelmäßig liegen (Treppe im Foyer, im Flur, Treppenhaus …);
  - außen: Raster (0,5 Einheiten) über alle Außenflächen; Gebäude und Zaun sperren, Tore öffnen; Kosten je Fläche
    (Weg/Hof 1, Grün 3, Sand 1,5, Treppe 1,3, unbenannte Flächen im Zaun 1,6); Außentüren hängen am nächsten freien
    Feld;
  - Suche: A* über Raumgraph + Außenraster in einem Durchlauf (Ziel kann auch eine Außenfläche oder ein ganzes
    Gebäude sein); Modus „barrierefrei“ meidet Treppen (Aufzüge, Rampen);
  - Prüfung in `npm run check:schulplan`: jeder Raum von jedem erreichbar (bis auf bekannte Ausnahmen), Beispielrouten
    mit erwarteter Länge, keine Route über gesperrte Treppen.
- **Umgebungskarte:** Kacheln einer freien Karte unter dem Plan (eigene Kachel-Ebene im vorhandenen Kartenelement,
  dreht und zoomt mit). Kandidaten: basemap.de Web Raster (BKG, CC BY 4.0, ohne Schlüssel) oder OpenStreetMap-Kacheln
  (Nutzungsrichtlinie: wenig Last, Namensnennung). Entscheidung nach Recherche in Lauf 2. Georeferenz: Ähnlichkeits-
  transformation Karteneinheiten ↔ Web-Mercator, angepasst an die OSM-Gebäudeumrisse der Schule.
- **Ortssuche:** statischer Auszug aus OpenStreetMap (Overpass) für die Gemeinde Wandlitz – Adressen, Läden, Bahnhöfe
  und Haltestellen, Straßen, wichtige Einrichtungen –, als JSON unter `public/`, erst bei der ersten Suche geladen
  (ODbL: Namensnennung „© OpenStreetMap-Mitwirkende“). Schulergebnisse immer zuerst.

### 13.3 Lauf 1 (09.12.2026, ab 23:30)
- [x] N1 Tore und Ausfahrten: Lage jedes Tors zum Zaun und zum Weg/zur Zufahrt messen, gerade ziehen, Tore genau auf
  den Zaun und mittig auf den Weg legen, Breite = Wegbreite; neue Regel in `check-geometry.ts` (Tor liegt auf dem Zaun,
  ein Weg kreuzt den Zaun nur in einem Tor).
- [x] N2 Navigationskern `lib/school-map/nav/` (Graph, Ebenen-Tabelle, Außenraster, A*, barrierefrei, Notfall-Sperre)
  + Prüfung in `check:schulplan`.
- [x] N3 Navigation in der Oberfläche: „Route hierher“ / „Von hier“ in den Details, Routenleiste mit Start/Ziel
  (Suche), Tauschen, barrierefrei; Route auf der Karte (aktuelle Ebene kräftig, andere Ebenen blass), Wechsel-Marken
  („Treppe hinauf zu Ebene 2“), Schrittliste (antippen = Ebene wechseln und hinzoomen), Länge und Gehzeit, Link teilen
  (`?von=…&nach=…`).
- [x] N4 Recherche: Verbesserungen und Stabilität (Web) → Liste in 13.5 mit Bewertung.
- Nach jedem Punkt: tsc, ESLint, Prüfung, Browser, Protokoll, committen, pushen.

### 13.4 Lauf 2 (10.12.2026, ab 03:33)
- [x] U1 Georeferenz der Karte (OSM-Gebäude über Overpass), Restfehler dokumentieren, als Konstante + Prüfung.
  (Vorgezogen in Lauf 1, siehe Protokoll 10.12.2026.)
- [x] U2 Kachel-Ebene unter dem Plan: sichtbare Kacheln je Zoomstufe, dreht mit, Dunkel-Darstellung im dunklen Design,
  Namensnennung, Zoombereich erweitern (bis ganz Wandlitz sichtbar), Verschieben über ganz Wandlitz erlauben,
  Schuldetails erst ab passender Zoomstufe; Leistung prüfen (Gesten, Kachelzahl).
  (Vorgezogen in Lauf 1, siehe Protokoll 10.12.2026; Bildrate nur ohne Zuschauer nicht messbar → U6.)
- [x] U3 Ortssuche: Overpass-Auszug Gemeinde Wandlitz → `public/data/wandlitz-orte.json` (+ Skript in
  `tools/schulplan/`), Suche erweitert (Schule zuerst), Auswahl fliegt hin, Infokarte mit Adresse und Link „Route in
  OpenStreetMap“; Navigation zur Schule von außen nur als externer Link.
  (Vorgezogen in Lauf 1, siehe Protokoll 10.12.2026.)
- [x] U4 Ausgewählte Verbesserungen aus der Recherche (13.5): Tore/Straßen gegen DOP20 + OSM geprüft,
  Bushaltestelle als Fläche und Routenstart, Tor-Schritte in der Wegbeschreibung (Lauf 1); QR-Linkliste
  `docs/schulplan/QR-LINKS.md`, „Stand der Karte“ (Lauf 2). links/rechts-Hinweise bewusst verschoben (siehe 13.5).
- [x] U5 Stabilität aus der Recherche (13.5): Service Worker „Netz zuerst“, Firefox-Test (WebDriver BiDi,
  `tools/schulplan/firefox-test.mjs`), Messung der Hauptthread-Pausen (Protokoll 10.12.2026, Lauf 2).
- [x] U6 Gesamtabnahme (alle Ebenen, Zoom, Suche, Navigation, Umgebung), Protokoll, Zusammenfassung.
- Reserve, falls Zeit bleibt: Barrierefreiheit der Bedienung (Tastatur, Screenreader), Standort per GPS auf der
  Umgebungskarte, Raum-Belegung/Stundenplan-Anbindung nur als Idee.

### 13.5 Recherche-Ergebnisse (N4, 10.12.2026)
Bewertung: **hoch** = großer Nutzen bei kleinem Aufwand, **mittel**, **Idee** = nur vormerken. Status: ✓ umgesetzt,
→ U4/U5 = Vorschlag für Lauf 2.

**Verbesserungen am Plan**
1. **„Hier bin ich“ per Link/QR-Code** (hoch, ✓ seit U4: `docs/schulplan/QR-LINKS.md`): Wegweiser-Systeme setzen den Startpunkt ohne
   GPS über QR-Codes an Eingängen und Knotenpunkten [1][2]. Der Link `?von=<Raum>` öffnet die Routenleiste mit Start;
   Knopf „Teilen“ in der Routenleiste (Web Share API, sonst Link kopieren) ist da. Fehlt: eine Liste fertiger Links
   für Eingänge/Treppenhäuser in `docs/schulplan/` (QR-Codes erzeugt die Schule mit einem beliebigen Generator).
2. **Suche mit Synonymen und Tippfehlern** (hoch, ✓ für die Schule): Wegweiser-Suchen sollen Alltagswörter
   verstehen („Toilette/Klo/WC“), Autovervollständigung und unscharfe Treffer bieten [2]. Umgesetzt in
   `lib/school-map/search.ts`: Synonymtabelle, Tippfehler (1 Fehler ab 4, 2 ab 8 Buchstaben, nur wenn sonst nichts
   passt), eigener Raumname vor dem Gebäudenamen, Feuerlöscher/Brandmelder nur nach vorn, wenn nach ihnen gesucht wird.
   → U3: dieselbe Bewertung für die Orte aus OpenStreetMap, Schule immer zuerst.
3. **Wegbeschreibung in Einzelschritten mit Richtung** (mittel, ✓ teilweise: Tor-Schritte und „über …“-Landmarken;
   links/rechts verschoben – die Wege laufen als kürzeste Linien durch die Raum-Umrisse, ihre Knicke sind keine echten
   Entscheidungspunkte, an Türen ginge es fast immer „geradeaus“; Hinweise wären oft irreführend): Die W3C-Hinweise zur kognitiven
   Barrierefreiheit empfehlen einzelne Handlungsschritte, wenig auf einmal und mehrere Formen (Text + Karte) [3]. Text
   und Karte gibt es; ergänzen: „links/rechts“ aus dem Winkel der Route an Türen und Treppen, Landmarken („am Ende des
   Flurs“).
4. **Stufenlose Route** (hoch, ✓ N2/N3): Richtlinien für digitale Wegweiser verlangen rollstuhlgerechte, stufenlose
   Wege [4]; Forschung zeigt, dass gerade das in Navi-Systemen oft fehlt [5]. Umgesetzt mit Aufzügen und Räumen mit
   Stufen; die Rampen-/Türfragen stehen in 11.
5. **Sensible Räume verallgemeinern** (Idee, Frage in 11 nötig): Die ETH Zürich zeigt kritische Räume in der
   öffentlichen Karte nur verallgemeinert [6]. Bei uns z. B. Brandmeldezentrale, Heizung, Technik, Archiv – in Suche
   und Navigation ausblenden? (Entscheidung der Schule.)
6. **Pflege bei Umbau/Umzug** (mittel, ✓ teilweise): Karten müssen bei Umbau und Umzügen nachgezogen werden [2].
   `npm run check:schulplan` prüft Geometrie und Navigation; ✓ „Stand der Karte“ in der Leiste ohne Auswahl
   (`MAP_STAND`), Regel in 7.
7. Ideen: Raumbelegung/Vertretungsplan anbinden, Kiosk-Ansicht im Foyer, Route drucken.

**Stabilität**
1. **Erst rendern, wenn die Ansicht ruht** (✓ seit M19b): genau das empfiehlt Felt für große Karten [7].
2. **Unschärfe durch `will-change: transform`** (✓ 21.12.2026): Chrome rastert Ebenen mit `will-change` beim Skalieren
   nicht neu, Inhalt kann unscharf werden; Abhilfe wäre `will-change` nur während der Geste [8]. Firefox kann nach
   Transformationen in „niedriger Qualität“ hängen bleiben [9]. Beides traf zu, die ersten Prüfungen (10.12., „scharf“)
   waren falsch. Jetzt wird der ruhende Plan neu gezeichnet, siehe Protokoll vom 20. und 21.12.2026.
3. **Mausrad-Einheiten** (✓ d48b2f6): Firefox liefert beim Mausrad teils Zeilen statt Pixel, Trackpad-Pinch kommt als
   Mausrad mit Strg [10][11]; jetzt umgerechnet und begrenzt.
4. **Safari-Pinch** (✓ d48b2f6): Safari meldet Trackpad-Pinch als eigene Gesten und zoomt sonst die Seite [12]; jetzt
   abgefangen. Die Safari-Tab-Übersicht per Pinch lässt sich laut WebKit-Fehlerbericht nicht immer verhindern [13].
5. **Ein Transform je Bild** (geprüft, nicht betroffen): Bei Pinch-Gesten mit Pointer Events zittert die Karte, wenn
   die Ereignisse der beiden Finger in verschiedenen Bildern ankommen; empfohlen: letzte Positionen merken und einmal je
   `requestAnimationFrame` anwenden, Gesten bei `pointerup/-cancel` sicher beenden [14][15]. Die Karte nutzt
   Touch-Ereignisse – jedes enthält beide Finger, und `touchcancel` beendet die Geste schon.
6. **Fehlergrenze** (✓ d48b2f6): eine Fehlergrenze nur um die Karte statt des ganzen Segments [16].
7. **Kachel-Ebene (Lauf 2)**: Kacheln erst nach der Geste nachladen, Zahl der `<image>`-Knoten begrenzen; bei vielen
   Elementen wäre Canvas der nächste Schritt [7].
8. Navigationsgraph (≈ 0,1–0,15 s beim ersten Mal) bleibt im Hauptthread; erst bei deutlich mehr Daten in einen Web
   Worker. (Seit 14 im Web Worker – mit dem Wegenetz von Wandlitz kam genug dazu.)

Quellen: [1] https://mazemap.com/post/indoor-navigation-campuses ·
[2] https://digitalsignage.com/digital_signage/docs/kiosk/wayfinding-interactive-directories ·
[3] https://www.w3.org/TR/coga-wayfinding/ ·
[4] https://inclusive.sa.gov.au/resources/state-authority-resources/accessible-wayfinding-and-signage/digital-wayfinding-guidelines ·
[5] https://arxiv.org/abs/2602.13233 ·
[6] https://www.esri.com/about/newsroom/arcwatch/swiss-university-enhances-accessibility-with-indoor-gis-technology ·
[7] https://felt.com/blog/from-svg-to-canvas-part-1-making-felt-faster ·
[8] https://developer.chrome.com/blog/re-rastering-composite ·
[9] https://github.com/zcreativelabs/react-simple-maps/issues/382 ·
[10] https://developer.mozilla.org/docs/Web/API/WheelEvent/deltaMode ·
[11] https://developer.mozilla.org/en-us/docs/web/events/wheel ·
[12] https://bugs.webkit.org/show_bug.cgi?id=195052 ·
[13] https://bugs.webkit.org/show_bug.cgi?id=233141 ·
[14] https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Pinch_zoom_gestures ·
[15] https://dev.to/danburzo/pinch-me-i-m-zooming-gestures-in-the-dom-a0e ·
[16] https://nextjs.org/docs/app/getting-started/error-handling

## 14. Große Displays, bessere Navigation, kein Flackern (Auftrag vom 10.12.2026, 18:52 Uhr)

### 14.1 Auftrag
„eine optimierte version für große displays, ab einer bestimmten pixelgröße/ diagonale in cm/pixel? und mach bitte,
das die navigation deutlich besser funktioniert und der plan ist wieder sehr groß, schau was du machen kannst, das er
beim anzeigen stabiel bleibt und nicht flackert, oder ewig lädt“. Nachfragen: Navigation zeigt teils nur eine
Fehlermeldung, keine Route zu einem Haus oder Bahnhof, Bedienung umständlich, Route schwer zu folgen, komische Wege,
langsam. Große Displays: Infobildschirm im Foyer, PC-Monitore, Smartboard/Beamer, schon am Tablet mehr Details bei
weniger Zoom. Flackern: Handy (Vercel), PC-Browser, beim Zoomen/Verschieben.

### 14.2 Entscheidungen
- Ein Browser kennt die Bildschirmdiagonale nicht, nur CSS-Pixel (die Pixeldichte ist darin schon herausgerechnet).
  Darum: Detailstufe nach Pixeln je Karteneinheit, Breiten-Layout ab 1280 CSS-px, für Smartboard/Beamer `&gross=1`
  (oder Browser-Zoom), für den Infobildschirm `?kiosk=1`.
- Fußwege außerhalb der Schule rechnet die Karte selbst (eigenes kleines Wegenetz statt externem Routendienst): keine
  Daten an Dritte, funktioniert offline aus dem Cache, gleiche Bedienung wie in der Schule.
- Routen im Web Worker statt im Hauptthread (Gesten bleiben flüssig, auch wenn Graph und Wegenetz entstehen).

### 14.3 Ergebnis
Siehe Protokoll 10.12.2026 (Auftrag 18:52). Commits: e576823 (Kachel-Hintergrund), a8fc9d3 (Durchgänge),
25c78e8 (Routen nach Wandlitz, Route folgen), 6466a3d (Web Worker), f625efa (große Displays, Infobildschirm).
