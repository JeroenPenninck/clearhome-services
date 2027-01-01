// Maakt de website in _site uit sjabloon.html, de bestanden in inhoud/ en de map assets/.
// Een fout in de inhoud stopt de bouw. De vorige versie van de site blijft dan online.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const UIT = '_site';
const BREED = 1350;
const HOOG = 900;

const fout = (tekst) => { throw new Error(tekst); };
const json = async (bestand) => JSON.parse(await readFile(bestand, 'utf8'));
const veilig = (tekst) => String(tekst).replace(/[&<>"]/g, (t) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[t]);

const [sjabloon, teksten, fotos, werkgebied, gegevens, grenzen] = await Promise.all([
  readFile('sjabloon.html', 'utf8'),
  ...['inhoud/teksten.json', 'inhoud/fotos.json', 'inhoud/werkgebied.json', 'inhoud/gegevens.json', 'assets/gemeenten.json'].map(json),
]);

/* ---------- Controle ---------- */
const cijfers = gegevens.telefoon.replace(/[\s./]/g, '');
if (!/^0\d{8,9}$/.test(cijfers)) fout(`Telefoonnummer klopt niet: "${gegevens.telefoon}". Voorbeeld: 0491 75 40 42`);
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gegevens.email)) fout(`E-mailadres klopt niet: "${gegevens.email}"`);
for (const naam of ['facebook', 'instagram']) {
  if (!/^https:\/\//.test(gegevens[naam].link)) fout(`De link naar ${naam} moet met https:// beginnen.`);
}
gegevens.boekingslink ??= '';
if (gegevens.boekingslink && !gegevens.boekingslink.startsWith('https://calendar.google.com/calendar/appointments/')) {
  fout('De boekingslink moet beginnen met https://calendar.google.com/calendar/appointments/');
}
// Meulebeke hoort sinds 2025 bij Tielt en heeft dus geen eigen vlak op de kaart, maar mag wel in de lijst.
const bekend = new Set(['Meulebeke', ...grenzen.features.map((g) => g.properties.naam)]);
for (const naam of werkgebied.gemeenten) {
  if (!bekend.has(naam)) fout(`Gemeente "${naam}" is niet bekend op de kaart.`);
}

/* ---------- Foto's ---------- */
await rm(UIT, { recursive: true, force: true });
await mkdir(UIT);
await cp('assets', path.join(UIT, 'assets'), { recursive: true });
await mkdir(path.join(UIT, 'assets/fotos'));

// Zet een foto rechtop, snijdt bij tot 3:2 en maakt er een kleine webp van, zonder locatiegegevens.
async function foto(adres) {
  const bron = path.normalize(String(adres ?? '').replace(/^\/+/, ''));
  if (!bron.startsWith(path.join('inhoud', 'fotos') + path.sep)) fout(`Foto ontbreekt of staat niet in inhoud/fotos: "${adres ?? ''}"`);
  const origineel = await readFile(bron).catch(() => fout(`Foto niet gevonden: ${bron}`));
  const info = await sharp(origineel).metadata().catch(() => fout(`Foto kan niet gelezen worden: ${bron}. Gebruik jpg, png of webp.`));
  const klaar = info.format === 'webp' && info.width === BREED && info.height === HOOG && !info.exif && !info.xmp;
  const beeld = klaar ? origineel : await sharp(origineel).rotate().resize(BREED, HOOG, { fit: 'cover' }).webp({ quality: 78 }).toBuffer();
  // De code in de naam verandert mee met de foto, zodat bezoekers nooit een oude versie zien.
  const code = createHash('sha256').update(beeld).digest('hex').slice(0, 8);
  const naam = path.parse(bron).name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const doel = `assets/fotos/${naam}-${code}.webp`;
  await writeFile(path.join(UIT, doel), beeld);
  return doel;
}

async function schuif({ ruimte, bijschrift, voor, na }, bovenaan = false) {
  const [fotoNa, fotoVoor] = [await foto(na.foto), await foto(voor.foto)];
  const laden = bovenaan ? '' : ' loading="lazy"';
  const beeld = (soort, src, alt) => `<img class="${soort}"${laden} src="${src}" width="${BREED}" height="${HOOG}" alt="${veilig(alt)}">`;
  return `      <div class="schuif"${bovenaan ? ' data-intro' : ''}>
        ${beeld('na', fotoNa, na.beschrijving)}
        ${beeld('voor', fotoVoor, voor.beschrijving)}
        <span class="tag tag-voor">Voor</span><span class="tag tag-na">Na</span>
        <span class="greep" aria-hidden="true"></span>
        <input type="range" min="0" max="100" value="50" aria-label="Schuif tussen voor en na: ${veilig(ruimte)}">
      </div>
      <figcaption>${veilig(bijschrift ?? '')}</figcaption>`;
}

/* ---------- Pagina ---------- */
const internationaal = `32${cijfers.slice(1)}`;
const whatsapp = (bericht) => `https://wa.me/${internationaal}?text=${encodeURIComponent(bericht)}`;
const links = {
  telefoon: `+${internationaal}`,
  whatsapp: whatsapp('Dag Yannick, ik heb een vraag over het leegmaken van '),
  whatsappAfspraak: whatsapp('Dag Yannick, ik wil graag een gratis plaatsbezoek afspreken. Deze dagen passen mij: '),
};

const bedrijf = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'ClearHome Services',
  description: 'Ontruimen, sorteren, afvoeren en schoonmaken van woningen en andere ruimtes.',
  telephone: links.telefoon,
  email: gegevens.email,
  address: { '@type': 'PostalAddress', streetAddress: gegevens.straat, postalCode: gegevens.postcode, addressLocality: gegevens.gemeente, addressCountry: 'BE' },
  areaServed: { '@type': 'GeoCircle', geoMidpoint: { '@type': 'GeoCoordinates', latitude: 50.9643, longitude: 3.4192 }, geoRadius: 30000 },
  sameAs: [gegevens.facebook.link, gegevens.instagram.link],
};

const galerij = [];
for (const paar of fotos.galerij.paren) galerij.push(`      <figure>\n${await schuif(paar)}\n      </figure>`);

const blokken = {
  bedrijf: JSON.stringify(bedrijf, null, 2).replaceAll('<', '\\u003c'),
  intro: teksten.intro.alineas.map((a) => `      <p>${veilig(a)}</p>`).join('\n'),
  fotoBovenaan: await schuif(fotos.bovenaan, true),
  stappen: teksten.diensten.stappen.map((s) => `        <li>
          <svg aria-hidden="true"><use href="#i-${veilig(s.icoon)}"/></svg>
          <h3>${veilig(s.titel)}</h3>
          <p>${veilig(s.tekst)}</p>
        </li>`).join('\n'),
  fotos: galerij.join('\n'),
  gemeenten: [...new Set(werkgebied.gemeenten)].sort((a, b) => a.localeCompare(b, 'nl')).map((g) => `<li>${veilig(g)}</li>`).join(''),
  email: veilig(gegevens.email).replace('@', '<wbr>@'),
  btw: gegevens.btwnummer ? `<br>\n      Btw-nummer ${veilig(gegevens.btwnummer)}` : '',
};

// {{pad}} wordt veilige tekst, {{{pad}}} wordt HTML die hierboven gemaakt is.
const bronnen = { teksten, fotos, gegevens, links, blokken };
const zoek = (pad) => pad.split('.').reduce((o, k) => o?.[k], bronnen) ?? fout(`Inhoud ontbreekt: ${pad}`);
const pagina = sjabloon.replace(/\{\{\{([\w.]+)\}\}\}|\{\{([\w.]+)\}\}/g, (_, html, tekst) => (html ? zoek(html) : veilig(zoek(tekst))));

await writeFile(path.join(UIT, 'index.html'), pagina);
console.log(`Klaar: ${UIT}/index.html, met ${galerij.length + 1} fotoparen.`);
