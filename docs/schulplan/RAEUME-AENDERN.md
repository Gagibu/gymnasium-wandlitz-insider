# Räume auf dem Schulplan ändern – ohne Programmieren

Ein Raum hat einen neuen Namen, eine andere Nummer oder wird anders genutzt? Dann reicht eine geänderte Zeile in einer
Textdatei. Das geht direkt im Browser auf GitHub.

## So geht's

1. Auf GitHub anmelden und die Datei öffnen:
   [lib/school-map/raeume.json](https://github.com/Gagibu/gymnasium-wandlitz-insider/blob/main/lib/school-map/raeume.json)
2. Oben rechts auf den **Stift** („Edit this file“) klicken.
3. Mit **Strg + F** nach der Raumnummer oder dem Namen suchen. Die Räume sind nach Haus und Ebene sortiert. Hat ein Raum
   keine Nummer, hilft seine Kennung: Der Schulplan zeigt sie mit `?dev=1` am Ende der Adresse (`…/schulplan?dev=1`).
4. Den Text **zwischen den Anführungszeichen** ändern.
5. Oben rechts auf **„Commit changes…“**, kurz dazuschreiben, was sich geändert hat, und bestätigen.
6. Die Website baut sich neu; nach ein bis zwei Minuten ist die Änderung zu sehen.

## Was in einer Zeile steht

```json
"h1-eg-physik": { "nummer": "117", "name": "Fachraum Physik", "kurz": "Physik", "nutzung": "fachraum", "info": "" },
```

| Feld | Bedeutung | Darf leer sein (`""`)? |
|---|---|---|
| ganz vorn (`h1-eg-physik`) | Kennung: verbindet die Zeile mit dem Raum auf der Karte, mit Links und QR-Codes | **Nie ändern** |
| `nummer` | Raumnummer | ja |
| `name` | voller Name in Suche, Infokarte und Wegbeschreibung | nein |
| `kurz` | Beschriftung auf der Karte, wenn der volle Name zu lang ist | ja, dann gilt `name` |
| `nutzung` | Art des Raums, siehe unten | nein |
| `info` | Text in der Infokarte | ja, dann steht dort ein automatischer Satz |

Steht ein Text in `info`, wird er nicht automatisch angepasst. Wenn sich der Raum ändert, also auch `info` ändern oder
leeren.

## Erlaubte Werte für `nutzung`

| Wert | wofür |
|---|---|
| `unterricht` | normaler Unterrichtsraum |
| `fachraum` | Fachraum (Physik, Kunst, Informatik …) |
| `buero` | Büro, Sekretariat, Lehrerzimmer |
| `lager` | Lager, Sammlung, Vorbereitung |
| `technik` | Technik, Heizung, Server |
| `halle` | Halle, Aula, Cafeteria |
| `wc` | Toiletten |
| `sonstiges` | alles andere |
| `flur`, `foyer`, `treppe`, `aufzug` | Wege durchs Haus – daran hängt die Wegsuche, nur ändern, wenn umgebaut wurde |

## Beispiel

Raum 117 wird vom Physik- zum Informatikraum:

```json
"h1-eg-physik": { "nummer": "117", "name": "Fachraum Informatik", "kurz": "Informatik", "nutzung": "fachraum", "info": "" },
```

Die Kennung vorn bleibt `h1-eg-physik`, auch wenn sie nicht mehr zum Namen passt.

## Darauf achten

- Anführungszeichen, Doppelpunkte, Kommas und Klammern stehen lassen.
- Im Text selbst keine geraden Anführungszeichen (`"`) verwenden, sondern „ “.
- Keine Zeilen löschen oder verdoppeln.

## Wenn etwas schiefgeht

- Mit einem Tippfehler baut sich die Website nicht neu, die bisherige Version bleibt online. Die Meldung bei Vercel
  beginnt mit „Fehler in lib/school-map/raeume.json“ und nennt den Raum.
- Rückgängig machen: auf GitHub in der Datei auf **„History“**, die letzte richtige Fassung öffnen und ihren Inhalt
  wieder eintragen.
- Wer das Projekt auf dem Rechner hat: `npm run check:schulplan` nennt Zeile und Fehler.

## Was hier nicht geht

Wände, Türen, Treppen und neue Räume stehen in den Grundrissdateien (`lib/school-map/plan/plans/`). Das braucht
Programmierkenntnisse, siehe [PLAN.md](PLAN.md).
