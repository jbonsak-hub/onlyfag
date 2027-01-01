/* Felles motor for sidene der man klikker seg fram.
   En del har `steg`. Hvert steg har tittel (t), tekst (p), tilstanden scenen skal ende i (s), kamera (k), merkelapper (m) og eventuelt styring.
   Motoren flytter tallene jevnt fra der de er til dit de skal, så bildet aldri hopper. */
export const klem = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const fmt = (v, d = 0) => v.toLocaleString('nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d });
const KURVE = { lin: u => u, myk: u => u * u * (3 - 2 * u), ut: u => 1 - (1 - u) ** 3, inn: u => u * u, smell: u => 1 - (1 - u) ** 5 };
const IKON = { v: '<path d="M15 5l-7 7 7 7"/>', igjen: '<path d="M4 11a8 8 0 1 1 2.3 6M4 5v6h6"/>', full: '<path d="M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5"/>', lys: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>', spill: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14"/>', lukk: '<path d="m6 6 12 12m0-12L6 18"/>' };
export const ikon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`;
/** Holder tall og enhet samlet på samme linje. */
export const sats = h => h.replace(/(\d)–(?=\d)/g, '$1\u2060–\u2060').replace(/(\d) (?=(?:meter|km|år|mm|cm|mill\.|milliarder|millioner|sekunder|grader|prosent|%|°|000)(?![a-zæøå]))/g, '$1\u00a0');
const lag = (tag, klasse, html) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (html != null) e.innerHTML = html; return e; };
const rolig = matchMedia('(prefers-reduced-motion: reduce)');

export function start(o) {
  const app = document.getElementById('app'), scene = app.querySelector('.scene'), kort = app.querySelector('.kort'), q = new URLSearchParams(location.search), innfelt = parent !== window; let synlig = true, del = null, raf = 0, sist = 0, klokke = 0, stegT = 0, frys = null; const lastet = {};
  document.documentElement.classList.toggle('innfelt', innfelt);
  kort.innerHTML = `<div class="rull"><h2 tabindex="-1"></h2><div class="tekst"></div><div class="styr"></div></div><div class="bunn"><div class="prikker" role="group" aria-label="Steg"></div><button type="button" class="knapp ikon" data-forrige aria-label="Forrige" title="Forrige">${ikon('v')}</button><button type="button" class="knapp ikon" data-igjen aria-label="Spill av igjen" title="Spill av igjen">${ikon('igjen')}</button><button type="button" class="knapp hoved" data-neste>Neste</button></div>`;
  const $ = s => kort.querySelector(s), rull = $('.rull'), h2 = $('h2'), tekst = $('.tekst'), styr = $('.styr'), prikker = $('.prikker'), neste = $('[data-neste]'), forrige = $('[data-forrige]'), igjen = $('[data-igjen]');
  const faner = app.querySelector('.seg'); if (faner) { faner.innerHTML = o.deler.map(d => `<button type="button" role="tab" data-del="${d.id}" aria-selected="false">${d.navn}</button>`).join(''); faner.addEventListener('click', e => { const b = e.target.closest('button'); if (b) b.dataset.fra ? gaa(+b.dataset.fra, { hopp: true }) : bytt(b.dataset.del); }); }
  // Har delen kapitler, peker fanene på steg i samme del, og prikkene viser bare kapittelet man er i
  const merkFane = b => { for (const c of faner.children) c.setAttribute('aria-selected', c === b); faner.scrollTo({ left: b.offsetLeft - (faner.clientWidth - b.offsetWidth) / 2, behavior: rolig.matches ? 'auto' : 'smooth' }); };
  const kapittel = n => { const l = del.kapitler; if (!l) return [0, del.steg.length]; let j = l.length - 1; while (l[j].fra > n) j--; if (faner && faner.children[j]?.getAttribute('aria-selected') !== 'true') merkFane(faner.children[j]); return [l[j].fra, l[j + 1]?.fra ?? del.steg.length]; };

  // Kortet dekker litt av scenen. Kameraet sikter på midten av den ledige delen.
  const fri = () => { const W = app.clientWidth, H = app.clientHeight, r = kort.getBoundingClientRect(); return innerWidth <= 700 ? [0, 46, 0, Math.round(H - r.top)] : [Math.round(r.right), 50, 0, 0]; };
  let friNaa = null; const maalFri = straks => { const f = fri(); if (!del || friNaa && f.every((v, i) => Math.abs(v - friNaa[i]) < 2)) return; const fra = friNaa; friNaa = f; if (straks || !fra || rolig.matches) { del.fri(f); be(); } else { const t0 = performance.now(), g = n => { const u = KURVE.myk(klem((n - t0) / 420)); if (friNaa !== f) return; del.fri(f.map((v, i) => fra[i] + (v - fra[i]) * u)); be(); if (u < 1) requestAnimationFrame(g); }; requestAnimationFrame(g); } };
  new ResizeObserver(() => maalFri()).observe(kort); new ResizeObserver(() => { friNaa = null; del?.maal?.(); maalFri(true); be(); }).observe(app);

  // ---- tilstand og kamera ----
  let S = {}, K = {}, spor = [], i = 0, full = [], kam = []; const ctx = { app, scene, get s() { return S; }, get k() { return K; }, rolig, sett, flytt, be, gaa, vis, get steg() { return del.steg[i]; }, get nr() { return i; }, tekst: h => { tekst.innerHTML = h; }, styr: () => byggStyr(del.steg[i]) };
  /** Flytter tall i tilstanden: sett({ spenn: 1 }, 1200) */
  function sett(mal, ms = 0, kurve = 'myk') { const nu = performance.now(); for (const [n, v] of Object.entries(mal)) { spor = spor.filter(p => p.n !== n || p.o !== S); if (!ms || rolig.matches || typeof v !== 'number') S[n] = v; else spor.push({ o: S, n, fra: S[n] ?? v, til: v, t0: nu, ms, f: KURVE[kurve] }); } be(); }
  function flytt(mal, ms = 1500) { const nu = performance.now(); for (const [n, v] of Object.entries(mal)) { spor = spor.filter(p => p.n !== n || p.o !== K); if (!ms || rolig.matches) K[n] = v; else spor.push({ o: K, n, fra: K[n] ?? v, til: v, t0: nu, ms, f: KURVE.myk, log: n === 'd' || n === 'km' }); } be(); }
  function steg(nu) { let mer = false; spor = spor.filter(p => { if (nu < p.t0) { mer = true; return true; } const u = klem((nu - p.t0) / p.ms), k = p.f(u); p.o[p.n] = p.log ? p.fra * (p.til / p.fra) ** k : p.fra + (p.til - p.fra) * k; if (u < 1) { mer = true; return true; } p.ferdig?.(); return false; }); return mer; }
  function tikk(nu) { raf = 0; const dt = Math.min(.1, (nu - (sist || nu)) / 1000); sist = nu; if (!del) return; if (!rolig.matches) klokke += dt; const mer = steg(frys ?? nu); del.tegn(S, klokke, dt, K, i); for (const f of hverRute) f(S); if (synlig && !document.hidden && (mer || !rolig.matches && (del.levende?.(S, i) ?? true))) be(); else sist = 0; }
  function be() { if (!raf && synlig) raf = requestAnimationFrame(tikk); }
  document.addEventListener('visibilitychange', () => !document.hidden && be());
  let hverRute = [];
  function vis(id, straks) { for (const e of scene.children) { const p = e.dataset.lag === id; e.classList.toggle('brått', !!straks); e.classList.toggle('paa', p); } }

  // ---- steg ----
  function gaa(n, { hopp = false, om = false } = {}) {
    const L = del.steg; if (n < 0 || n >= L.length) return; const tilbake = n < i, naer = om || n === i + 1; i = n; const x = L[n], nu = stegT = performance.now(); frys = null; hverRute = []; spor = [];
    if (hopp || !naer) { Object.assign(S, full[n]); if (hopp) Object.assign(K, kam[n]); } else if (om && n) Object.assign(S, full[n - 1]);
    if (naer || om) { const ms = x.ms ?? 1600; for (const [k, v] of Object.entries(x.s || {})) { const [start = 0, varer = ms, kurve = 'myk', fra] = x.spor?.[k] || []; if (fra != null) S[k] = fra; if (typeof v !== 'number' || k === 'scene' || rolig.matches) { S[k] = rolig.matches && x.ro?.[k] != null ? x.ro[k] : v; continue; } if (S[k] === v && fra == null) continue; spor.push({ o: S, n: k, fra: S[k] ?? 0, til: v, t0: nu + start, ms: varer, f: KURVE[kurve] }); } }
    else if (rolig.matches) Object.assign(S, x.ro || {});
    if (!hopp && !om) { const m = kam[n], ms = tilbake ? 900 : x.kms ?? 1700; flytt(m, ms); }
    del.inn?.(x, n, { tilbake, hopp, om, ctx }); x.inn?.(ctx, { tilbake, hopp, om });
    h2.textContent = x.t; tekst.innerHTML = sats((typeof x.p === 'function' ? x.p(ctx) : x.p || '').split('\n').map(p => p.startsWith('<') && !/^<(b|i|small|sup|sub)\b/.test(p) ? p : `<p>${p}</p>`).join('')); byggStyr(x); rull.scrollTop = 0; if (!om) for (const e of rull.children) { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
    forrige.disabled = n === 0; igjen.hidden = !(x.igjen ?? (x.ms > 2200 || !!x.spor)); const siste = n === L.length - 1, d = o.deler.findIndex(v => v.id === del.id), e = o.deler[d + 1]; neste.hidden = siste && !e && !o.slutt; neste.textContent = siste ? e ? e.navn : o.slutt?.t || 'Neste' : x.neste || 'Neste';
    const [fra, til] = kapittel(n); prikker.innerHTML = L.map((v, j) => j < fra || j >= til ? '' : `<button type="button" data-n="${j}" class="${j === n ? 'na' : j < n ? 'sett' : ''}" aria-label="Steg ${j + 1 - fra}: ${v.t}"${j === n ? ' aria-current="step"' : ''} title="${v.t}"><i></i></button>`).join('');
    o.vedSteg?.(ctx, x, n); maalFri(hopp); be();
  }
  function byggStyr(x) { styr.replaceChildren(); for (const d of (typeof x.styr === 'function' ? x.styr(ctx) : x.styr) || []) { const e = STYR[d.type](d); if (e) styr.append(e); } }
  const STYR = {
    // En bryter for hvert valg. sett(v) får verdien.
    valg(d) { const g = lag('div', 'grp'); if (d.navn) g.append(lag('span', '', d.navn)); const a = lag('div', 'alt' + (d.rad ? ' rad' : '')); a.setAttribute('role', 'group'); if (d.navn) a.setAttribute('aria-label', d.navn); let naa = typeof d.verdi === 'function' ? d.verdi(S) : d.verdi; const mal = () => [...a.children].forEach((b, n) => b.setAttribute('aria-pressed', d.alt[n].v === naa)); for (const v of d.alt) { const b = lag('button', '', v.t); b.type = 'button'; b.onclick = () => { naa = v.v; mal(); d.sett(v.v, ctx, v); be(); }; a.append(b); } mal(); g.append(a); return g; },
    knapp(d) { const b = lag('button', 'knapp', d.t); b.type = 'button'; b.onclick = () => { d.gjor(ctx, b); be(); }; return b; },
    spak(d) { const e = lag('div', 'spak'), id = 'sp' + Math.random().toString(36).slice(2, 7); e.innerHTML = `<label for="${id}">${d.navn}</label><output for="${id}"></output><input id="${id}" type="range" min="${d.min}" max="${d.maks}" step="${d.steg || (d.maks - d.min) / 200}">${d.ender ? `<div class="ender"><span>${d.ender[0]}</span><span>${d.ender[1]}</span></div>` : ''}`; const inp = e.querySelector('input'), ut = e.querySelector('output'), v0 = typeof d.verdi === 'function' ? d.verdi(S) : d.verdi ?? S[d.var] ?? d.min; inp.value = v0; const mal = v => { const t = d.vis ? d.vis(v, S) : fmt(v); ut.textContent = t; inp.setAttribute('aria-valuetext', t); }; mal(+v0); inp.oninput = () => { const v = +inp.value; mal(v); if (d.var) { spor = spor.filter(p => p.n !== d.var); S[d.var] = v; } d.sett?.(v, ctx); be(); }; if (d.var && d.folg !== false) hverRute.push(s => { if (document.activeElement !== inp || spor.some(p => p.n === d.var)) { const v = s[d.var]; if (Math.abs(v - inp.value) > 1e-3) { inp.value = v; mal(v); } } }); return e; },
    // Tidsspak med avspilling: { navn, var, fra, til, sek, vis }
    spill(d) { const e = STYR.spak({ ...d, min: d.fra, maks: d.til }); e.classList.add('med'); const b = lag('button', 'knapp'); b.type = 'button'; e.prepend(b); const gar = () => spor.some(p => p.n === d.var), mal = () => { const g = gar(); if (b.dataset.g === String(g)) return; b.dataset.g = g; b.innerHTML = ikon(g ? 'pause' : 'spill'); b.setAttribute('aria-label', g ? 'Pause' : 'Spill av'); }; b.onclick = () => { if (gar()) spor = spor.filter(p => p.n !== d.var); else { const fra = S[d.var] >= d.til - 1e-3 ? d.fra : S[d.var]; spor.push({ o: S, n: d.var, fra, til: d.til, t0: performance.now(), ms: d.sek * 1000 * (d.til - fra) / (d.til - d.fra), f: KURVE.lin }); } mal(); be(); }; mal(); hverRute.push(mal); return e; },
    // Et spørsmål eleven svarer på før forklaringen kommer
    sporsmal(d) { const g = lag('div', 'grp'); if (d.t) g.append(lag('p', '', `<b>${d.t}</b>`)); const a = lag('div', 'alt rad'), sv = lag('p', 'svar'); sv.hidden = true; for (const v of d.alt) { const b = lag('button', '', v.t); b.type = 'button'; b.onclick = () => { for (const [n, c] of [...a.children].entries()) { c.disabled = true; c.classList.toggle('rett', !!d.alt[n].rett); } if (!v.rett) b.classList.add('feil'); sv.hidden = false; sv.classList.toggle('nei', !v.rett); sv.innerHTML = `<b>${v.rett ? 'Ja.' : 'Nei.'}</b> ${v.svar || d.svar || ''}`; d.etter?.(ctx, !!v.rett, v); maalFri(); sv.scrollIntoView({ block: 'nearest', behavior: rolig.matches ? 'auto' : 'smooth' }); be(); }; a.append(b); } g.append(a, sv); return g; },
    html(d) { const e = lag('div', d.klasse || '', sats(d.html)); d.koble?.(e, ctx); if (d.hver) hverRute.push(s => d.hver(e, s)); return e; },
  };
  neste.onclick = () => { if (i < del.steg.length - 1) gaa(i + 1); else { const e = o.deler[o.deler.findIndex(v => v.id === del.id) + 1]; if (e) bytt(e.id); else o.slutt?.gjor?.(ctx); } }; forrige.onclick = () => gaa(i - 1); igjen.onclick = () => gaa(i, { om: true }); prikker.onclick = e => { const b = e.target.closest('button'); if (b) gaa(+b.dataset.n); };
  addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]') || e.target.closest?.('input,[role=application]')) return; if (e.key === 'ArrowRight' && !neste.hidden) { e.preventDefault(); neste.click(); } else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); gaa(i - 1); } });

  // ---- deler ----
  async function bytt(id, n = 0) {
    const d = o.deler.find(v => v.id === id) || o.deler[0]; { const b = faner && [...faner.children].find(b => b.dataset.del === d.id); if (b) merkFane(b); } app.dataset.del = d.id; const vente = setTimeout(() => { if (!app.querySelector('.venter')) app.append(lag('p', 'venter', 'Laster …')); }, 250);
    try { const ny = lastet[d.id] ??= await d.last(ctx); if (app.dataset.del !== d.id) return; del?.ut?.(); ny.id = d.id; del = ny; S = { ...ny.s0 }; K = { ...ny.k0 }; full = []; kam = []; let s = { ...ny.s0 }, k = { ...ny.k0 }; for (const x of ny.steg) { s = { ...s, ...x.s }; k = { ...k, ...x.k }; full.push(s); kam.push(k); } ny.apne?.(); if (faner && ny.kapitler) faner.innerHTML = ny.kapitler.map(k => `<button type="button" role="tab" data-fra="${k.fra}" aria-selected="false">${k.navn}</button>`).join(''); friNaa = null; i = 0; gaa(klem(n, 0, ny.steg.length - 1), { hopp: true }); maalFri(true); app.dataset.klar = d.id; }
    catch (e) { console.error(e); kort.querySelector('.tekst').innerHTML = '<p>Animasjonen kunne ikke lastes. Prøv å laste siden på nytt.</p>'; } finally { clearTimeout(vente); app.querySelector('.venter')?.remove(); }
  }
  // ---- knapper øverst, tema og vertssiden ----
  const v = app.querySelector('.verktoy'); if (v) { v.innerHTML = `<button type="button" class="rund" id="lys" aria-label="Mørk modus" title="Mørk modus">${ikon('lys')}</button><button type="button" class="rund" id="full" aria-label="Fullskjerm" title="Fullskjerm">${ikon('full')}</button><button type="button" class="rund kilder" id="kilder" aria-label="Kilder og modell" title="Kilder og modell">i</button>`; const om = document.getElementById('om'); v.querySelector('#kilder').onclick = () => om.showModal(); om?.querySelector('[data-lukk]')?.addEventListener('click', () => om.close()); om?.addEventListener('click', e => { if (e.target === om) om.close(); }); v.querySelector('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); if (!document.fullscreenEnabled) v.querySelector('#full').hidden = true; v.querySelector('#lys').onclick = () => { const m = document.documentElement.dataset.theme !== 'dark'; document.documentElement.dataset.theme = m ? 'dark' : 'light'; try { localStorage.setItem('geoDarkMode', m ? '1' : '0'); } catch {} }; }
  addEventListener('message', e => { if (e.origin !== location.origin || e.source !== parent || e.data?.type !== 'trinn-host') return; document.documentElement.dataset.theme = e.data.dark ? 'dark' : 'light'; synlig = e.data.visible !== false; if (synlig) { sist = 0; be(); } if (e.data.del && e.data.del !== del?.id) bytt(e.data.del); });
  if (innfelt) parent.postMessage({ type: 'trinn-klar' }, location.origin);
  window.trinn = { gaa, bytt, ctx, get del() { return del; }, get i() { return i; }, ferdig: () => { const nu = performance.now() + 1e7; steg(nu); be(); }, frys: ms => { frys = stegT + ms; be(); } };
  bytt(q.get('del') || o.deler[0].id, (+q.get('steg') || 1) - 1); return ctx;
}
/** Sjekker om nettleseren kan vise 3D. */
export const kan3d = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
