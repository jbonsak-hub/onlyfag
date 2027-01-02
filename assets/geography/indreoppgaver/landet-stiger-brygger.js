// To brygger i det samme havet, 1960–2022. Målt mot brygga sank havet 14 cm i Oslo og steg 8 cm i Måløy (Kartverket). Hevingen av land og hav er regnet ut av det.
import { bl, el, rolig, skriv } from './figur.js?v=1';
import { bilde, kartpunkt, lapp, pil, ramme } from './landet-stiger-felles.js?v=1';
import { Vannfigur } from './landet-stiger-klippe.js?v=1';
import { lineaer, rgb } from './landet-stiger-vann.js?v=1';

const STED = [{ navn: 'Måløy', kart: [5.11, 61.94], vegg: 'pael', hav: 8, land: 9, fjell: 17, himmel: ['#e6e3da', '#b4cbd9', '#7ba2bf'] }, { navn: 'Oslo', kart: [10.74, 59.9], vegg: 'kai', hav: -14, land: 31, fjell: 6, himmel: ['#f0dfc9', '#bccfdb', '#86a9c4'] }];
const BUNN = -34, HOYT = 84, OPP = '#ffab2e', HAV = '#8fd6ee';
/** Målestaven med ett tall for hver tiende centimeter. Null er havet i 1960. */
function stav() {
  const k = el('canvas'), s = 9; k.width = 13 * s; k.height = 76 * s; const c = k.getContext('2d'); c.fillStyle = '#eef0ec'; c.beginPath(); c.roundRect(0, 0, 13 * s, 76 * s, 1.2 * s); c.fill(); c.strokeStyle = '#8b9297'; c.lineWidth = s * .5; c.stroke(); c.fillStyle = '#16222b'; c.font = `700 ${4.3 * s}px Inter, system-ui, sans-serif`; c.textAlign = 'right'; c.textBaseline = 'middle';
  for (let v = -38; v <= 38; v++) { const y = (38 - v) * s, t = v % 10 === 0; if (Math.abs(v) < 37) c.fillRect(.8 * s, y - .16 * s, (t ? 4 : v % 5 === 0 ? 3 : 1.9) * s, .32 * s); if (t && v) c.fillText(v > 0 ? '+' + v : '−' + -v, 12.2 * s, y); } c.fillStyle = '#d4312b'; c.fillRect(0, 38 * s - .55 * s, 13 * s, 1.1 * s); c.fillText('0', 12.2 * s, 38 * s - 3 * s); return k;
}
export const aarsglider = { navn: 'År', min: 0, maks: 62, steg: .5, start: 0, spill: true, sekunder: 6, les: v => String(1960 + Math.round(v)), ved: (f, v) => f.settAar?.(v) };

export class Bryggefigur extends Vannfigur {
  constructor(spec) {
    super({ alt: 'To brygger med målestav i havet: en trepæl i Måløy og en steinkai i Oslo.', kilde: 'Bryggene er tegnet. Kilder', glider: aarsglider, utenZoom: true, ...spec, v: { aar: 0, sann: 0, fa: 0 } });
    this.kartlag = [{ navn: 'norden', midt: [17, 64], km: [3400, 2100] }]; this.stav = stav(); this.klar = Promise.all([...this.kartlag, ...STED].map(async l => { const b = await bilde(l.vegg ?? l.navn); if (l.vegg) (this.vegger ??= {})[l.vegg] = b; else l.img = b; this.be(); })); this.klar.catch(() => this.feil());
  }
  settAar(v) { if (!this.v) return; this.v.aar = v / 62; this.be(); }
  visUte() { Object.assign(this.v, { inne: 0, ramme: 1, sann: 0, fa: 0 }); }
  async reis() { this.til({ ramme: 0 }, 700); await this.til({ inne: 1 }, 1500); return true; }
  deloppgave(del, state) { const ny = this.del !== del; this.del = del; this.state = state; if (this.langtUte) return; Object.assign(this.v, { inne: 1, ramme: 0 }); this.til({ sann: 0, fa: 0 }, ny ? 0 : 500); this.nyGlider(aarsglider); }
  // Først settes de to bildene sammen til ett hav, og så ser eleven hvor mye hver brygge har flyttet seg
  async vedFasit(vis) {
    const r = ++this.runde; this.glider.stopp(); if (!vis) { this.til({ sann: 0, fa: 0 }, 700); return; }
    if (this.v.aar < .99) { const fra = this.glider.verdi; this.v.g = 0; const folg = () => { if (r !== this.runde) return; this.glider.sett(bl(fra, 62, this.v.g)); if (this.spor.has('g')) requestAnimationFrame(folg); }, f = this.til({ g: 1 }, 1800); folg(); await f; if (r !== this.runde) return; this.glider.sett(62); } await this.til({ sann: 1 }, 2200); if (r === this.runde) this.til({ fa: 1 }, 900);
  }
  tegn(c, B, H, na) {
    const { v } = this, t = rolig.matches ? 3 : na / 1000, halv = B / 2, str = this.str, Y = y => H - (y - BUNN) / HOYT * H;
    if (v.inne < 1) { const k = { sted: [11.5, 62.6], s: Math.max(H / 1150, B / 2400), rot: 0 }; this.kart(c, B, H, k); if (this.kartlag[0].img) for (const s of STED) { const [x, y] = kartpunkt(B, H, k, ...s.kart); ramme(c, x, y, 40 * k.s, 40 * k.s, v.ramme, 26); lapp(c, s.navn, x + (s.navn === 'Oslo' ? 20 : -20), y, { px: this.px(15, 13), ax: s.navn === 'Oslo' ? 0 : 1, alfa: v.ramme, B }); } }
    if (v.inne > 0 && this.vegger?.kai && this.vegger.pael) {
      c.save(); c.globalAlpha = v.inne; STED.forEach((s, i) => {
        const hav = v.aar * (s.hav + s.land * v.sann), loft = v.aar * s.land * v.sann, b = HOYT * halv / H, x = 46 - b * .5; c.save(); c.beginPath(); c.rect(i * halv, 0, halv, H); c.clip();
        this.bildelag(c, i * halv, halv, H, { vegg: this.vegger[s.vegg], skilt: this.stav, veggboks: [0, -60, 92, 122], skiltboks: [39.5, -38, 13, 76], ram: [x, BUNN, b, HOYT], himmel: s.himmel.map(rgb), fjellfarge: rgb('#5b7385'), vannfarge: lineaer('#1b4a52'), horisont: 31, avstand: 150, fjell: s.fjell, fukt: 4.5, hav, loft, tid: t + i * 7, uro: this.urolig(na, v.aar * 20) * .6 }); c.restore();
        // Her sto havet i 1960, målt på denne brygga
        const y = Y(loft), m = i * halv + halv / 2; c.save(); c.setLineDash([7 * str, 5 * str]); for (const [f, w] of [['rgba(10,20,30,.6)', 4], ['#ff6a5f', 2.2]]) { c.strokeStyle = f; c.lineWidth = w * str; c.beginPath(); c.moveTo(i * halv + 8, y); c.lineTo(m - 6.5 / HOYT * H, y); c.stroke(); } c.restore(); skriv(c, '1960', i * halv + 10, y - this.px(13, 12), { px: this.px(14, 12), f: '#ffc9c4' }); lapp(c, s.navn, i * halv + 12, 12, { px: this.px(17, 14), ax: 0, ay: 0 });
      });
      c.fillStyle = `rgba(255,255,255,${.9 - .75 * v.sann})`; c.fillRect(halv - 1.5, 0, 3, H);
      if (v.fa > 0) { c.save(); c.globalAlpha *= v.fa; const a = v.aar, fra = halv * .5 + 12 / HOYT * H, trang = B < 700; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5 * str; c.beginPath(); c.moveTo(fra - 9 * str, Y(0)); c.lineTo(halv + fra + 9 * str, Y(0)); c.stroke(); STED.forEach((s, i) => { const x = i * halv + halv * .5 + 12 / HOYT * H, y0 = Y(0), y1 = Y(s.land * a); if (s.land * a > 1) pil(c, x, y0, x, y1, { f: OPP, b: 6 * str }); lapp(c, `brygga ${Math.round(s.land * a)} cm opp`, ...(trang ? [x, y0 + 6] : [x + 10 * str, (y0 + y1) / 2]), { px: this.px(14, 12), ax: trang ? .5 : 0, ay: trang ? 0 : .5, B: i ? B : halv }); }); const y1 = Y(17 * a); if (a > .1) pil(c, halv, Y(0), halv, y1, { f: HAV, b: 6 * str }); lapp(c, `havet ${Math.round(17 * a)} cm opp`, halv, trang ? y1 - 6 : Y(0) + 6, { px: this.px(14, 12), ay: trang ? 1 : 0 }); c.restore(); }
      c.restore();
    }
  }
}
