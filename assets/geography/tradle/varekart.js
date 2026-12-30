/* Varekartet: hver rute er en varegruppe, og arealet er andelen av eksporten.
   Rutene beholdes mellom visninger, så de glir på plass når landet eller året skifter. */
const NS = 'http://www.w3.org/2000/svg';

// Kvadratisk oppdeling (Bruls m.fl.): fyll korteste side med rader som er så nær kvadrater som mulig.
function del(poster, x, y, b, h) {
  const ut = [], sum = poster.reduce((s, p) => s + p.a, 0);
  if (!sum || b <= 0 || h <= 0) return ut;
  const k = b * h / sum, rest = poster.slice();
  while (rest.length) {
    const kort = Math.min(b, h), rad = []; let s = 0, verst = Infinity;
    while (rest.length) {
      const a = rest[0].a * k, ny = s + a, stor = Math.max(...rad.map(r => r.a * k), a), liten = Math.min(...rad.map(r => r.a * k), a);
      const v = Math.max(kort * kort * stor / (ny * ny), ny * ny / (kort * kort * liten));
      if (rad.length && v > verst) break;
      verst = v; s = ny; rad.push(rest.shift());
    }
    const tykk = s / kort; let o = 0;
    for (const r of rad) {
      const l = r.a * k / tykk;
      ut.push(b >= h ? { ...r, x, y: y + o, b: tykk, h: l } : { ...r, x: x + o, y, b: l, h: tykk });
      o += l;
    }
    if (b >= h) { x += tykk; b -= tykk; } else { y += tykk; h -= tykk; }
  }
  return ut;
}

const maaler = document.createElement('canvas').getContext('2d');
// Bryter navnet i linjer slik nettleseren gjør, og sier om det får plass.
function brytt(navn, f, b, skrift) {
  maaler.font = `700 ${f}px ${skrift}`; const mel = maaler.measureText(' ').width; let linjer = 1, x = 0, bred = true;
  for (const o of navn.split(' ')) { const w = maaler.measureText(o).width * .995; if (w > b) bred = false; if (x && x + mel + w > b) { linjer++; x = w; } else x += (x ? mel : 0) + w; }
  return { linjer, bred };
}

export class Varekart {
  constructor(el, { data, ikoner, tekst, velg }) {
    Object.assign(this, { el, data, ikoner, tekst, velg, ruter: new Map(), profil: null, delt: null });
    this.lerret = document.createElement('div'); this.lerret.className = 'vk'; this.lerret.setAttribute('role', 'group'); el.append(this.lerret);
    this.kort = document.createElement('div'); this.kort.className = 'vk-kort'; this.kort.hidden = true; el.append(this.kort);
    this.lerret.addEventListener('pointerover', e => e.pointerType === 'mouse' && this.pek(e.target.closest('.rute')));
    this.lerret.addEventListener('pointerleave', e => e.pointerType === 'mouse' && this.pek(null));
    this.lerret.addEventListener('focusin', e => e.target.matches('.rute:focus-visible') && this.pek(e.target));
    this.lerret.addEventListener('focusout', () => this.pek(null));
    this.lerret.addEventListener('click', e => { const r = e.target.closest('.rute'); this.pek(this.aktiv === r && e.pointerType !== 'mouse' ? null : r); });
    // Piltastene flytter til ruta som ligger nærmest i den retningen.
    this.lerret.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], fra = e.target.closest('.rute');
      if (e.key === 'Escape') return this.pek(null);
      if (!d || !fra) return; e.preventDefault();
      const m = r => [r._r.x + r._r.b / 2, r._r.y + r._r.h / 2], [fx, fy] = m(fra); let best = null, bv = Infinity;
      for (const r of this.ruter.values()) { if (r === fra || r._ut) continue; const [x, y] = m(r), l = (x - fx) * d[0] + (y - fy) * d[1], t = Math.abs((x - fx) * d[1]) + Math.abs((y - fy) * d[0]); if (l > 2 && l + t * 2 < bv) { bv = l + t * 2; best = r; } }
      if (best) { for (const r of this.ruter.values()) r.tabIndex = -1; best.tabIndex = 0; best.focus(); this.pek(best); }
    });
    new ResizeObserver(() => this.profil && this.tegn(false)).observe(el);
  }
  /* profil: [vare, andel i titusendeler, …] · delt: andre profilen å sammenligne med · info(vare) → ekstra linje i kortet */
  vis(profil, { delt = null, info = null, forst = false } = {}) { this.profil = profil; this.delt = delt; this.info = info; this.pek(null); this.tegn(forst); }
  tegn(forst) {
    const B = this.el.clientWidth, H = this.el.clientHeight; if (B < 40 || H < 40) return;
    this.skrift ||= getComputedStyle(this.el).fontFamily;
    const V = this.data.varer, kat = new Map(), sum = 1e4, minst = 620 / (B * H) * sum; let igjen = sum;
    for (let i = 0; i < this.profil.length; i += 2) {
      const v = this.profil[i], a = this.profil[i + 1], k = V[v].k; if (!kat.has(k)) kat.set(k, { k, a: 0, poster: [], sma: [] });
      const g = kat.get(k); g.a += a; igjen -= a; (a >= minst ? g.poster : g.sma).push({ id: 'v' + v, v, k, a });
    }
    // Kategorier som er for små til en egen blokk, samles i én rute til slutt.
    const rest = { k: -1, a: 0, poster: [], sma: [] }; for (const [k, g] of kat) if (g.a < minst * 2.2) { rest.a += g.a; rest.sma.push(...g.poster, ...g.sma); kat.delete(k); }
    // Varer som er for små til å stå i dataene, hører også med, ellers blir de andre rutene for store.
    if (igjen > 0) { rest.a += igjen; rest.sma.push({ id: 'rest', k: -1, a: igjen }); }
    if (rest.a > minst * .4) kat.set(-1, rest);
    const deler = [...kat.values()].sort((a, b) => (a.k < 0) - (b.k < 0) || b.a - a.a), ruter = [];
    for (const g of deler) {
      const s = g.sma.reduce((t, p) => t + p.a, 0);
      if (g.sma.length === 1 && g.k >= 0 && s > minst * .5) g.poster.push(g.sma[0]); else if (s) g.poster.push({ id: 'k' + g.k, k: g.k, a: s, sma: g.sma });
      g.poster.sort((a, b) => (a.sma ? 1 : 0) - (b.sma ? 1 : 0) || b.a - a.a);
    }
    for (const g of del(deler, 0, 0, B, H)) ruter.push(...del(g.poster, g.x, g.y, g.b, g.h));
    const sett = new Set(); let nr = 0;
    const felles = this.delt && new Set(this.delt.filter((v, i) => !(i % 2) && this.delt[i + 1] >= 100));
    for (const r of ruter.sort((a, b) => b.a - a.a)) {
      sett.add(r.id); let e = this.ruter.get(r.id); const ny = !e;
      if (ny) { e = document.createElement('button'); e.type = 'button'; e.className = 'rute'; e.innerHTML = '<span class="ri"></span><span class="rn"></span><span class="rp"></span><span class="rb"></span>'; this.ruter.set(r.id, e); this.lerret.append(e); }
      e._r = r; e._ut = false; e.classList.remove('ut'); e.dataset.kat = this.data.kat[r.k] || 'annet'; e.tabIndex = nr ? -1 : 0;
      const g = 1.5, b = Math.max(1, r.b - 2 * g), h = Math.max(1, r.h - 2 * g), and = r.a / sum, sett2 = () => { e.style.transform = `translate(${r.x + g}px,${r.y + g}px)`; e.style.width = b + 'px'; e.style.height = h + 'px'; };
      const navn = r.sma ? this.tekst.andre(this.data.kat[r.k] || 'annet') : this.tekst.vare(r.v), pst = this.tekst.pst(and);
      const [i, n, p, bak] = e.children, ik = r.sma ? 'M6 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4m6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4' : this.ikoner[V[r.v].i];
      if (e._ik !== ik) { e._ik = ik; for (const s of [i, bak]) { const svg = document.createElementNS(NS, 'svg'), pa = document.createElementNS(NS, 'path'); svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true'); pa.setAttribute('d', ik); svg.append(pa); s.replaceChildren(svg); } }
      n.textContent = navn; p.textContent = pst; e.setAttribute('aria-label', navn + ', ' + pst);
      // Hva det er plass til avgjør hva ruta viser.
      let fs = Math.max(11, Math.min(30, Math.sqrt(b * h) / 7.4)), t; const ib = b - 14, ih = h - 11;
      for (; ; fs *= .92) { t = brytt(navn, fs, ib, this.skrift); t.h = t.linjer * fs * 1.1 + fs * 1.3; if (maaler.measureText(pst).width > ib) t.bred = false; if (t.bred && t.h <= ih || fs <= 11) break; fs = Math.max(fs, 11 / .92); }
      const plass = t.bred && t.h <= ih, ikst = plass ? Math.min(fs * 1.75, ih - t.h - 5) : Math.min(26, Math.min(b, h) - 6);
      e.dataset.vis = plass ? (ikst >= 13 ? 'alt' : 'tekst') : Math.min(b, h) >= 17 ? 'ikon' : 'tom';
      e.style.setProperty('--f', fs.toFixed(1) + 'px'); e.style.setProperty('--i', Math.max(12, ikst).toFixed(0) + 'px'); e.style.setProperty('--s', Math.min(b * .7, h * .86, 190).toFixed(0) + 'px');
      e.classList.toggle('svak', !!felles && !(r.v != null && felles.has(r.v)));
      if (ny) { e.style.transition = 'none'; sett2(); e.style.setProperty('--d', forst ? Math.min(700, nr * 26) + 'ms' : '120ms'); e.classList.add('inn'); void e.offsetWidth; e.style.transition = ''; e.addEventListener('animationend', () => e.classList.remove('inn'), { once: true }); } else sett2();
      nr++;
    }
    for (const [id, e] of this.ruter) if (!sett.has(id) && !e._ut) { e._ut = true; e.classList.add('ut'); e.tabIndex = -1; clearTimeout(e._tid); e._tid = setTimeout(() => { if (!e._ut) return; e.remove(); if (this.ruter.get(id) === e) this.ruter.delete(id); }, 420); }
  }
  pek(r) {
    if (this.aktiv === r) return; this.aktiv?.classList.remove('valgt'); this.aktiv = r || null;
    if (!r) { this.kort.hidden = true; return; }
    r.classList.add('valgt'); const d = r._r, sum = 1e4, T = this.tekst;
    const linjer = d.sma ? [d.sma.filter(p => p.v != null).slice(0, 7).map(p => T.vare(p.v)).join(', ') || T.annetOm()] : [T.om(d.v), this.info?.(d.v)].filter(Boolean);
    this.kort.replaceChildren(Object.assign(document.createElement('strong'), { textContent: d.sma ? T.andre(this.data.kat[d.k] || 'annet') : T.vare(d.v) }), Object.assign(document.createElement('b'), { textContent: T.pst(d.a / sum) }), ...linjer.map(l => Object.assign(document.createElement('p'), { textContent: l })));
    this.kort.hidden = false;
    const B = this.el.clientWidth, H = this.el.clientHeight, kb = this.kort.offsetWidth, kh = this.kort.offsetHeight;
    // Kortet legges ved siden av ruta, så ruta selv ikke dekkes.
    let x = d.x + d.b + 8, y = d.y; if (x + kb > B - 4) x = d.x - kb - 8;
    if (x < 4) { x = Math.max(4, Math.min(B - kb - 4, d.x + d.b / 2 - kb / 2)); y = d.y + d.h + 8; if (y + kh > H - 4) y = d.y - kh - 8; if (y < 4) { y = d.y + d.h - kh - 8; } }
    this.kort.style.transform = `translate(${x}px,${Math.max(4, Math.min(H - kh - 4, y))}px)`;
  }
}
