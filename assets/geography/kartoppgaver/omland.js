// Omlandet: når eleven zoomer ut forbi kanten av et kart, legges større kart rundt det.
import { omland, utsnitt } from './utsnitt.js?v=k9';

// Navn, lengde- og breddegrad. Lista står etter prioritet, så de første vinner når det blir trangt.
const steder = [
  // Verdensdeler og hav: når kartet viser mer enn 9000 km
  [9000, 5e4, ['Europa', 18, 50], ['Afrika', 20, 6], ['Asia', 95, 45], ['Nord-Amerika', -101, 45], ['Sør-Amerika', -59, -13], ['Australia', 134, -25], ['Atlanterhavet', -36, 24], ['Stillehavet', -152, 2], ['Det indiske hav', 78, -22]],
  [800, 9000, ['Norge', 8.6, 61], ['Sveits', 8.1, 46.9], ['Italia', 12.6, 43], ['USA', -98, 39.5], ['Japan', 138, 36.2], ['Indonesia', 113.5, -1], ['Kina', 103, 34.5], ['India', 78.5, 22.5], ['Brasil', -53, -10],
    ['Peru', -75.4, -9.5], ['Chile', -70.8, -30], ['Bolivia', -64.6, -16.8], ['Argentina', -65.5, -35], ['Colombia', -73, 3.9], ['Island', -18.6, 64.9], ['Namibia', 17, -22], ['New Zealand', 172, -43], ['Australia', 134, -25],
    ['Sverige', 15.5, 62.5], ['Danmark', 9.2, 56], ['Finland', 26, 63], ['Storbritannia', -1.8, 53], ['Tyskland', 10.3, 51], ['Frankrike', 2.5, 47], ['Spania', -3.8, 40.2], ['Østerrike', 14.4, 47.5], ['Polen', 19.3, 52.1], ['Tyrkia', 34, 39.1],
    ['Mexico', -102.5, 24], ['Canada', -100, 53], ['Filippinene', 122.5, 12], ['Papua Ny-Guinea', 143.5, -6.3], ['Vietnam', 107.8, 14], ['Mongolia', 104, 46.6], ['Sør-Korea', 128, 36.2], ['Fiji', 178, -17.8], ['Tonga', -175, -21.2],
    ['Egypt', 30, 26.5], ['Sudan', 30, 15.5], ['Etiopia', 39.5, 8.6], ['Kenya', 38, .4], ['Tanzania', 34.8, -6.4], ['DR Kongo', 23.5, -2.5], ['Sør-Afrika', 23.5, -30.5], ['Angola', 17.6, -12.3], ['Nigeria', 8, 9.6], ['Algerie', 2.5, 28], ['Botswana', 23.8, -22.2],
    ['Saudi-Arabia', 45, 24], ['Iran', 54, 32.5], ['Jemen', 47.5, 15.7], ['Madagaskar', 46.6, -19.5], ['Kasakhstan', 67, 48], ['Russland', 100, 62], ['Thailand', 101.3, 15.8], ['Myanmar', 96, 21.5], ['Malaysia', 102, 4]],
  [45, 1700, ['Oslo', 10.75, 59.91], ['Bergen', 5.33, 60.39], ['Trondheim', 10.4, 63.43], ['Ålesund', 6.15, 62.47], ['Lillehammer', 10.47, 61.12], ['Hamar', 11.07, 60.8], ['Hønefoss', 10.26, 60.17], ['Drammen', 10.2, 59.74], ['Fredrikstad', 10.95, 59.21], ['Stavanger', 5.73, 58.97], ['Kristiansand', 8, 58.15], ['Göteborg', 11.97, 57.7],
    ['Bern', 7.45, 46.95], ['Zürich', 8.54, 47.37], ['Genève', 6.14, 46.2], ['Milano', 9.19, 45.46], ['Torino', 7.68, 45.07], ['Verona', 10.99, 45.44], ['Venezia', 12.33, 45.44], ['München', 11.58, 48.14], ['Lyon', 4.84, 45.76],
    ['Reykjavík', -21.9, 64.14], ['Akureyri', -18.1, 65.68], ['Las Vegas', -115.14, 36.17], ['Los Angeles', -118.24, 34.05], ['Phoenix', -112.07, 33.45], ['Memphis', -90.05, 35.15], ['New Orleans', -90.07, 29.95], ['Jackson', -90.18, 32.3], ['Little Rock', -92.29, 34.75],
    ['Tokyo', 139.7, 35.68], ['Osaka', 135.5, 34.69], ['Sendai', 140.87, 38.27], ['Denpasar (Bali)', 115.2, -8.65], ['Makassar', 119.42, -5.14], ['Surabaya', 112.75, -7.26], ['Guilin', 110.29, 25.27], ['Guangzhou', 113.26, 23.13], ['Hanoi', 105.85, 21.03], ['Windhoek', 17.08, -22.56], ['Walvis Bay', 14.5, -22.96], ['Eirunepé', -69.87, -6.66], ['Tefé', -64.71, -3.35],
    ['Molde', 7.16, 62.74], ['Tromsø', 18.96, 69.65], ['Narvik', 17.43, 68.44], ['Bodø', 14.4, 67.28], ['Stockholm', 18.07, 59.33], ['København', 12.57, 55.68], ['Helsinki', 24.94, 60.17], ['Sion', 7.36, 46.23], ['Bangkok', 100.5, 13.75], ['Phuket', 98.39, 7.89],
    ['San Francisco', -122.42, 37.77], ['Seattle', -122.33, 47.6], ['Portland', -122.68, 45.52], ['Boise', -116.2, 43.62], ['Buenos Aires', -58.38, -34.6], ['Bahía Blanca', -62.27, -38.72], ['Neuquén', -68.06, -38.95], ['Tiksi', 128.87, 71.64], ['Jakutsk', 129.7, 62.03]],
];
const hav = /havet$|hav$/;

// Zoomnivået der et kart akkurat fyller ruta.
const minst = m => Math.max(1 / (m.o - m.v), 1 / (m.u - m.n));

// Kartene som inneholder hele utsnittet, fra det minste til det største. Kantene er oppgitt i andeler av utsnittet.
function rundt(id) {
  const [x0, x1, y0, y1] = utsnitt[id], b = x1 - x0, h = y1 - y0, ut = [];
  for (const navn of omland) {
    if (navn === id || navn === 'k-verden' && !id.startsWith('k-')) continue; // verdenskartet med hele Arktis brukes rundt værkartene
    const [a, c, d, e] = utsnitt[navn];
    for (const s of [0, 1, -1]) {
      const v = (a - s - x0) / b, o = (c - s - x0) / b, n = (d - y0) / h, u = (e - y0) / h;
      if (v <= .02 && o >= .98 && n <= .02 && u >= .98 && o - v > 1.4) { ut.push({ navn, v, o, n, u }); break; }
    }
  }
  ut.sort((p, q) => p.o - p.v - (q.o - q.v));
  // Det ytterste kartet må ha stedet et stykke inn fra kanten, ellers er det lite å se på den ene siden.
  const inne = (fra, til, k) => { const x = Math.max(1 - k * til, Math.min(-k * fra, .5 - k / 2)) + k / 2; return x > .12 && x < .88; };
  while (ut.length && !(inne(ut.at(-1).v, ut.at(-1).o, minst(ut.at(-1))) && inne(ut.at(-1).n, ut.at(-1).u, minst(ut.at(-1))))) ut.pop();
  return ut;
}

export class Omland {
  constructor(rute, url, el) {
    this.rute = rute; this.url = url; this.el = el;
    this.kart = utsnitt[rute.id] ? rundt(rute.id) : [];
    this.ytterst = this.kart.reduce((best, m) => !best || minst(m) < minst(best) ? m : best, null);
    this.minK = this.ytterst ? minst(this.ytterst) : 1;
  }
  // Holder utsnittet synlig og kanten av det ytterste kartet utenfor ruta.
  klem(k, x, y, b, h) {
    const m = this.ytterst, i = (v, lav, hoy) => Math.max(lav, Math.min(hoy, v));
    return [i(x, Math.max(0, b - b * k * m.o), Math.min(b * (1 - k), -b * k * m.v)), i(y, Math.max(0, h - h * k * m.u), Math.min(h * (1 - k), -h * k * m.n))];
  }
  bygg() {
    const { el } = this;
    this.flate = el('div', { class: 'kart-omland', 'aria-hidden': 'true' });
    this.ramme = el('span', { class: 'kart-ramme', 'aria-hidden': 'true' });
    this.navnelag = el('div', { class: 'kart-omland', 'aria-hidden': 'true' });
    this.rute.innhold.before(this.flate); this.rute.innhold.after(this.navnelag, this.ramme);
    const [x0, x1, y0, y1] = utsnitt[this.rute.id], midt = (x0 + x1) / 2;
    this.navn = steder.flatMap(([fra, til, ...liste]) => liste.map(([tekst, lo, la]) => {
      let x = lo / 360 + .5; if (x - midt > .5) x -= 1; if (midt - x > .5) x += 1;
      const y = .5 - Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) / 2 / Math.PI;
      const node = el('span', { class: 'kart-sted' + (hav.test(tekst) ? ' hav' : ''), hidden: true }, tekst); this.navnelag.append(node);
      return { fra, til, node, u: (x - x0) / (x1 - x0), v: (y - y0) / (y1 - y0), b: tekst.length * 3.7 + 6 };
    }));
  }
  lagBilde(m) {
    const b = this.rute.rot.clientWidth, h = this.rute.rot.clientHeight;
    m.bilde = this.el('img', { src: this.url(m.navn + '.webp'), alt: '', draggable: 'false', decoding: 'async', class: m === this.ytterst ? '' : 'myk', style: `aspect-ratio:${(m.o - m.v) * b / ((m.u - m.n) * h)}` });
    this.flate.prepend(m.bilde);
    // Større kart skal ligge underst.
    for (const n of this.kart) if (n.bilde) this.flate.prepend(n.bilde);
  }
  // Henter alle kartene mellom stedet og utsnittet som vises nå, før zoomingen inn.
  last() {
    if (!this.flate) return;
    for (const m of this.kart) if (!m.bilde) this.lagBilde(m);
    this.flytt();
    return Promise.all([this.rute.bilde, ...this.kart.map(m => m.bilde)].map(b => b.decode().catch(() => {})));
  }
  flytt() {
    const { rute } = this, ute = rute.k < 1;
    if (!this.kart.length || !ute && !this.flate) return;
    if (!this.flate) this.bygg();
    this.flate.hidden = this.navnelag.hidden = this.ramme.hidden = !ute;
    rute.rot.classList.toggle('langt-ute', rute.k < .6);
    if (!ute) return;
    const { k, x, y } = rute, b = rute.rot.clientWidth, h = rute.rot.clientHeight;
    let dekket = false;
    for (const m of this.kart) {
      if (!dekket && !m.bilde) this.lagBilde(m);
      if (!m.bilde) continue;
      m.bilde.hidden = dekket;
      const X = x + m.v * b * k, Y = y + m.n * h * k, B = (m.o - m.v) * b * k, H = (m.u - m.n) * h * k, kant = m === this.ytterst ? 0 : .07;
      // Kartet tones ut når det bare dekker en liten del av ruta, så det ikke blir liggende som en lapp.
      m.bilde.style.opacity = m === this.ytterst ? 1 : Math.max(0, Math.min(1, B / b * 4 - 1.2));
      m.bilde.style.transform = `translate(${X}px,${Y}px) scale(${B / b})`;
      dekket ||= X + B * kant <= 0 && Y + H * kant <= 0 && X + B * (1 - kant) >= b && Y + H * (1 - kant) >= h;
    }
    const rb = Math.max(12, b * k), rh = Math.max(12, h * k), mx = x + b * k / 2, my = y + h * k / 2;
    Object.assign(this.ramme.style, { width: rb + 'px', height: rh + 'px', transform: `translate(${mx - rb / 2}px,${my - rh / 2}px)` });
    const km = rute.data ? rute.bredde() / k : 0, brukt = [[mx, my, rb / 2 + 4, rh / 2 + 4], [b - 24, 60, 26, 60]];
    for (const s of this.navn) {
      const X = x + s.u * b * k, Y = y + s.v * h * k;
      const vis = k < .6 && km >= s.fra && km < s.til && X > s.b + 4 && X < b - s.b - 4 && Y > 12 && Y < h - 30
        && brukt.every(([a, c, p, q]) => Math.abs(X - a) > p + s.b || Math.abs(Y - c) > q + 10);
      s.node.hidden = !vis;
      if (vis) { brukt.push([X, Y, s.b, 10]); s.node.style.transform = `translate(${X}px,${Y}px) translate(-50%,-50%)`; }
    }
  }
}
