# ClearHome Services

Statische website op GitHub Pages. De inhoud staat in `inhoud/` en is online te bewerken met [Pages CMS](https://app.pagescms.org). Elke wijziging op `main` bouwt de site opnieuw en zet ze na een paar minuten online.

- `inhoud/`: teksten, foto's, werkgebied en bedrijfsgegevens.
- `.pages.yml`: de formulieren in Pages CMS.
- `sjabloon.html` en `assets/`: opbouw, stijl en kaart.
- `bouw.mjs`: maakt de site in `_site`, verkleint de foto's en controleert de inhoud. Bij een fout blijft de vorige versie online; de reden staat in het tabblad **Actions**.

## Eenmalig instellen

1. Zet **Settings > Pages > Source** op **GitHub Actions**. Doe dit voor deze versie op `main` komt.
2. Meld u op [app.pagescms.org](https://app.pagescms.org) aan met GitHub en geef toegang tot enkel deze repository.
3. Nodig redacteurs uit via **Collaborators**. Ze hebben enkel een e-mailadres nodig.

## Lokaal bekijken

Met Node.js 22 of nieuwer:

```
npm ci
npm run bouw
python -m http.server 8080 -d _site
```

Open daarna http://localhost:8080.

## Boekingspagina koppelen

1. Open Google Agenda op een computer met het account van de zaak en kies **Maken > Afspraakschema**.
2. Stel de duur, de beschikbare uren en de tijd tussen afspraken in, en sla op.
3. Open de boekingspagina en kopieer de lange link: `https://calendar.google.com/calendar/appointments/schedules/...`
4. Plak die in Pages CMS bij **Bedrijfsgegevens**.

## Foto's vervangen

Kies in Pages CMS **Voor en na**. Neem voor en na liggend en vanuit hetzelfde standpunt. Pas ook de teksten over voorbeeldfoto's aan.

De originele foto's zijn zichtbaar in deze repository, met eventuele locatiegegevens. Zet locatie dus uit op de camera voor u bij klanten fotografeert. Op de site zelf worden die gegevens verwijderd.

## Bij de lancering met eigen domein

- Domein instellen via **Settings > Pages > Custom domain**.
- De regel `noindex` uit `sjabloon.html` halen.
- `og:image` in `sjabloon.html` aanpassen naar het nieuwe domein.
- Btw-nummer invullen in Pages CMS zodra dat actief is.

## Bronnen

- Voorbeeldfoto's: Pexels, nummers 5317154, 3935327, 27348308, 3958953, 12786908 en 8082324 ([licentie](https://www.pexels.com/license/)).
- Kaart: [Leaflet](https://leafletjs.com) 1.9.4 en [OpenStreetMap](https://www.openstreetmap.org/copyright).
- Gemeentegrenzen: `assets/gemeenten.json`, vereenvoudigd uit OpenStreetMap (ODbL).
- Lettertype: Alegreya Sans (SIL Open Font License).
- Logo: `logo.webp` en `logo-licht.webp` (voor donkere achtergrond) komen uit het officiële ronde logo, zonder de cirkel.
