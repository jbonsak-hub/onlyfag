// Jordkloden før i tida som oppgavefigur. Reisene står i fortid/scener.js, og tegningen gjøres i fortid/fortid.js.
import { el, sv } from '../kartoppgaver/kart.js?v=k7';
import { Klimafigur } from './klima.js?v=v3';
import { Fortid, kamera, tegnBreddegrad, tegnNavn, tegnStrom } from '../fortid/fortid.js?v=1';
import { alder, alderstekst, plass, SCENER } from '../fortid/scener.js?v=1';
let delt = null; // én WebGL-flate deles av figurene, siden bare én vises om gangen
const FORHOLD = 1.62, rolig = matchMedia('(prefers-reduced-motion:reduce)');

/* spec: { reise, start: mill. år, p: [bredde, lengde], km, strommer, navn: false, linjer, fast: uten tidslinje } */
export class Fortidsfigur extends Klimafigur {
  constructor(spec) {
    const s = SCENER[spec.reise];
    super({ forhold: FORHOLD, ...spec, fast: true, tegn: () => sv('svg', { viewBox: `0 0 1000 ${1000 / FORHOLD}` }), tid: spec.fast ? undefined : { maks: s.tid.length - 1, steg: .02, sekunder: s.sekunder, start: 0, les: i => alderstekst(alder(s, i)), ved: (f, i) => { f.mil = alder(s, i); f.be?.(); } } });
    this.s = s; this.vis = { strommer: spec.strommer, navn: spec.navn !== false }; this.surface.classList.add('fortid'); this.flatenavn = 'jordkloden'; if (spec.fast) this.mil = spec.start ?? 0; else this.glider.sett(plass(s, spec.start ?? s.fra));
    if (!delt || delt.ferdig && !delt.gl) delt = new Fortid(); this.lerret = el('canvas'); this.ruter[0].bilde.replaceChildren(delt.lerret, this.lerret); this.ruter[0].rot.setAttribute('aria-hidden', 'true');
    this.maal = new ResizeObserver(() => this.be()); this.maal.observe(this.ruter[0].rot); delt.klar.then(ok => ok ? this.be() : this.feil()).catch(() => this.feil());
  }
  be() { if (!this.lerret || this.venterBilde) return; this.venterBilde = requestAnimationFrame(t => { this.venterBilde = 0; this.tegnKlode(t); }); }
  tegnKlode(na) {
    if (!this.lerret.isConnected || !delt.ferdig || delt.lerret.parentNode !== this.lerret.parentNode) return; const r = this.ruter[0].rot, W = r.clientWidth, H = r.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (!W) return;
    const { p = this.s.p, km = 13300, linjer = this.s.linjer } = this.spec, k = kamera({ W, H, dpr, lat: p[0], lon: p[1], km }), c = this.lerret.getContext('2d'); if (this.lerret.width !== Math.round(W * dpr) || this.lerret.height !== Math.round(H * dpr)) { this.lerret.width = Math.round(W * dpr); this.lerret.height = Math.round(H * dpr); }
    delt.tegn(k, this.mil, { belte: this.s.belte }); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); for (const [b, n] of linjer || []) tegnBreddegrad(c, k, b, n); if (this.vis.strommer) tegnStrom(c, k, this.mil, (this.s.strommer || []).map(s => ({ ...s, l: s.l, bredde: s.bredde * Math.min(1, W / 620) })), na, rolig.matches); if (this.vis.navn) tegnNavn(c, k, this.mil, this.s.navn, W < 520 ? 12 : 15);
    if (this.vis.strommer && !rolig.matches) this.be();
  }
  // Fasitlaget { vis: 'strommer' } eller { vis: 'navn' } legger pilene eller navnene på kloden.
  async tegnLag(lag, hvor) { if (!lag.vis) return super.tegnLag(lag, hvor); const før = this.vis[lag.vis]; this.vis[lag.vis] = true; this.fasitnoder?.push({ remove: () => { this.vis[lag.vis] = før; this.be(); } }); this.be(); }
  // Introduksjonen viser jorda i dag. Så spoles tida tilbake til der oppgaven begynner.
  introduser(ferdig) {
    const start = this.begynn ??= this.mil; if (!this.glider || !start || !this.spec.intro || this.introdusert) return super.introduser(ferdig); this.glider.sett(plass(this.s, 0)); this.glider.node.style.visibility = 'hidden';
    return super.introduser(() => {
      this.introdusert = true; ferdig(); this.glider.node.style.visibility = ''; const t0 = performance.now(), ms = rolig.matches ? 0 : 1500, stopp = () => { this.spoler = false; }; this.spoler = true; this.glider.node.addEventListener('pointerdown', stopp, { once: true }); this.glider.node.addEventListener('keydown', stopp, { once: true });
      const steg = na => { if (!this.spoler || !this.lerret.isConnected && na - t0 > 400) return; const u = ms ? Math.min(1, Math.max(0, (na - t0) / ms)) : 1; this.glider.sett(plass(this.s, start * u * u * (3 - 2 * u))); if (u < 1) requestAnimationFrame(steg); else stopp(); }; ms ? requestAnimationFrame(steg) : steg(t0);
    });
  }
  settVerdi(v) { this.spoler = false; super.settVerdi(v); }
  dispose() { this.spoler = false; super.dispose(); this.maal.disconnect(); cancelAnimationFrame(this.venterBilde); }
}
export const fortid = (reise, alt, spec) => ({ klasse: Fortidsfigur, reise, alt, forhold: FORHOLD, ...spec });
export const naar = (reise, ma) => plass(SCENER[reise], ma);
