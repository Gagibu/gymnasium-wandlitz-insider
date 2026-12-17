# Schulplan im Internet – Hinweise zur Sicherheit

Für die Schulleitung, Stand 17.12.2026. Der Schulplan unter `/schulplan` ist öffentlich. Diese Notiz fasst zusammen,
was er zeigt, und nennt Möglichkeiten, ihn einzuschränken. Entscheiden sollte die Schulleitung, bei Bedarf zusammen mit
dem Schulträger und der oder dem Brandschutzbeauftragten.

## Was öffentlich zu sehen ist

- **Grundrisse:** alle Gebäude auf allen Ebenen mit Wänden, Türen, Fenstern, Treppen und Aufzügen.
- **Räume:** 218 Räume mit Nummer, Name und Nutzung. Dazu gehören auch Räume, die nicht für alle gedacht sind:
  - Serverraum, Brandmeldezentrale (BMZ/SAA) und Hausanschlussraum Elektro;
  - Heizung, Elektro- und Technikräume;
  - Hausmeister/Werkstatt und Archive;
  - Schulleitung, Sekretariat und Lehrerzimmer.
- **Sicherheit:** Notausgänge und Tore im Zaun. Feuerlöscher und andere Schutzausrüstung lassen sich einblenden
  (anfangs aus).
- **Wege:** von jedem Raum zu jedem anderen und zu Orten in Wandlitz.
- **Druckansicht:** seit 17.12.2026 eine Druckansicht je Ebene, `/schulplan/drucken`.
- **Suchmaschinen:** Die Seite kann von Suchmaschinen gefunden werden. Nur die Druckansicht ist als „nicht
  indexieren“ markiert.

## Einordnung

- Ähnliches hängt als Flucht- und Rettungsplan ohnehin in den Fluren. Neu ist, dass der Plan von überall abrufbar und
  durchsuchbar ist und jeden Raum benennt.
- Viele Schulen veröffentlichen Lagepläne mit Raumnummern. Technikräume werden darin meist nicht eigens benannt.

## Möglichkeiten, vom kleinsten zum größten Aufwand

1. **So lassen:** nach Rücksprache mit Schulleitung und Schulträger.
2. **Technikräume neutral benennen:** „Technik“ statt Serverraum, BMZ oder Hausanschluss.
   - Das geht in `lib/school-map/raeume.json`, ohne Umbau.
   - Links und QR-Codes bleiben gültig, denn sie verwenden die Schlüssel, nicht die Namen.
3. **Suchmaschinen ausschließen:** `robots: noindex` für `/schulplan`. Über Links und QR-Codes bleibt der Plan
   erreichbar.
4. **Schutzausrüstung nur intern zeigen:** Feuerlöscher und Ähnliches nur nach Anmeldung.
5. **Innenräume nur nach Anmeldung:** Öffentlich blieben Gebäudeumrisse, Eingänge und Wege. Das ist ein größerer
   Umbau.

**Empfehlung:** mindestens 2 und 3. Das ist mit wenig Aufwand erledigt und nimmt dem Plan nichts, was Schülerinnen,
Schüler und Gäste brauchen.
