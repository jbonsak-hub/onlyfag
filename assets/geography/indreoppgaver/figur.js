// Felles for figurene med egne animasjoner i oppgavene til indre og ytre krefter.
// Et lerret over hele flaten, verdier som glir mykt, og nytt bilde bare når noe endrer seg. Svarbrikker, klikk og fasit virker som i kartene.
import { el, klem, sv } from '../kartoppgaver/kart.js?v=k9';
import { Klimafigur } from '../klimaoppgaver/klima.js?v=v5';

export { el, klem, sv };
export const rolig = matchMedia('(prefers-reduced-motion:reduce)');
export const myk = u => u * u * (3 - 2 * u), jevn = u => u, ut = u => 1 - (1 - u) ** 3;
export const bl = (a, b, u) => a + (b - a) * u;
const HALO = 'rgba(8,20,30,.78)';

// Tekst i lerretet. valg: { f: farge, px, vekt, just: 'left' | 'center' | 'right', halo }
export function skriv(c, tekst, x, y, { f = '#fff', px = 14, vekt = 650, just = 'left', halo = HALO } = {}) {
  c.font = `${vekt} ${px}px Inter, system-ui, sans-serif`; c.textAlign = just; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (halo) { c.lineWidth = px * .28; c.strokeStyle = halo; c.strokeText(tekst, x, y); }
  c.fillStyle = f; c.fillText(tekst, x, y); return c.measureText(tekst).width;
}

/* spec: { alt, forhold eller fyll: true, v: { navn: startverdi }, intro, knapper, glider, kilde, kildelenke … }
   Klassen som arver, lager tegn(c, B, H, na) i CSS-piksler og leser this.v. Ingen rydding trengs, lerretet er tomt hver gang.
   - this.til({ vipp: 1 }, ms) glir til nye verdier og gir et løfte. Redusert bevegelse hopper rett til slutten.
   - this.be() ber om ett nytt bilde. this.lever = true gir bilder hele tida, og slås av når figuren er ute av syne.
   - deloppgave(del, state) kalles når eleven åpner en deloppgave. vedFasit(vis, lag) når fasiten åpnes og lukkes. */
export class Lerretsfigur extends Klimafigur {
  constructor(spec) {
    const forhold = spec.forhold ?? 1.6;
    super({ maksZoom: 1, fast: true, ...spec, forhold, tegn: () => sv('svg', { viewBox: `0 0 1000 ${1000 / forhold}` }) });
    this.v = { ...spec.v }; this.spor = new Map(); this.flatenavn = spec.flatenavn ?? 'figuren'; this.surface.classList.add('lerretsfigur'); this.surface.classList.toggle('fyller', Boolean(spec.fyll)); this.surface.figur = this; this.bevegelige = [];
    this.lerret = el('canvas', { 'aria-hidden': 'true' }); this.c = this.lerret.getContext('2d'); this.ruter[0].bilde.replaceChildren(this.lerret);
    this.maal = new ResizeObserver(() => this.nyStorrelse()); this.maal.observe(this.ruter[0].rot);
    this.syn = new IntersectionObserver(l => { this.synlig = l.at(-1).isIntersecting; if (this.synlig) this.be(); }); this.syn.observe(this.ruter[0].rot); this.synlig = true;
    if (spec.knapper) this.knapperad(spec.knapper);
  }
  // Knapper under figuren: [{ tekst, ved: (figur, knapp) => … , av: trykket fra start }]. Returnerer knappene.
  knapperad(liste) {
    this.rad?.remove(); this.knappene = liste.map(k => { const b = el('button', { type: 'button', class: 'land-action figur-knapp', ...(k.trykket !== undefined && { 'aria-pressed': String(k.trykket) }) }, k.tekst); b.addEventListener('click', () => k.ved(this, b)); return b; });
    this.rad = el('div', { class: 'figur-rad', role: 'group', 'aria-label': 'Styr figuren' }, ...this.knappene); this.rad.hidden = !liste.length; (this.glider?.node ?? this.flate).after(this.rad); this.surface.classList.toggle('med-rad', liste.length > 0); return this.knappene;
  }
  til(maal, ms = 800, f = myk) {
    if (rolig.matches) ms = 0;
    const na = performance.now();
    return Promise.all(Object.entries(maal).map(([n, b]) => new Promise(ferdig => { this.spor.get(n)?.ferdig(false); if (!ms) { this.v[n] = b; this.spor.delete(n); ferdig(true); } else this.spor.set(n, { a: this.v[n] ?? 0, b, t0: na, ms, f, ferdig }); }))).finally(this.be());
  }
  stans() { for (const s of this.spor.values()) s.ferdig(false); this.spor.clear(); }
  be() { if (!this.venterBilde) this.venterBilde = requestAnimationFrame(na => { this.venterBilde = 0; this.nyttBilde(na); }); }
  nyttBilde(na) {
    const r = this.ruter?.[0].rot, B = r?.clientWidth, H = r?.clientHeight; if (!B || !this.lerret?.isConnected) return;
    for (const [n, s] of this.spor) { const u = klem((na - s.t0) / s.ms, 0, 1); this.v[n] = s.a + (s.b - s.a) * s.f(u); if (u === 1) { this.v[n] = s.b; this.spor.delete(n); s.ferdig(true); } }
    const dpr = Math.min(2, devicePixelRatio || 1), b = Math.round(B * dpr), h = Math.round(H * dpr), c = this.c;
    if (this.lerret.width !== b || this.lerret.height !== h) { this.lerret.width = b; this.lerret.height = h; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, B, H); this.tegn(c, B, H, na);
    if (this.synlig && (this.spor.size || this.lever && !rolig.matches)) this.be();
  }
  tegn() {}
  // En figur med `fyll: true` tar hele plassen, så forholdet mellom bredde og høyde varierer. Da må tegningen og plassene regnes ut av B og H.
  nyStorrelse() {
    const r = this.ruter[0], B = r.rot.clientWidth, H = r.rot.clientHeight; if (!B) return;
    r.forhold = B / H; r.svg.setAttribute('viewBox', `0 0 1000 ${1000 / r.forhold}`); this.flyttBrikker(); this.be();
  }
  // Plasser som er funksjoner av figuren, følger med når den endrer seg: { pos: figur => figur.prosent(x, y) }.
  flyttBrikker() { for (const [node, pos] of this.bevegelige) { const [u, v] = pos(this); node.style.left = u + '%'; node.style.top = v + '%'; } }
  // Posisjonen til noe i figuren i prosent, slik svarbrikkene og klikkene bruker den.
  prosent(x, y) { const r = this.ruter[0].rot; return [x / r.clientWidth * 100, y / r.clientHeight * 100]; }
  rydd() { super.rydd(); this.bevegelige = []; this.stans?.(); }
  deloppgave() { this.be(); }
  fasit(vis, lag = []) { const endret = Boolean(this.viser) !== Boolean(vis); this.viser = Boolean(vis); super.fasit(vis, lag.filter(l => !l.figur)); if (endret) { this.vedFasit?.(this.viser, lag); this.be?.(); } }
  sendTheme() { this.be(); }
  dispose() { super.dispose(); this.stans(); this.maal.disconnect(); this.syn.disconnect(); cancelAnimationFrame(this.venterBilde); }
}
