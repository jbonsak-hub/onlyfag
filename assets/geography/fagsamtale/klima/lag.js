/* Værkartene i Fagsamtale: hvilke lag som vises, tidslinja under kartet, tegnforklaringen og avlesning under pekeren. Brukes av app.js gjennom oppsett.js. */
import { fra, MND } from './felt.js?v=4';
import { farge, SKALA } from './vaerlag.js?v=4';
import { alder, alderstekst, plass, SCENER } from '../../fortid/scener.js?v=1';
const HAR = { front: 'temp regn', fon: 'temp regn', ciara: 'temp regn', larry: 'temp regn', bergen: 'temp regn', sunndal: 'temp regn', juli18: 'temp', hans23: 'regn', hernan: 'temp regn', florence: 'temp regn', hans: 'regn', dager: 'regn', ingunn: '', isaias: '', hoytrykk: 'temp', santaana: 'temp', lytton: 'temp', bris: 'temp' };
const SONE = { larry: 'Australia/Brisbane', hernan: 'America/Mazatlan', florence: 'America/New_York', santaana: 'America/Los_Angeles', lytton: 'America/Vancouver', isaias: 'Atlantic/Reykjavik' };
const komma = (v, d = 0) => (v < 0 && Math.abs(v) >= .5 / 10 ** d ? '−' : '') + Math.abs(v).toLocaleString('nb-NO', { maximumFractionDigits: d, minimumFractionDigits: d });
export function hekt(X) {
  const { $, h, app } = X, boks = $('tid'), glider = $('tid-glider'), ut = $('tid-tekst'), spillknapp = $('tid-spill'), IKON = { spill: 'M7 4.5v15l12-7.5z', pause: 'M7 5h3.4v14H7zM13.6 5H17v14h-3.4z' };
  let spes = null, nokkel = '', data = null, spiller = null, her = null, rute = null, laast = false, sistelag = {};
  const steg = () => X.na?.fase === 'steg' ? X.na.steg[X.na.i] : null, mnd = () => data?.tid.length === 12 && !HAR[spes?.d] && spes?.d !== 'bris';
  // Oppgaven bestemmer kartet, og det eleven har slått av eller på selv, går foran.
  function onsket(bruker) {
    const st = steg(); if (!st) return null; const s = X.na.s, q = st.q; let v = q.vaer === undefined ? s.vaer || null : q.vaer; if (st.ferdig && q.fasit && 'vaer' in q.fasit) v = q.fasit.vaer && { ...v, ...q.fasit.vaer }; v = v ? { ...v } : {};
    if (v.fortid) return { ...v, t: plass(SCENER[v.fortid], v.ma ?? SCENER[v.fortid].fra) };
    if (bruker.temp != null || bruker.regn != null) { const f = bruker.temp ? 'temp' : bruker.regn ? 'regn' : null; if (f) { if (v.farge !== f) { v.farge = f; delete v.alfa; delete v.bare; } } else if (/^(temp|regn|aar)$/.test(v.farge)) v.farge = null; }
    if (bruker.vind != null) v.vind = +bruker.vind; if (bruker.strom != null) v.strom = +bruker.strom; if (bruker.vind) v.strom = 0; if (bruker.strom) v.vind = 0;
    if (!v.d && (v.farge || v.vind) && v.t == null && !laast) v.t = X.kart.tid % 12; return v.farge || v.vind || v.strom || v.iso || v.HL || v.sol || v.baner ? v : null;
  }
  async function visLag(bruker) {
    sistelag = bruker; const v = onsket(bruker), st = steg(), ny = JSON.stringify(v), nyttSteg = st !== rute; rute = st; const knapper = () => { for (const l of ['temp', 'regn', 'vind', 'strom']) { const b = app.querySelector(`[data-lag="${l}"]`), paa = !!v && (l === 'temp' ? v.farge === 'temp' : l === 'regn' ? /^(regn|aar)$/.test(v.farge) : !!v[l]); b.setAttribute('aria-pressed', String(paa)); b.disabled = !st || !!v?.fortid || (l === 'temp' || l === 'regn') && v?.d in HAR && !HAR[v.d].includes(l); } }; knapper();
    if (ny === nokkel) { if (nyttSteg) { if (v?.t != null && !v.behold) sett(v.t); X.forklar(); if (v?.spill) spill(true); } return; }
    // Byttes bare et lag i samme datasett, blir tidspunktet stående.
    const gml = spes, holdTid = !nyttSteg && gml && v && (gml.d || '') === (v.d || '') && gml.t === v.t; nokkel = ny; spes = v; if (holdTid) { v.t = X.kart.tid; } if (!holdTid) stopp();
    const d = await X.kart.settVaer(v).catch(e => { console.warn(e); return null; }); if (d === undefined || ny !== nokkel) return; data = d; if (holdTid && v) nokkel = ny; const fast = !v || v.fast || !d; boks.hidden = fast; app.toggleAttribute('data-tid', !fast); if (d) { glider.max = mnd() ? 11 : d.tid.length - 1; glider.step = .02; sett(v.t ?? X.kart.tid); } X.forklar(); if (v?.spill && (!holdTid || !gml.spill)) setTimeout(() => spes === v && spill(true), 700);
  }
  function tekst(t) {
    if (data?.fortid) return alderstekst(alder(data.fortid, t));
    if (data?.flom) return t < .05 ? 'i dag' : '+' + komma(t, 1) + ' m';
    const i = Math.round(t), s = String(data?.tid[Math.max(0, Math.min(data.tid.length - 1, i))] ?? ''); if (mnd()) return MND[(i % 12 + 12) % 12]; if (spes?.d === 'bris') return 'kl. ' + String(Math.round((t * 2 + 2) % 24)).padStart(2, '0'); if (/^\d{4}-\d\d$/.test(s)) return MND[+s.slice(5) - 1] + ' ' + s.slice(0, 4);
    if (/T/.test(s)) { const a = Date.parse(data.tid[0] + ':00Z'), b = Date.parse(data.tid[1] ? data.tid[1] + ':00Z' : 0), z = { timeZone: SONE[spes?.d] || 'Europe/Oslo' }, D = new Date(a + (b - a) * (data.tid.length > 1 && !spes?.fast ? t : 0)); return D.toLocaleDateString('nb-NO', { ...z, day: 'numeric', month: 'long' }) + ' kl. ' + D.toLocaleTimeString('nb-NO', { ...z, hour: '2-digit' }).slice(0, 2); } return s;
  }
  function sett(t) { X.kart.settTid(t); glider.value = t; const s = tekst(t); if (ut.textContent !== s) { ut.textContent = s; glider.setAttribute('aria-valuetext', s); } merkHer(); }
  function ikon(p) { spillknapp.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IKON[p ? 'pause' : 'spill']}"/></svg>`; spillknapp.setAttribute('aria-label', p ? 'Stopp' : 'Spill av'); }
  function stopp() { if (spiller) cancelAnimationFrame(spiller.r); spiller = null; ikon(false); }
  function spill(engang) {
    stopp(); if (!data) return; const m = mnd() || spes?.d === 'bris', n = data.tid.length, slutt = m ? 11.98 : n - 1; if (matchMedia('(prefers-reduced-motion:reduce)').matches) { if (engang) return; return sett(m ? (Math.round(X.kart.tid) + 1) % 12 : Math.min(n - 1, Math.round(X.kart.tid) + 1)); } if (!m && X.kart.tid >= n - 1.05) sett(0);
    const fart = data.fortid ? (n - 1) / data.fortid.sekunder : m ? 1.35 : n > 24 ? 3.4 : 2.7, fra_ = X.kart.tid; let sist = performance.now(), gatt = 0; spiller = { r: 0 }; ikon(true); const gaa = t => { if (!spiller) return; const d = Math.min(.1, (t - sist) / 1000) * fart; sist = t; let v = X.kart.tid + d; gatt += d; if (m) { if (engang && gatt >= 12) { sett(fra_); return stopp(); } v %= 12; } else if (v >= slutt) { sett(slutt); return stopp(); } sett(v); spiller.r = requestAnimationFrame(gaa); }; spiller.r = requestAnimationFrame(gaa);
  }
  spillknapp.addEventListener('click', () => spiller ? stopp() : spill()); glider.addEventListener('input', () => { stopp(); sett(+glider.value); }); glider.addEventListener('change', () => { if (mnd()) sett(Math.round(+glider.value)); }); glider.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (!d) return; e.preventDefault(); stopp(); const n = data.tid.length; sett(mnd() ? (Math.round(X.kart.tid) + d + 12) % 12 : Math.max(0, Math.min(n - 1, Math.round(X.kart.tid) + d))); }); ikon(false);
  // ---- tegnforklaring ----
  const verdi = (s, v) => { if (s.gang) v *= s.gang; if (s.rot) v = v * v; const d = s.enhet === 'mm i timen' || s.fortegn ? 1 : 0; return (s.fortegn && v > .05 ? '+' : '') + komma(s.rot && v > 100 ? Math.round(v / 10) * 10 : v, d) + ' ' + s.enhet; };
  function forklar() {
    const f = X.kart.felter, s = spes && f?.skala, rad = []; her = null;
    if (spes?.fortid) { const s = SCENER[spes.fortid]; if (spes.strommer) { const v = s.strommer.map(q => q.varm); if (v.some(q => q > .5)) rad.push(h('span', {}, h('i', { class: 'pilfarge', style: '--f:#eb5834' }), 'Varm havstrøm')); if (v.some(q => q <= .5)) rad.push(h('span', {}, h('i', { class: 'pilfarge', style: '--f:#3884e2' }), 'Kald havstrøm')); } if (s.belte) rad.push(h('span', {}, h('i', { class: 'fl', style: '--f:#dfb14b' }), 'Tørre belter')); return rad; }
    if (!spes || !f) return rad;
    if (s && f.farge) {
      if (s.enkel) rad.push(h('span', {}, h('i', { class: 'fl', style: `--f:${s.farger.at(-1)[1]};box-shadow:0 0 0 1px #0003` }), s.navn));
      else { const [a, b] = [s.farger[0][0], s.farger.at(-1)[0]], M = s.merker, lo = M.length ? Math.min(a, s.rot ? 0 : a) : a, X_ = v => ((s.rot ? Math.sqrt(v) : v) - lo) / (b - lo) * 100, g = Array.from({ length: 24 }, (_, i) => { const c = farge(s, lo + (b - lo) * i / 23); return `rgb(${c.slice(0, 3).map(Math.round).join(' ')}/${(c[3] / 255).toFixed(2)})`; }); rad.push(h('div', { class: 'rampe' }, h('b', {}, s.navn, s.enhet ? h('small', {}, ' ' + s.enhet) : null), h('i', { style: `background:linear-gradient(90deg,${g})` }), h('div', {}, ...(s.tekst ? [h('span', { style: 'left:0;transform:none' }, s.tekst[0]), h('span', { style: 'left:auto;right:0;transform:none' }, s.tekst[1])] : M.map(m => h('span', { style: `left:${X_(m)}%` }, (s.fortegn && m > 0 ? '+' : '') + komma(m * (s.gang || 1)))))))); }
    }
    if (spes.iso) rad.push(h('span', {}, h('i', { style: `--f:${s && !s.enkel && s.navn !== 'Regn eller snø' ? '#17303c' : '#ffeea0'};height:2.4px;box-shadow:0 0 0 1px #0a1a2688` }), 'Likt lufttrykk')); if (spes.strom) rad.push(h('span', {}, h('i', { class: 'flyt' }), 'Havstrøm')); else if (spes.vind) rad.push(h('span', {}, h('i', { class: 'flyt' }), 'Vind'));
    if (spes.baner) rad.push(...[['#ffd84d', 'Storm'], ['#ff8a3c', 'Kraftig'], ['#ff3d6e', 'Svært kraftig']].map(([f, t]) => h('span', {}, h('i', { style: `--f:${f}` }), t)));
    if ((s && f.farge && !s.enkel && s.enhet) || spes.vind || spes.strom || spes.iso) { her = h('output', { class: 'her' }); rad.push(her); merkHer(); } return rad;
  }
  let punkt = null; function merkHer() { if (!her) return; const v = punkt && X.kart.lesHer(punkt), d = []; if (v) { if (v.skala?.enhet && v.verdi != null) d.push(verdi(v.skala, v.verdi)); if (v.u != null && v.v != null) { const s = Math.hypot(v.u, v.v); d.push(v.strom ? `${komma(s, 1)} m/s` : s < .5 ? 'nesten stille' : `${komma(s)} m/s fra ${fra(v.u, v.v)}`); } if (v.trykk != null) d.push(komma(v.trykk) + ' hPa'); } her.textContent = d.join(' · '); her.hidden = !d.length; }
  X.kart.sveip = q => { punkt = q; merkHer(); };
  return {
    visLag, forklar, les(p) { punkt = p; merkHer(); }, tegnet: L => X.kart.settFronter(L), stopp, sett,
    klikkLag(l, bruker) { const b = app.querySelector(`[data-lag="${l}"]`), paa = b.getAttribute('aria-pressed') !== 'true'; if (l === 'temp' || l === 'regn') { bruker.temp = l === 'temp' && paa; bruker.regn = l === 'regn' && paa; } else { bruker.vind = l === 'vind' && paa; bruker.strom = l === 'strom' && paa; } visLag(bruker); },
  };
}
