/* ---------- Instellingen: pas enkel dit blok aan ---------- */
const INSTELLINGEN = {
  // Link naar de Google Agenda-boekingspagina. Leeg = WhatsApp- en mailknoppen.
  // Gebruik de lange link: https://calendar.google.com/calendar/appointments/schedules/...
  boekingslink: '',

  // WhatsApp-nummer: landcode zonder + of 00, zonder spaties.
  whatsapp: '32491754042',

  // Centrum van Dentergem, en de straal in kilometer.
  middelpunt: [50.9643, 3.4192],
  straalKm: 30,
};
/* ---------------------------------------------------------- */

// WhatsApp-knoppen met een ingevuld bericht
const berichten = {
  '': 'Dag Yannick, ik heb een vraag over het leegmaken van ',
  afspraak: 'Dag Yannick, ik wil graag een gratis plaatsbezoek afspreken. Deze dagen passen mij: ',
};
document.querySelectorAll('[data-whatsapp]').forEach((a) => {
  a.href = `https://wa.me/${INSTELLINGEN.whatsapp}?text=${encodeURIComponent(berichten[a.dataset.whatsapp])}`;
});

// Voor/na-schuiven
document.querySelectorAll('.schuif').forEach((schuif) => {
  const invoer = schuif.querySelector('input');
  const zet = () => schuif.style.setProperty('--pos', `${invoer.value}%`);
  invoer.addEventListener('input', () => {
    schuif.classList.remove('intro');
    zet();
  });
  if ('intro' in schuif.dataset && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    schuif.classList.add('intro');
  }
});

// Kaart met het werkgebied
if (window.L) {
  const { middelpunt, straalKm } = INSTELLINGEN;
  const kaart = L.map('kaart', { scrollWheelZoom: false, zoomSnap: 0.25, dragging: !L.Browser.mobile });
  kaart.attributionControl.setPosition('bottomleft');
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 17,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(kaart);

  const passend = () => kaart.fitBounds(L.latLng(middelpunt).toBounds(straalKm * 2000), { padding: [12, 12] });
  passend();
  L.circle(middelpunt, { radius: straalKm * 1000, color: '#37800f', weight: 3, fill: false }).addTo(kaart);
  window.addEventListener('resize', passend);

  // Alles buiten de cirkel lichter maken
  const [lat, lon] = middelpunt;
  const rand = Array.from({ length: 180 }, (_, i) => {
    const hoek = (i * 2 * Math.PI) / 180;
    const graden = straalKm / 111.195;
    return [lat + graden * Math.sin(hoek), lon + (graden * Math.cos(hoek)) / Math.cos((lat * Math.PI) / 180)];
  });
  L.polygon([[[40, -20], [40, 30], [60, 30], [60, -20]], rand], {
    stroke: false, fillColor: '#fff', fillOpacity: 0.62, interactive: false,
  }).addTo(kaart);

  L.circleMarker(middelpunt, { radius: 7, color: '#fff', weight: 2, fillColor: '#071f38', fillOpacity: 1, interactive: false })
    .bindTooltip('Dentergem', { permanent: true, direction: 'right', offset: [6, 0] })
    .addTo(kaart);

  // Gemeentegrenzen; de naam verschijnt bij aanwijzen of aantikken
  const gewoon = { color: '#071f38', weight: innerWidth < 740 ? 0.7 : 1.25, opacity: 0.65, fillColor: '#37800f', fillOpacity: 0 };
  kaart.createPane('grenzen').style.zIndex = 390; // onder de cirkel en het witte masker
  fetch('assets/gemeenten.json')
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Gemeentegrenzen: HTTP ${r.status}`))))
    .then((data) => {
      L.geoJSON(data, {
        pane: 'grenzen',
        style: gewoon,
        onEachFeature: (gemeente, laag) => {
          laag.bindTooltip(gemeente.properties.naam, { sticky: true });
          laag.on({
            mouseover: () => laag.setStyle({ fillOpacity: 0.25 }),
            mouseout: () => laag.setStyle(gewoon),
          });
        },
      }).addTo(kaart);
    })
    .catch(console.error);
}

// Google Agenda: pas laden na een klik, zodat er vooraf geen gegevens naar Google gaan
if (INSTELLINGEN.boekingslink) {
  const blok = document.getElementById('boeking');
  const url = new URL(INSTELLINGEN.boekingslink);
  const knop = Object.assign(document.createElement('button'), {
    className: 'knop knop-groen', type: 'button', textContent: 'Toon vrije momenten',
  });
  const link = Object.assign(document.createElement('a'), {
    className: 'knop knop-lijn', href: url.href, target: '_blank', rel: 'noopener', textContent: 'Open de agenda in een nieuw tabblad',
  });
  const uitleg = Object.assign(document.createElement('p'), {
    textContent: 'Kies zelf een vrij moment in onze agenda. De agenda wordt geladen bij Google.',
  });
  const rij = Object.assign(document.createElement('div'), { className: 'knoppen' });
  rij.append(knop, link);
  blok.replaceChildren(uitleg, rij);
  knop.addEventListener('click', () => {
    url.searchParams.set('gv', 'true');
    const kader = Object.assign(document.createElement('iframe'), { src: url.href, title: 'Kies een moment voor uw plaatsbezoek' });
    knop.remove();
    blok.append(kader);
  });
}
