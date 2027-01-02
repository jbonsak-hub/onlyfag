// Merkene i klippen på Gräsö: havnivået er hogd inn i 1820, 1920 og 2020. Eleven drar havet dit det sto i 2020. Høydene er fra SMHI, klippen er tegnet.
import { el, klem, myk, rolig } from './figur.js?v=1';
import { bilde, forbered, kartpunkt, Landfigur, lapp, mykt, ramme, tegnKart, underveis } from './landet-stiger-felles.js?v=1';
import { bl, flattVann, lineaer, nyttVann, rgb } from './landet-stiger-vann.js?v=1';

export const HOYDE = { 1820: 115, 1920: 56.4, 2020: 0 }; // centimeter over havet i 2020
const GRASO = [18.42, 60.36], HOYT = 240, BUNN = -50, KANT = 388, GUL = '#ffe27a';
const LYS = { himmel: ['#f4dcc2', '#bccfdb', '#7fa5c3'].map(rgb), fjellfarge: rgb('#566f80'), vannfarge: lineaer('#1d4f4c'), horisont: 138, avstand: 420, fjell: 7, fukt: 11, rist: true, veggboks: [0, -60, 400, 250], skiltboks: [255, -6, 65, 142] };
/** Årstallene som skal hogges inn. Ett merke i hver fargekanal, så de kan komme fram hver for seg. */
function maske() {
  const k = el('canvas'), s = 6; k.width = 65 * s; k.height = 142 * s; const c = k.getContext('2d'); c.globalCompositeOperation = 'lighter'; c.textAlign = 'center'; c.font = `700 ${19.5 * s}px "Times New Roman", "Liberation Serif", serif`;
  for (const [aar, f, v] of [['1820', '#f00', -.012], ['1920', '#0f0', .008], ['2020', '#00f', 0]]) { c.save(); c.translate(32 * s, (136 - HOYDE[aar]) * s); c.rotate(v); c.fillStyle = c.strokeStyle = f; c.lineWidth = .9 * s; c.lineJoin = 'round'; c.fillText(aar, 0, -2.6 * s); c.strokeText(aar, 0, -2.6 * s); c.beginPath(); c.roundRect(-25 * s, -.8 * s, 50 * s, 1.6 * s, .7 * s); c.fill(); c.restore(); } return k;
}

/* Felles for klippen og bryggene: kartet først, så glir bildet av vannet fram. */
export class Vannfigur extends Landfigur {
  constructor(spec) { super({ ...spec, v: { reise: 1, inne: 1, ramme: 0, uro: 0, ...spec.v } }); this.vann = nyttVann(); this.lever = true; }
  rydd() { super.rydd(); this.lever = true; }
  // Mykere og livligere vann når havet flytter seg fort
  urolig(na, hav) { const dt = Math.max(8, na - (this.fortid ?? na - 16)); this.fart = (this.fart ?? 0) * .94 + Math.min(1.4, Math.abs(hav - (this.forhav ?? hav)) / dt * 9) * .06; this.forhav = hav; this.fortid = na; return this.v.uro + this.fart; }
  kart(c, B, H, kam) { c.fillStyle = '#2b76a0'; c.fillRect(0, 0, B, H); tegnKart(c, B, H, this.kartlag, kam); }
  bildelag(c, x0, B, H, s, zoom = 1) { const d = this.lerret.width / this.B; if (this.vann?.tegn(Math.max(2, Math.round(B * d)), Math.max(2, Math.round(H * d)), s)) c.drawImage(this.vann.lerret, x0 - B * (zoom - 1) / 2, -H * (zoom - 1) / 2, B * zoom, H * zoom); else flattVann(c, x0, B, H, s); }
  dispose() { super.dispose(); this.vann?.frigi(); this.vann = null; }
}

export class Klippefigur extends Vannfigur {
  constructor(spec) {
    super({ alt: 'En bratt, rødlig klippe ved havet. I 1820 og 1920 ble det hogd inn et merke der havet sto.', kilde: 'Klippen er tegnet. Kilder', ...spec, v: { hav: HOYDE[1920], aar: 1920, m2: 1, m3: 0, fa: 0 } });
    this.kartlag = [{ navn: 'norden', midt: [17, 64], km: [3400, 2100] }, { navn: 'roslagen', midt: GRASO, km: [460, 284], fra: .6, til: 1.4 }, { navn: 'graso', midt: GRASO, km: [74, 46], fra: 3.4, til: 7 }]; this.skilt = maske();
    for (const n of ['pointerdown', 'click']) this.ruter[0].rot.addEventListener(n, e => { if (this.klarForDrag && !e.target.closest('button, .landstig-grep')) this.ta?.(e); });
    this.klar = Promise.all([...this.kartlag.map(async l => { l.img = await (l.fra ? mykt : bilde)(l.navn); this.be(); }), bilde('klippe').then(b => { this.klippe = b; this.be(); })]); this.klar.catch(() => this.feil()); forbered(this.klar, 'data/norden', 'pael', 'kai');
  }
  get ram() { const b = HOYT * this.B / this.H; return [Math.max(0, KANT - .72 * b), BUNN, b, HOYT]; }
  sted(x, y) { const [v, b, br, h] = this.ram; return [(x - v) / br * this.B, this.H - (y - b) / h * this.H]; }
  langt() { const { B, H } = this; return { sted: [17.2, 62.4], s: Math.max(H / 1750, B / 3250), rot: 0 }; }
  inne() { const { B, H } = this; return { sted: GRASO, s: Math.max(B / 64, H / 40), rot: 0 }; }
  visUte() { this.vist = false; this.slipp(false); Object.assign(this.v, { reise: 0, inne: 0, ramme: 1, hav: HOYDE[1820], aar: 1820, m2: 0, m3: 0, fa: 0 }); }
  async reis() { this.til({ ramme: 0 }, 900); const r = this.runde; await this.til({ reise: 1 }, 3000, u => myk(u) * .4 + u * .6); if (r !== this.runde) return false; await this.til({ inne: 1 }, 1300); return true; }
  // Havet synker fra 1820 til 1920 før eleven får dra
  async deloppgave(del, state) {
    const ny = this.del !== del; this.del = del; this.state = state; if (this.langtUte) return; const r = this.runde; Object.assign(this.v, { reise: 1, inne: 1, ramme: 0 }); if (!ny && this.vist) { this.slipp(true); this.til({ hav: state.hav ?? HOYDE[1920], aar: 1920, m2: 1, m3: 0, fa: 0 }, 500); return; } this.vist = true;
    Object.assign(this.v, { hav: HOYDE[1820], aar: 1820, m2: 0, m3: 0, fa: 0 }); this.slipp(false); await this.vent(900); if (r !== this.runde) return; await this.til({ hav: HOYDE[1920], aar: 1920 }, 3600); if (r !== this.runde) return; await this.til({ m2: 1 }, 900); if (r !== this.runde || this.viser) return; this.slipp(true); if (state.hav !== undefined) this.til({ hav: state.hav }, 700);
  }
  // Håndtaket kommer fram når eleven kan dra
  slipp(kan) { this.klarForDrag = kan; if (this.grep) this.grep.hidden = !kan; this.surface?.classList.toggle('kan-dras', kan); }
  rydd() { super.rydd(); this.slipp(false); this.grep = this.ta = null; this.drar = false; }
  settHav(v) { this.spor.get('hav')?.ferdig(false); this.spor.delete('hav'); this.v.hav = v; this.be(); }
  async vedFasit(vis) {
    const r = ++this.runde; if (!vis) { this.til({ fa: 0, m3: 0, hav: this.state?.hav ?? HOYDE[1920], aar: 1920 }, 500); this.slipp(true); return; }
    this.slipp(false); this.v.m2 = 1; await this.til({ hav: HOYDE[2020], aar: 2020 }, 1500); if (r !== this.runde) return; await this.til({ m3: 1 }, 900); if (r === this.runde) this.til({ fa: 1 }, 900);
  }
  tegn(c, B, H, na) {
    const { v } = this, t = rolig.matches ? 3 : na / 1000;
    if (v.inne < 1) { const k = underveis(this.langt(), this.inne(), v.reise); this.kart(c, B, H, k); if (v.ramme > 0 && this.kartlag[0].img) { const [x, y] = kartpunkt(B, H, k, ...GRASO); ramme(c, x, y, 34 * k.s, 26 * k.s, v.ramme, 30); this.bynavn(c, B, H, k, v.ramme); } }
    if (v.inne > 0 && this.klippe) { c.save(); c.globalAlpha = myk(v.inne); this.bildelag(c, 0, B, H, { ...LYS, vegg: this.klippe, skilt: this.skilt, ram: this.ram, hav: v.hav, tid: t, uro: this.urolig(na, v.hav), merk: [.85, .92 * v.m2, v.m3], merker: [['1820', HOYDE[1820], .9], ['1920', HOYDE[1920], v.m2], ['2020', 0, v.m3]] }, 1 + .14 * (1 - myk(v.inne))); c.restore(); }
    if (v.inne === 1) { const aar = Math.round(v.aar), dratt = this.state?.hav !== undefined && v.aar === 1920 || this.drar; lapp(c, dratt ? '2020' : String(aar), 12, 12, { px: this.px(21, 16), ax: 0, ay: 0 }); }
    if (v.fa > 0) for (const [a, b] of [[1820, 1920], [1920, 2020]]) { const [x, y0] = this.sted(249, HOYDE[a]), y1 = this.sted(249, HOYDE[b])[1], s = this.str; c.save(); c.globalAlpha = v.fa; for (const [f, w] of [['rgba(20,12,8,.6)', 5], [GUL, 2.6]]) { c.strokeStyle = c.fillStyle = f; c.lineWidth = w * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 7 * s, y0 + 2); c.lineTo(x + 7 * s, y0 + 2); c.moveTo(x, y0 + 2); c.lineTo(x, y1 - 2); c.moveTo(x - 7 * s, y1 - 2); c.lineTo(x + 7 * s, y1 - 2); c.stroke(); } lapp(c, Math.round(HOYDE[a] - HOYDE[b]) + ' cm', x - 11 * s, (y0 + y1) / 2, { px: this.px(16, 13), ax: 1, B }); c.restore(); }
  }
  bynavn(c, B, H, k, a) { if (a <= 0) return; for (const [n, lo, la] of [['Norge', 9.4, 61.4], ['Sverige', 15, 62.6], ['Finland', 26, 62.6]]) lapp(c, n, ...kartpunkt(B, H, k, lo, la), { px: this.px(14, 12), alfa: a, bunn: 'rgba(10,24,34,.55)' }); }
}

/** Svartypen: eleven drar havet opp og ned med musa, fingeren eller piltastene. */
export function havSvar({ state, kart, endret }) {
  const MIN = -42, MAKS = 125, sett = v => { kart.drar = true; state.hav = klem(v, MIN, MAKS); kart.settHav(state.hav); flytt(); endret(); };
  const grep = el('div', { class: 'landstig-grep', role: 'slider', tabindex: 0, 'aria-label': 'Havet i 2020', 'aria-orientation': 'vertical', 'aria-valuemin': MIN, 'aria-valuemax': MAKS }); grep.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M12 3 7.5 8M12 3l4.5 5M12 21l-4.5-5M12 21l4.5-5"/></svg>';
  const pos = f => { const [x, y] = f.sted(346, state.hav ?? HOYDE[1920]); return f.prosent(x, y); }, flytt = () => { const v = state.hav ?? HOYDE[1920], d = Math.round(HOYDE[1920] - v), [x, y] = pos(kart); grep.style.left = x + '%'; grep.style.top = y + '%'; grep.setAttribute('aria-valuenow', Math.round(v)); grep.setAttribute('aria-valuetext', d === 0 ? 'ved merket fra 1920' : `${Math.abs(d)} centimeter ${d > 0 ? 'under' : 'over'} merket fra 1920`); };
  kart.grep = grep; kart.drar = false; kart.ruter[0].lag.append(grep); kart.svarnoder.push(grep); kart.bevegelige.push([grep, pos]); flytt(); grep.hidden = !kart.klarForDrag;
  // Drar fra der havet står. I selve bildet må musa flyttes litt først, for et klikk flytter havet dit eleven klikket.
  let gang = 0; const rot = kart.ruter[0].rot, dra = (e, node, terskel) => {
    const y0 = e.clientY, fra = kart.v.hav, cm = HOYT / rot.clientHeight, slutt = new AbortController(), ved = { signal: slutt.signal }; gang++; if (!terskel) { node.setPointerCapture(e.pointerId); grep.classList.add('dras'); }
    node.addEventListener('pointermove', h => { if (terskel) { if (Math.abs(h.clientY - y0) < terskel) return; terskel = 0; node.setPointerCapture(e.pointerId); grep.classList.add('dras'); } dratt = true; sett(fra - (h.clientY - y0) * cm); }, ved);
    for (const n of ['pointerup', 'pointercancel']) node.addEventListener(n, () => { slutt.abort(); grep.classList.remove('dras'); }, ved);
  }; let dratt = false;
  const gli = til => { const fra = kart.v.hav, g = ++gang; kart.v.g = 0; kart.til({ g: 1 }, 450); const folg = () => { if (g !== gang || kart.grep !== grep) return; sett(bl(fra, til, kart.v.g)); if (kart.spor.has('g')) requestAnimationFrame(folg); }; folg(); };
  kart.ta = e => { if (e.type === 'click') { if (!dratt) gli(klem(BUNN + HOYT * (1 - (e.clientY - rot.getBoundingClientRect().top) / rot.clientHeight), MIN, MAKS)); } else { dratt = false; if (!e.button && e.pointerType !== 'touch') dra(e, rot, 4); } };
  grep.addEventListener('pointerdown', e => { if (e.button) return; e.stopPropagation(); e.preventDefault(); grep.focus({ preventScroll: true }); dra(e, grep, 0); });
  grep.addEventListener('keydown', e => { const s = e.shiftKey ? 10 : 2, d = { ArrowUp: s, ArrowRight: s, ArrowDown: -s, ArrowLeft: -s, PageUp: 20, PageDown: -20 }[e.key]; if (!d) return; e.preventDefault(); gang++; sett((state.hav ?? HOYDE[1920]) + d); });
  const feil = () => state.hav - HOYDE[2020];
  return {
    node: null, klar: () => state.hav !== undefined && Math.abs(state.hav - HOYDE[1920]) > 3, vent: 'Dra havet opp eller ned.', riktig: () => Math.abs(feil()) <= 12,
    tekst: () => Math.abs(feil()) <= 12 ? 'Riktig.' : state.hav > HOYDE[1920] ? 'Havet sank fra 1820 til 1920. Det fortsatte samme vei.' : feil() > 0 ? 'Det sank mer. Se hvor langt det er mellom de to første merkene.' : 'Så mye sank det ikke. Se hvor langt det er mellom de to første merkene.',
    visFasit: () => { state.hav = HOYDE[2020]; flytt(); }, tegn() {},
  };
}
export { bl };
