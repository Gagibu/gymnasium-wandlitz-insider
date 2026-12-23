# Links für QR-Codes am Schulplan

Erzeugt mit `npx jiti tools/schulplan/qr-links.ts` aus den Kartendaten – nicht von Hand ändern. `npm run
check:schulplan` meldet, wenn die Liste nach einer Kartenänderung neu erzeugt werden muss.

Ein Link öffnet den Schulplan mit diesem Ort als **Start** der Routenplanung; man wählt nur noch das Ziel. So
setzen Wegweiser-Systeme den Standort ohne GPS (siehe PLAN.md, 13.5). Die QR-Codes kann die Schule mit einem
beliebigen QR-Generator aus den Links erstellen und an den Türen aushängen.

Weitere Teile des Links: `&nach=<Kennung>` legt auch das Ziel fest (z. B. ein Aushang „Weg zur Aula“), und
`&ohne-treppen=1` plant stufenlos (Aufzüge, Rampen).

## Eingänge (Räume mit Tür ins Freie)

| Ort | Gebäude | Ebene | Link | Hinweis |
| --- | --- | --- | --- | --- |
| Eingangsnische | Feldschule | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=fs-eg-eingang |  |
| 002 Cafeteria | Haus 1 | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h1-ug-cafeteria | 2 Außentüren |
| 012 Vorbereitung/Sammlung | Haus 1 | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h1-ug-vorb-sammlung |  |
| Flur Ost | Haus 1 | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h1-ug-flur-ost |  |
| Lager | Haus 1 | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h1-ug-lager | 2 Außentüren |
| Windfang (Ausgang) | Haus 2 | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-ug-windfang |  |
| 145 Kleine Turnhalle | Haus 2 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-eg-turnhalle | 2 Außentüren |
| Flur Sporttrakt | Haus 2 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-eg-flur-sporttrakt | 2 Außentüren |
| Foyer (Eingangshalle) | Haus 2 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-eg-foyer | 2 Außentüren |
| Flur | Haus 3 | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h3-flur | 3 Außentüren |
| 155 Fachraum Musik | Haus 5 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h5-eg-musik |  |
| Flur | Haus 5 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h5-eg-flur | 2 Außentüren |
| Theaterraum | Haus 5 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h5-eg-theaterraum |  |
| Überdachter Eingang | Haus 5 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h5-eg-eingang |  |
| Flur | Mensa | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=essen-flur |  |
| Speisesaal | Mensa | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=essen-speisesaal | 6 Außentüren |
| Große Halle gH1 | Sporthalle | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=sh-halle | 2 Außentüren |
| Große Halle gH2 | Sporthalle | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=sh-halle-2 | 2 Außentüren |
| Nebenraum (Zugang von außen) | Sporthalle | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=sh-nebenraum-1 |  |
| Nebenraum 5 (Zugang von außen) | Sporthalle | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=sh-nebenraum-5 |  |
| Windfang (Eingang) | Sporthalle | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=sh-windfang |  |

## Treppenhäuser und Aufzüge

| Ort | Gebäude | Ebene | Link | Hinweis |
| --- | --- | --- | --- | --- |
| Aufzug Nord (Foyer) | Haus 1 | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h1-ug-aufzug | Aufzug |
| Treppenraum (am Haus 1) | Haus 1 | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h1-ug-treppenraum-nord |  |
| Treppenraum (am Verbinder) | Haus 1 | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h1-ug-treppenraum-sued |  |
| Foyer Haus 1 | Haus 1 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h1-eg-foyer |  |
| Aufzug Nord (Foyer) | Haus 1 | Ebene 2 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h1-og-aufzug | Aufzug |
| Treppenhaus | Haus 1 | Ebene 2 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h1-og-treppe-mitte |  |
| Treppenhaus | Haus 2 | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-ug-treppe |  |
| Aufzug Nord (Foyer) | Haus 2 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-eg-aufzug-foyer | Aufzug |
| Aufzug Süd | Haus 2 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-eg-aufzug | Aufzug |
| Flur | Haus 2 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-eg-flur |  |
| Treppenhaus Ost | Haus 2 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-eg-treppe-ost |  |
| Aufzug Süd | Haus 2 | Ebene 2 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-og-aufzug | Aufzug |
| Treppenraum | Haus 2 | Ebene 2 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h2-og-treppenraum |  |
| Verbindungsgang zu Haus 2 | Haus 5 | Ebene 1 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h5-eg-verbindungsgang |  |
| Treppenhaus | Haus 5 | Ebene 2 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h5-og-treppenhaus |  |
| Verbindungsgang zu Haus 2 | Haus 5 | Ebene 2 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=h5-og-verbindungsgang |  |
| Treppe (Fluchtweg) | Verbinder | Ebene 0 | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=vb-ug-treppe |  |

## Ankommen: Bushaltestelle und Parkplätze

| Ort | Gebäude | Ebene | Link | Hinweis |
| --- | --- | --- | --- | --- |
| Bushaltestelle „Wandlitz, Gymnasium“ | Außen |  | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=aussen-bushaltestelle |  |
| Parkplatz an der Prenzlauer Chaussee | Außen |  | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=aussen-parkplatz-sued |  |
| Parkplatz an der Sporthalle | Außen |  | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=aussen-parkplatz-nw |  |
| Parkplatz auf dem Wirtschaftshof | Außen |  | https://gymnasium-wandlitz-insider.vercel.app/schulplan?von=aussen-parkplatz-wirtschaftshof |  |
