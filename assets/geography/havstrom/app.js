import { Kart, SKALA, stripe, rolig } from './kart.js?v=1';
import { hent } from './data.js?v=1';
import { STROMMER } from './navn.js?v=1';
import ender from './del-ender.js?v=1';
import driv from './del-driv.js?v=1';
import verden from './del-verden.js?v=1';
import golf from './del-golf.js?v=1';
import dypet from './del-dypet.js?v=1';
import nino from './del-nino.js?v=2';
import oppdrag from './del-oppdrag.js?v=2';

const $ = id => document.getElementById(id), DELER = { ender, driv, verden, golf, dypet, nino, oppdrag }, REKKE = Object.keys(DELER);
const SPILL = '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="spill" d="M6 3.5v13l10.5-6.5z"/><path class="pause" d="M5 3.5h3.4v13H5zm6.6 0H15v13h-3.4z"/></svg>';
const el = (t, html = '', attr = {}) => { const e = document.createElement(t); e.innerHTML = html; for (const k in attr) k === 'class' ? e.className = attr[k] : e.setAttribute(k, attr[k]); return e; };
let kart, del = '', nr = 0, trinn = [], rydd = [], runde = 0;

/** Verktøyene hvert trinn får. Alt som lages her, ryddes bort når trinnet er over. */
const a = {
  el, rolig, stripe, SKALA, VERDEN: [-200, -61, 160, 74], STILLE: [5, -52, 365, 70],
  get kart() { return kart; }, get gyldig() { const r = runde; return () => r === runde; },
  etter(f) { rydd.push(f); },
  tekst(html) { $('tekst').innerHTML = /^<p/.test(html) ? html : `<p>${html}</p>`; $('tekst').scrollTop = 0; },
  naa(html) { $('naa').hidden = !html; if (html && $('naa').innerHTML !== html) $('naa').innerHTML = html; },
  forklar(html) { $('forklaring').hidden = !html; $('forklaring').innerHTML = html || ''; },
  fargestripe(navn, tittel, ...ender) { a.forklar(`<p>${tittel}</p><i style="background:${stripe(SKALA[navn])}"></i><div>${ender.map(e => `<span>${e}</span>`).join('')}</div>`); },
  /** Den grønne knappen. false: trinnet er ikke løst ennå, men kan hoppes over. null: ingen knapp. */
  neste(tekst) { const k = $('neste'); k.classList.toggle('vent', tekst === false); k.hidden = tekst === null; if (tekst !== null) k.textContent = tekst || 'Hopp over'; },
  knapp(tekst, trykk, attr = {}) { const k = el('button', tekst, { type: 'button', ...attr }); k.addEventListener('click', () => trykk(k)); $('valg').append(k); return k; },
  /** Knapper der én er valgt. L: [[verdi, tekst], …] */
  gruppe(navn, L, valgt, bytt) { const g = el('div', navn ? `<span>${navn}</span>` : '', { class: navn ? 'gruppe' : 'gruppe', role: 'group', 'aria-label': navn || 'Velg' }); for (const [v, t] of L) { const k = el('button', t, { type: 'button', 'aria-pressed': v === valgt }); k.addEventListener('click', () => { for (const q of g.querySelectorAll('button')) q.setAttribute('aria-pressed', q === k); bytt(v); }); g.append(k); } $('valg').append(g); return g; },
  /** Svarknapper: L: [[tekst, rett, forklaring]]. ferdig kalles når riktig svar er funnet. */
  svar(L, ferdig, { stokk = true } = {}) { const g = el('div', '', { class: 'brikker', role: 'group', 'aria-label': 'Svar' }), R = stokk ? L.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]) : L; let bom = 0; for (const [t, rett, forkl] of R) { const k = el('button', t, { type: 'button' }); k.addEventListener('click', () => { if (rett) { for (const q of g.children) q.disabled = true; k.className = 'rett'; ferdig(forkl, bom, t); } else { bom++; k.className = 'feil'; k.disabled = true; if (forkl) a.tekst(forkl); } }); g.append(k); } $('valg').append(g); return g; },
  tomValg() { $('valg').replaceChildren(); },
  /** Glidebryter, med avspilling når spill er satt (enheter per sekund). */
  spak({ navn, min, max, step = .01, verdi, vis, inn, spill, slutt }) {
    const id = 's' + Math.random().toString(36).slice(2, 7), s = el('div', `${spill ? `<button type="button" aria-pressed="false" aria-label="Spill av">${SPILL}</button>` : ''}<label for="${id}">${navn}</label><output for="${id}"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${verdi}">`, { class: 'spak' }), i = s.querySelector('input'), o = s.querySelector('output'), b = s.querySelector('button'), g = a.gyldig; let v = verdi, gaar = false, f;
    const sett = (n, fraSpill) => { v = Math.max(min, Math.min(max, n)); i.value = v; const t = vis?.(v) ?? ''; if (o.innerHTML !== t) o.innerHTML = t; i.setAttribute('aria-valuetext', o.textContent); inn?.(v, fraSpill); };
    const stopp = () => { gaar = false; b?.setAttribute('aria-pressed', false); b?.setAttribute('aria-label', 'Spill av'); }, start = () => { if (v >= max - 1e-6) sett(min); gaar = true; b.setAttribute('aria-pressed', true); b.setAttribute('aria-label', 'Pause'); f = performance.now(); requestAnimationFrame(steg); };
    const steg = n => { if (!gaar || !g()) return; const dt = Math.min(.1, (n - f) / 1000); f = n; sett(v + dt * spill, true); if (v >= max - 1e-6) { stopp(); slutt?.(); } else requestAnimationFrame(steg); };
    i.addEventListener('input', () => { stopp(); sett(+i.value); }); b?.addEventListener('click', () => gaar ? stopp() : start()); $('valg').append(s); sett(verdi); return { sett, start, stopp, get v() { return v; }, get gaar() { return gaar; }, el: s };
  },
  /** Setter opp kartet. Det som ikke nevnes, slås av. */
  async kartet({ boks, ms = 1500, strom = 'strom', stromvalg = {}, vind, vindvalg = {}, bunn, is, navn, ramme, lys = .72, demp = 1 } = {}) {
    const g = a.gyldig; $('kart').hidden = false; if (boks) kart.vis(boks, ms); kart.landlys = lys; kart.demp = demp; a.navn(navn); a.ramme(ramme);
    kart.havbunn(bunn || null); kart.is(is); if (strom) { const [S, T] = await Promise.all([hent(strom), hent('temp')]); if (!g()) return; await kart.last_('temp'); if (!g()) return; kart.strom.sett(S, { fargefelt: T, modus: 1, lag: 0, tett: 1, px: 1.75, ref: 1, bredde: [1.15, .3], farge: [.93, .97, 1, .82], ...stromvalg }); } else kart.strom.sett(null);
    if (vind) { const V = await hent('vind'); if (!g()) return; kart.vind.sett(V, { farge: [1, 1, 1, .78], bredde: [1.5, .3], tett: vind === 'svak' ? .1 : .2, pil: 3.4, lag: 0, px: 2.5, ref: 9, ...vindvalg }); } else kart.vind.sett(null);
  },
  navn(hva, ekstra = []) { const L = Array.isArray(hva) ? hva : !hva ? [] : STROMMER.filter(s => hva === 'alle' || s.viktig).map(s => ({ id: s.id, tekst: s.navn, lon: s.lon, lat: s.lat, smal: s.id === 'nordatl' && [-14, 56], venstre: s.id === 'golf', klasse: `${s.type}${hva === 'alle' ? ' liten' : ''}`, trykk: a.visStrom })); kart.settNavn([...L, ...ekstra]); },
  /** Rød ramme rundt stedet det handler om. */
  ramme(b) { if (!b) return; a.tegner({ tegn(x, k) { const [l, t] = k.xy(b[0], b[3]), y = k.xy(b[2], b[1])[1], w = (b[2] - b[0]) * k.s * Math.PI / 180; if (w > k.W * .97) return; x.fillStyle = '#04101c66'; x.beginPath(); x.rect(0, 0, k.W, k.H); x.roundRect(l, t, w, y - t, 7); x.fill('evenodd'); x.strokeStyle = '#ff4d3d'; x.lineWidth = 3; x.beginPath(); x.roundRect(l, t, w, y - t, 7); x.stroke(); } }); },
  /** Noe som tegnes oppå kartet: { tegn(x, kart), steg(dt) } */
  tegner(t) { kart.tegnere.add(t); kart.tegnPaaNytt(); a.etter(() => { kart.tegnere.delete(t); kart.tegnPaaNytt(); }); return t; },
  grep(v) { Object.assign(kart.valg, v); $('kart').classList.toggle('velg', !!v.klikk); a.etter(() => { for (const n in v) delete kart.valg[n]; $('kart').classList.remove('velg'); }); },
  /** Tegning på eget lerret i stedet for kartet (eller under det når delt er sant). */
  flate(tegn, { delt = false, navn = '' } = {}) {
    const c = $('flate'), x = c.getContext('2d'), g = a.gyldig; c.hidden = false; c.setAttribute('role', 'img'); c.setAttribute('aria-label', navn); $('kart').hidden = !delt; $('scene').classList.toggle('delt', delt); let f = performance.now(), t = 0, W = 0, H = 0, id = 0, stille = 0;
    const mal = () => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = Math.round(W * d); c.height = Math.round(H * d); }, ro = new ResizeObserver(() => { mal(); if (rolig.matches) paaNytt(); }); ro.observe(c);
    const steg = n => { if (!g()) return; const dt = Math.min(.05, (n - f) / 1000); f = n; if (!document.hidden && W) { const d = c.width / W; x.setTransform(d, 0, 0, d, 0, 0); if (rolig.matches) { for (; stille > 0; stille--) { t += 1 / 30; tegn(x, W, H, 1 / 30, t); } } else { t += dt; tegn(x, W, H, dt, t); } } if (!rolig.matches || stille > 0) id = requestAnimationFrame(steg); else id = 0; };
    const paaNytt = () => { stille = 60; if (!id) { f = performance.now(); id = requestAnimationFrame(steg); } }; mal(); paaNytt();
    a.etter(() => { ro.disconnect(); cancelAnimationFrame(id); c.hidden = true; $('kart').hidden = false; $('scene').classList.remove('delt'); for (const e of ['onpointerdown', 'onpointermove', 'onpointerup']) c[e] = null; c.style.cursor = ''; }); return { paaNytt, c };
  },
  vent(ms) { return new Promise(ok => { const t = setTimeout(ok, ms); a.etter(() => clearTimeout(t)); }); },
  gaTil(d, n = 0) { vis(d, n); }, videre() { frem(); },
  forrigeNavn: null,
  visStrom(m) { const s = STROMMER.find(q => q.id === m.id); a.vedNavn ? a.vedNavn(s) : a.tekst(`<b>${s.navn}.</b> ${s.tekst}`); }
};

async function vis(d, n) {
  runde++; for (const f of rydd.splice(0)) f(); if (d !== del) { trinn = DELER[d](a); for (const b of $('modus').children) { const paa = b.dataset.del === d; b.setAttribute('aria-pressed', paa); if (paa) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } if (del) history.replaceState(null, '', d === 'ender' ? location.pathname + location.search : '#' + d); del = d; }
  nr = n; const t = trinn[n]; a.vedNavn = null; a.tomValg(); a.naa(''); a.forklar(''); $('forrige').disabled = !n && !REKKE.indexOf(d); $('forrige').style.visibility = $('forrige').disabled ? 'hidden' : ''; const p = $('prikker'); p.innerHTML = trinn.map((_, i) => `<i class="${i === n ? 'na' : ''}"></i>`).join(''); p.setAttribute('aria-label', `Trinn ${n + 1} av ${trinn.length}`); p.hidden = trinn.length < 2;
  const siste = n === trinn.length - 1, neste = REKKE[REKKE.indexOf(d) + 1]; a.neste(t.neste || (siste ? neste ? document.querySelector(`[data-del=${neste}]`).textContent : null : 'Neste')); if (siste && !neste) a.neste(null); if (t.tekst) a.tekst(t.tekst); $('scene').dataset.del = d;
  try { if (t.kart) { const g = a.gyldig; await Promise.all([a.kartet(t.kart), t.start && null]); if (!g()) return; } await t.start?.(); } catch (f) { console.error(f); $('melding').textContent = 'Noe gikk galt. Last siden på nytt.'; }
}
function frem() { if (nr < trinn.length - 1) vis(del, nr + 1); else { const n = REKKE[REKKE.indexOf(del) + 1]; if (n) vis(n, 0); } }
$('neste').addEventListener('click', frem); $('forrige').addEventListener('click', () => { if (nr) vis(del, nr - 1); else { const d = REKKE[REKKE.indexOf(del) - 1]; if (d) { const T = DELER[d](a); vis(d, T.length - 1); } } });
$('modus').addEventListener('click', e => { const b = e.target.closest('button'); if (b) vis(b.dataset.del, 0); });
$('hjem').addEventListener('click', () => { kart.vis(kart.maal, 900); $('hjem').hidden = true; });

// ── Ramme rundt modulen ──────────────────────────────────────────────────────
const rot = document.documentElement; $('kilder').addEventListener('click', () => $('om').showModal()); $('om').addEventListener('click', e => { if (e.target === $('om')) $('om').close(); });
$('tema').addEventListener('click', () => { const m = rot.dataset.theme === 'dark' ? 'light' : 'dark'; rot.dataset.theme = m; try { localStorage.setItem('geoDarkMode', m === 'dark' ? '1' : '0'); } catch { /* ikke lagret */ } });
$('full').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : rot.requestFullscreen?.()); try { if (parent !== window) new MutationObserver(() => { rot.dataset.theme = parent.document.documentElement.dataset.theme || 'light'; }).observe(parent.document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch { /* fremmed ramme */ }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('om').open) $('om').close(); });

try { kart = new Kart($('kart'), {}); } catch { $('melding').textContent = 'Kartet trenger WebGL 2, og det er slått av i denne nettleseren.'; throw new Error('WebGL 2 mangler'); }
kart.onKamera = () => { $('hjem').hidden = kart.urort; }; kart.vis([5, -52, 365, 70], 0); window.havstrom = { a, kart, vis: (d, n) => vis(d, n), get sted() { return [del, nr]; } };
kart.klar.then(() => { $('melding').textContent = ''; const h = location.hash.slice(1); vis(DELER[h] ? h : 'ender', 0); }, f => { console.error(f); $('melding').textContent = 'Kartet kunne ikke lastes. Sjekk nettet og prøv igjen.'; });
