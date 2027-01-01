# ClearHome Services

Statische website (HTML, CSS, JavaScript), zonder build-stap. Elke wijziging op `main` komt via GitHub Pages online.

## Lokaal bekijken

```
python -m http.server 8080
```

Open daarna http://localhost:8080.

## Boekingspagina koppelen

1. Open Google Agenda op een computer met het account van de zaak en kies **Maken > Afspraakschema**.
2. Stel de duur, de beschikbare uren en de tijd tussen afspraken in, en sla op.
3. Open de boekingspagina en kopieer de lange link: `https://calendar.google.com/calendar/appointments/schedules/...`
4. Plak die in `assets/js/site.js` bij `boekingslink`.

## Foto's vervangen

Overschrijf de bestanden `*-voor.webp` en `*-na.webp` in `assets/img` (verhouding 3:2, bv. 1350x900). Neem voor en na vanuit hetzelfde standpunt. Pas daarna in `index.html` de teksten over voorbeeldfoto's aan.

## Bij de lancering met eigen domein

- Domein instellen via **Settings > Pages > Custom domain**.
- De regel `noindex` uit `index.html` halen.
- `og:image` in `index.html` aanpassen naar het nieuwe domein.
- Btw-nummer in de footer zetten zodra dat actief is.

## Bronnen

- Voorbeeldfoto's: Pexels, nummers 5317154, 3935327, 27348308, 3958953, 12786908 en 8082324 ([licentie](https://www.pexels.com/license/)).
- Kaart: [Leaflet](https://leafletjs.com) 1.9.4 en [OpenStreetMap](https://www.openstreetmap.org/copyright).
- Gemeentegrenzen: `assets/gemeenten.json`, vereenvoudigd uit OpenStreetMap (ODbL).
- Lettertype: Alegreya Sans (SIL Open Font License).
- Logo: `logo.webp` en `logo-licht.webp` (voor donkere achtergrond) komen uit het officiële ronde logo, zonder de cirkel.
