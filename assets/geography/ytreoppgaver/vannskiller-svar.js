// Svartypene i vannskille-oppgavene: koble hav og nedbørfelt, slippe dråper og velge byer i kartet.
import { avstand, el, HAV, plan, rolig } from './vannskiller-kart.js?v=1';

const MORK = new Set([1, 8, 10]); // hav med så mørk farge at teksten må være hvit
export const tall = (v, d = 0) => v.toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/\s/g, '\u202f');
export const kmtekst = d => d < 9.95 ? tall(d, 1) : tall(Math.round(d));
// Havnavnene på kartet. sted: { hav: [lengde, bredde, dx, dy, vend] }, eller en funksjon av kartet når plassen følger formen på figuren. Et hav som mangler der, er borte så lenge. brikke: true gir knapper som kan dras og trykkes på.
export function havnavn(kart, sted, { brikke = false } = {}) {
  const ut = new Map(), finn = () => typeof sted === 'function' ? sted(kart) : sted;
  for (const k of Object.keys(finn())) {
    const n = el(brikke ? 'button' : 'span', { class: 'vann-hav' + (brikke ? ' brikke' : '') + (MORK.has(Number(k)) ? ' mork' : ''), style: '--f:' + HAV[k], ...(brikke ? { type: 'button', 'aria-pressed': 'false' } : {}) }, kart.havtekst?.[k] ?? kart.d.navn[k]);
    const form = () => { const s = finn()[k]; if (!s) return { vekk: true }; const [lo, la, dx = 0, dy = 0, vend = false] = s, [x, y] = plan(lo, la); return { x, y, dx, dy, vend, vekk: false }; }; // vend: navnet står til venstre for prikken når det ikke er plass til høyre
    kart.node(n, 0, 0, { skjul: !brikke, form }); ut.set(Number(k), n);
  }
  kart.havnoder = ut; return ut;
}
export function puls(n) { if (!n || rolig.matches) return; n.classList.remove('puls'); void n.offsetWidth; n.classList.add('puls'); }

/* Koble hav og nedbørfelt. part.koble: { felt: [[nummer, lengde, bredde, dx, dy] …], hav: { nummer: [lengde, bredde] }, hoy: { nummer: [lengde, bredde] }, hint: { felt: { hav: tekst } } }. hoy er plassene i en høy figur, så brikkene ikke dekker elvemunningene. dx og dy flytter merket ut av små felt, og en strek viser hvor det hører til.
   Eleven drar havet til feltet eller feltet til havet, eller trykker på dem etter tur. Rett svar fyller feltet med havets farge. */
export function kobleSvar({ part, state, kart, endret, sjekk }) {
  const { felt, hint = {} } = part.koble, hav = k => ({ ...part.koble.hav, ...(k.hoy && part.koble.hoy) }); state.paa ??= {}; const status = el('p', { class: 'vann-status', role: 'status' }), teller = el('p', { class: 'vann-teller' }), F = new Map(); let H = new Map(), valgt = null, dratt = false; kart.valgtFelt = 0;
  const antall = () => felt.filter(([f]) => state.paa[f]).length, ferdig = () => antall() === felt.length, si = (t, ok = null) => { status.textContent = t; status.classList.toggle('riktig', ok === true); status.classList.toggle('feil', ok === false); };
  const vis = () => {
    teller.textContent = antall() + ' av ' + felt.length + ' på plass'; for (const [k, n] of H) { n.setAttribute('aria-pressed', String(valgt?.hav === k)); }
    for (const [f] of felt) { const n = F.get(f), ok = Boolean(state.paa[f]); if (!n) continue; n.classList.toggle('ferdig', ok); n.disabled = ok; n.setAttribute('aria-pressed', String(valgt?.felt === f)); if (ok && !n.dataset.ok) { n.dataset.ok = '1'; n.textContent = kart.d.felt[f].navn; n.style.setProperty('--f', HAV[kart.d.felt[f].hav]); n.classList.toggle('mork', MORK.has(kart.d.felt[f].hav)); const o = kart.noder.find(o => o.node === n); if (o) { o.b = o.h = undefined; kart.plasserNode(o); } } }
    kart.valgtFelt = valgt?.felt ?? 0; kart.surface.classList.toggle('vann-velger', Boolean(valgt)); kart.be();
  };
  const sett = f => { state.paa[f] = true; kart.fyll('f' + f, kart.d.felt[f].hav); };
  // Ett forsøk: hører feltet til dette havet?
  const prov = (f, k) => {
    valgt = null; if (state.paa[f]) { vis(); return; } const navn = kart.d.navn[k], rett = kart.d.felt[f].hav;
    if (rett === k) { sett(f); puls(H.get(k)); si('Riktig. ' + kart.d.felt[f].navn + ' renner til ' + navn + '.', true); endret(); if (ferdig()) setTimeout(() => { if (teller.isConnected && !state.revealed) { si(''); sjekk(); } }, rolig.matches ? 0 : 1500); }
    else { si('Ikke ' + navn + '. ' + (hint[f]?.[k] ?? 'Følg den store elva i området helt ned til kysten.'), false); endret(); rist(F.get(f)); kart.vinkElv?.(f); } vis();
  };
  const rist = n => { if (!n) return; n.classList.remove('rist'); void n.offsetWidth; n.classList.add('rist'); };
  const velg = v => { if (dratt) return; if (v.hav && valgt?.felt) return prov(valgt.felt, v.hav); if (v.felt && valgt?.hav) return prov(v.felt, valgt.hav); const samme = v.hav ? valgt?.hav === v.hav : valgt?.felt === v.felt; valgt = samme ? null : v; if (valgt) si(v.hav ? 'Trykk på et område som renner til ' + kart.d.navn[v.hav] + '.' : 'Trykk på havet elva renner til.'); else si(''); vis(); };
  // Feltet eller havet under pekeren
  const under = e => { const n = document.elementsFromPoint(e.clientX, e.clientY).map(q => q.closest?.('.vann-hav.brikke, .vann-felt')).find(Boolean); if (n) for (const [k, q] of H) if (q === n) return { hav: k }; if (n) for (const [f, q] of F) if (q === n) return state.paa[f] ? null : { felt: f }; const r = kart.ruter[0].rot.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top]; if (p[0] < 0 || p[1] < 0 || p[0] > r.width || p[1] > r.height) return null; const f = kart.d.feltVed(...kart.km(...p)); return felt.some(q => q[0] === f) && !state.paa[f] && kart.erLand(...kart.km(...p)) ? { felt: f } : null; };
  const dra = (node, v) => node.addEventListener('pointerdown', e => {
    if (e.button || node.disabled) return; const start = [e.clientX, e.clientY]; let skygge = null, mal = null; node.setPointerCapture?.(e.pointerId);
    const flytt = h => {
      if (!skygge) { if (Math.hypot(h.clientX - start[0], h.clientY - start[1]) < 6) return; skygge = el('span', { class: 'vann-hav vann-skygge' + (v.hav && MORK.has(v.hav) ? ' mork' : ''), style: '--f:' + (v.hav ? HAV[v.hav] : '#e8f4fb') }, v.hav ? kart.d.navn[v.hav] : 'Hvilket hav?'); (node.closest('.geo-landforms') ?? document.body).append(skygge); node.classList.add('dras'); valgt = null; vis(); }
      h.preventDefault(); skygge.style.left = h.clientX + 'px'; skygge.style.top = h.clientY + 'px'; const u = under(h); mal = u && (v.hav ? u.felt : u.hav) ? u : null; const o = mal?.felt ?? 0; if (kart.overFelt !== o) { kart.overFelt = o; kart.be(); } for (const [k, n] of H) n.classList.toggle('over', mal?.hav === k);
    };
    const slutt = h => { removeEventListener('pointermove', flytt); removeEventListener('pointerup', slutt); removeEventListener('pointercancel', slutt); if (!skygge) return; skygge.remove(); node.classList.remove('dras'); kart.overFelt = 0; for (const n of H.values()) n.classList.remove('over'); dratt = true; setTimeout(() => { dratt = false; }); if (h.type === 'pointerup' && mal) v.hav ? prov(mal.felt, v.hav) : prov(v.felt, mal.hav); else vis(); };
    addEventListener('pointermove', flytt, { passive: false }); addEventListener('pointerup', slutt); addEventListener('pointercancel', slutt);
  });
  const tur = kart.tur;
  kart.klar.then(() => {
    if (kart.tur !== tur) return; H = havnavn(kart, hav, { brikke: true }); for (const [k, n] of H) { n.addEventListener('click', () => velg({ hav: k })); dra(n, { hav: k }); }
    if (felt.some(q => q[3] || q[4])) kart.merker.push(c => { for (const [, lo, la, dx = 0, dy = 0] of felt) { if (!dx && !dy) continue; const [x, y] = kart.px(...plan(lo, la)); for (const [w, r, q] of [[3.6, 4.2, '#06121e99'], [1.6, 3, '#fff']]) { c.strokeStyle = c.fillStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx, y + dy); c.stroke(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } } });
    felt.forEach(([f, lo, la, dx = 0, dy = 0], i) => { const n = el('button', { type: 'button', class: 'vann-felt', 'aria-pressed': 'false', 'aria-label': 'Område ' + (i + 1) + ' av ' + felt.length }, '?'); n.addEventListener('click', () => velg({ felt: f })); dra(n, { felt: f }); F.set(f, n); kart.node(n, ...plan(lo, la), { dx, dy }); });
    for (const [f] of felt) if (state.paa[f]) kart.fyll('f' + f, kart.d.felt[f].hav, 0); vis();
  });
  kart.klikk = (rute, p) => { const q = kart.fraProsent(p), f = kart.d.feltVed(...q); if (felt.some(z => z[0] === f) && !state.paa[f] && kart.erLand(...q)) velg({ felt: f }); };
  return {
    node: el('div', { class: 'vann-svar' }, teller, status), klar: () => true, riktig: ferdig, tekst: () => ferdig() ? 'Riktig.' : antall() + ' av ' + felt.length + ' områder er på plass.', tegn: () => vis(),
    visFasit: () => { for (const [f] of felt) if (!state.paa[f]) sett(f); si(''); vis(); },
  };
}

/* Slipp to dråper så tett som mulig i hvert sitt hav. part.slipp: { grense } i km. Kartet går nærmere for hvert bedre par. */
export function slippSvar({ part, state, kart, endret, sjekk }) {
  const { grense, utsnitt = 250 } = part.slipp; state.draaper ??= []; const linje = el('p', { class: 'vann-rekord' }), status = el('p', { class: 'vann-status', role: 'status' }); let vunnet = Boolean(state.revealed);
  const beste = () => { let b = null; const D = state.draaper; for (let i = 0; i < D.length; i++) for (let j = 0; j < i; j++) if (D[i].hav !== D[j].hav) { const d = avstand([D[i].x, D[i].y], [D[j].x, D[j].y]); if (!b || d < b.d) b = { d, a: D[i], b: D[j] }; } return b; };
  const navn = d => kart.d.navn[d.hav], vis = () => { const b = state.beste = beste(); kart.par = b; linje.replaceChildren(...(b ? [el('span', {}, 'Nærmest hittil'), el('strong', {}, kmtekst(b.d) + ' km')] : [])); linje.classList.toggle('naadd', Boolean(b) && b.d < grense); kart.be(); };
  const si = (t, ok = null) => { status.textContent = t; status.classList.toggle('riktig', ok === true); };
  const slipp = (x, y) => {
    if (state.sjekket && !state.revealed) endret(); const s = kart.d.slipp(x, y); if (!s) { si(kart.erLandIBildet(x, y) ? 'Kartet har ingen elver der. Slipp dråpen et annet sted.' : 'Den falt rett i sjøen. Slipp dråpen på land.'); return; } const forrige = state.beste, d = { x, y, hav: s.hav, felt: s.felt }; state.draaper.push(d);
    while (state.draaper.length > 14) { const b = state.beste, i = state.draaper.findIndex(q => q !== b?.a && q !== b?.b); state.draaper.splice(i, 1); } kart.visDraape(d, s); vis(); const b = state.beste, n = state.draaper.length, rant = 'Denne rant ' + (s.felt ? 'med ' + kart.d.felt[s.felt].navn + ' ' : '') + 'til ' + navn(d) + '. ', bedre = b && (!forrige || b.d < forrige.d - 1e-6);
    if (!b) si(rant + (n === 1 ? 'Slipp en til et annet sted.' : 'Den andre må ende i et annet hav.')); else if (vunnet) si(bedre ? 'Ny rekord. ' + (b.d < 3 ? 'Så nær at du kunne gått fra den ene til den andre.' : 'Kan du komme enda nærmere?') : rant); else if (b.d >= grense) si(rant + (!bedre ? 'Prøv mellom de to med ring rundt.' : forrige ? 'Nærmere. Prøv mellom de to igjen.' : 'Skillet går et sted mellom de to. Prøv midt imellom.'));
    if (bedre) kart.naermere(b, utsnitt); if (b && b.d < grense && !vunnet) { vunnet = true; si(''); endret(); setTimeout(() => { if (linje.isConnected && kart.scene === part.scene) { if (!state.revealed) sjekk(); si('Kan du komme enda nærmere?'); } }, rolig.matches ? 0 : 1100); }
  };
  const tur = kart.tur; kart.klikk = (rute, p) => { if (kart.d?.r && kart.tur === tur) slipp(...kart.fraProsent(p)); }; kart.ruter.forEach(r => { r.tastatur(); r.rot.classList.add('kan-pekes'); });
  kart.klar.then(() => kart.d.klargjor()).then(() => { if (kart.tur !== tur) return; for (const d of state.draaper) kart.visDraape(d, kart.d.slipp(d.x, d.y), true); vis(); });
  return {
    node: el('div', { class: 'vann-svar' }, linje, status), klar: () => true, riktig: () => (beste()?.d ?? Infinity) < grense, tegn: () => vis(),
    tekst: () => { const b = beste(); return b && b.d < grense ? b.d < 3 ? 'Riktig. Bare ' + kmtekst(b.d) + ' km fra hverandre.' : 'Riktig. ' + kmtekst(b.d) + ' km fra hverandre.' : b ? 'De er ' + kmtekst(b.d) + ' km fra hverandre. Prøv å komme under ' + grense + '.' : state.draaper.length ? 'Du trenger to dråper i hvert sitt hav.' : 'Klikk på land for å slippe en dråpe.'; },
    visFasit: () => { if ((beste()?.d ?? Infinity) >= grense) for (const [lo, la] of part.slipp.fasit) { const [x, y] = plan(lo, la), s = kart.d.slipp(x, y); if (s) { const d = { x, y, hav: s.hav, felt: s.felt }; state.draaper.push(d); kart.visDraape(d, s); } } vunnet = true; vis(); const b = state.beste; if (b) kart.naermere(b, utsnitt, 300); },
  };
}

/* Velg byer i kartet. part.byer: [{ navn, lo, la, rett, hint, side }]. Byene er knapper, så de kan velges med tastatur. */
export function bySvar({ part, state, kart, endret }) {
  const B = part.byer; state.valgt ??= new Set(); const N = new Map(), tur = kart.tur, velg = i => { if (!state.valgt.delete(i)) state.valgt.add(i); endret(); };
  kart.klar.then(() => { if (kart.tur !== tur) return; B.forEach((b, i) => { const n = el('button', { type: 'button', class: 'vann-by' + ({ v: ' venstre', o: ' over', h: ' hevet' }[b.side] ?? ''), 'aria-pressed': 'false' }, el('i', {}), el('span', {}, b.navn)); n.addEventListener('click', () => velg(i)); N.set(i, n); kart.by(n, ...plan(b.lo, b.la), b.side); }); svar.tegn(Boolean(state.sjekket)); });
  const rett = () => B.every((b, i) => Boolean(b.rett) === state.valgt.has(i)), feil = () => B.find((b, i) => !b.rett && state.valgt.has(i));
  const svar = {
    node: null, klar: () => state.valgt.size > 0, vent: 'Trykk på byene i kartet.', riktig: rett,
    tekst: () => rett() ? 'Riktig.' : feil()?.hint ?? 'Noen byer mangler. Følg elva helt til havet.',
    tegn: sjekket => { for (const [i, n] of N) { const p = state.valgt.has(i); n.setAttribute('aria-pressed', String(p)); n.classList.toggle('riktig', sjekket && p && Boolean(B[i].rett)); n.classList.toggle('feil', sjekket && p && !B[i].rett); } },
    visFasit: () => { state.valgt = new Set(B.flatMap((b, i) => b.rett ? [i] : [])); },
  };
  return svar;
}
