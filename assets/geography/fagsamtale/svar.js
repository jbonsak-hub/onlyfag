/* Svartypene. Hvert steg har felt() (det som vises under spørsmålet), knapp() (hovedknappen), poeng() og eventuelt klikk(p) i kartet.
   forklar  si det høyt, og sammenlign med punktene   valg   flervalg            klikk   finn stedet i kartet
   tegn     tegn en strek i kartet                    rekke  sett i rekkefølge   par     sett navn på bokstavene i kartet   anslag  dra til et tall */
import { h } from '../geokampen/felles.js?v=4';
import { km, vek } from '../geokampen/klode.js?v=6';
import { last } from './kart.js?v=3';
const stokk = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, tall = n => n.toLocaleString('nb-NO').replace(/\s/g, '\u00a0');
const knapp = (t, f, k = 'hoved', av) => h('button', { type: 'button', class: k.includes('lenke') ? k : 'knapp ' + k, disabled: av, on: { click: f } }, t);
const dom = (ok, t) => h('b', { class: 'dom ' + (ok ? 'god' : 'bom') }, t), avsnitt = t => t == null ? [] : (Array.isArray(t) ? t : [t]).map(x => h('p', {}, x));
const kmTekst = d => d < 10 ? (Math.round(d * 10) / 10).toLocaleString('nb-NO') + ' km' : tall(d > 300 ? Math.round(d / 50) * 50 : Math.round(d)) + ' km';

const typer = {
  forklar(st, v) {
    const q = st.q, boks = h('div'), kryss = []; let ord = false;
    return {
      felt: () => boks, poeng: () => kryss.filter(k => k.checked).length / kryss.length,
      ekstra: () => q.ord && !ord ? [knapp('Stikkord', () => { ord = true; boks.append(h('ul', { class: 'ord' }, ...stokk(q.ord).map(o => h('li', {}, o)))); v.oppdater(); }, 'lenke')] : [],
      knapp: () => knapp('Vis svar', () => { const r = q.svar.map(t => { const k = h('input', { type: 'checkbox', on: { change: () => v.oppdater() } }); kryss.push(k); return h('li', {}, h('label', {}, k, h('span', {}, t))); }); boks.append(st.svarEl = h('div', { class: 'svar' }, h('small', {}, 'Kryss av for det du fikk med.'), h('ul', { class: 'punkter' }, ...r), ...avsnitt(q.mer))); v.ferdig(st); }),
    };
  },
  valg(st, v) {
    const q = st.q, alt = q.fast ? q.alt.map((t, i) => [t, i]) : stokk(q.alt.map((t, i) => [t, i])), rett = q.rett ?? 0; let ok = false; const boks = h('div', {}), kn = alt.map(([t, i], n) => h('button', { type: 'button', class: 'valg', on: { click: () => velg(i) } }, h('kbd', {}, n + 1), h('span', {}, t))), liste = h('div', { class: q.alt.every(t => t.length < 3) ? 'valgene korte' : 'valgene' }, ...kn);
    const velg = i => { ok = i === rett; alt.forEach(([, j], n) => { kn[n].disabled = true; if (j === rett) kn[n].classList.add('rett'); else if (j === i) kn[n].classList.add('feil'); }); liste.classList.add('ferdig'); boks.append(st.svarEl = h('div', { class: 'svar', style: 'margin-top:12px' }, ...avsnitt(q.svar))); v.ferdig(st); }; boks.append(liste);
    return { felt: () => boks, poeng: () => +ok };
  },
  klikk(st, v) {
    const q = st.q, boks = h('div'), melding = h('p', { role: 'status' }); let p = null, forsok = 0, poeng = 0, funnet = null; boks.append(melding);
    const svar = async () => {
      const t = await treff(q.mal, p, v.kart); forsok++;
      if (t.ok || forsok > 1) {
        poeng = t.ok ? forsok === 1 ? 1 : .6 : 0; funnet = t.ok ? t.sone : null; melding.remove(); const vid = q.videre?.(funnet || t.sone, t.ok), sv = typeof q.svar === 'function' ? q.svar(funnet || t.sone, t.ok) : q.svar;
        boks.append(st.svarEl = h('div', { class: 'svar' }, dom(t.ok, t.ok ? q.riktig?.(funnet) || 'Riktig' : 'Ikke her'), ...avsnitt(sv)));
        st.egne = t.ok ? [{ p: [p.lat, p.lon], type: 'nål', farge: '#2e9e6b' }] : [{ p: [p.lat, p.lon], type: 'prikk', farge: '#d2453f' }]; if (vid) { v.videre(st, vid); if (!q.fasit?.se) st.q = { ...q, fasit: { ...q.fasit, ...vid.fasit, se: { p: vid.p, km: vid.km } } }; } v.ferdig(st);
      } else { melding.className = 'dom bom'; melding.textContent = t.tekst || 'Ikke her. Prøv en gang til.'; st.egne = [{ p: [p.lat, p.lon], type: 'prikk', farge: '#d2453f' }]; p = null; v.tegn(); v.oppdater(); v.rull(melding); }
    };
    return { velger: true, felt: () => boks, poeng: () => poeng, knapp: () => knapp(p ? 'Svar' : 'Klikk i kartet', svar, 'hoved', !p), klikk: q2 => { p = q2; st.egne = [{ p: [p.lat, p.lon], type: 'nål', farge: '#2f86dd' }]; melding.textContent = ''; v.tegn(); v.oppdater(); } };
  },
  tegn(st, v) {
    const q = st.q, boks = h('div'); let poeng = 0; st.flytter = false;
    return {
      tegner: true, felt: () => boks, poeng: () => poeng,
      ekstra: () => [knapp(st.flytter ? 'Tegn' : 'Flytt kartet', () => { st.flytter = !st.flytter; const f = document.getElementById('tegneflate'); f.hidden = st.flytter; v.oppdater(); }, 'lenke')],
      knapp: () => knapp(st.strek ? 'Svar' : 'Tegn i kartet', async () => {
        const L = await fasitlinje(q.linje, v.kart), d = avvik(st.strek, L), krav = Math.max(q.km, .07 * (q.se?.km || v.na.s.km || 0)), ok = d.snitt < krav && d.dekket > .5; poeng = ok ? 1 : d.snitt < krav * 2 ? .5 : 0; // streken vurderes etter hvor stort utsnittet er
        boks.append(st.svarEl = h('div', { class: 'svar' }, dom(poeng > 0, ok ? 'Godt truffet' : poeng ? 'Nesten' : 'Et stykke unna'), h('p', {}, `Streken din ligger i snitt ${kmTekst(d.snitt)} fra ${q.hva}.` + (d.dekket < .5 && d.snitt < krav * 2 ? ' Den dekker bare en del av linja.' : '')), ...avsnitt(q.svar))); v.ferdig(st);
      }, 'hoved', !st.strek),
    };
  },
  rekke(st, v) {
    const q = st.q, ledd = stokk(q.ledd.map((t, i) => ({ ...(typeof t === 'string' ? { t } : t), i }))), boks = h('div'), valgt = []; let poeng = 0;
    const B = ledd.map(l => h('button', { type: 'button', class: 'brikke', on: { click: () => { const i = valgt.indexOf(l); if (i >= 0) valgt.splice(i); else valgt.push(l); merk(); v.oppdater(); } } }, l.t)), merk = () => B.forEach((b, i) => { const n = valgt.indexOf(ledd[i]); n >= 0 ? b.dataset.nr = n + 1 : delete b.dataset.nr; b.classList.toggle('valgt', n >= 0); });
    boks.append(h('div', { class: 'brikker' }, ...B)); if (q.ledd[0].p) st.q = { ...q, merk: [...(q.merk || []), ...q.ledd.map(l => ({ p: l.p, navn: l.t }))] };
    return { felt: () => boks, poeng: () => poeng, knapp: () => knapp('Svar', () => { const n = valgt.filter((l, i) => l.i === i).length; poeng = n === ledd.length ? 1 : n / ledd.length * .7; valgt.forEach((l, i) => { const b = B[ledd.indexOf(l)]; b.classList.remove('valgt'); b.classList.add(l.i === i ? 'rett' : 'feil'); b.dataset.nr = l.i + 1; }); B.forEach(b => b.disabled = true); boks.firstChild.replaceChildren(...[...B].sort((a, b) => a.dataset.nr - b.dataset.nr)); boks.append(st.svarEl = h('div', { class: 'svar', style: 'margin-top:12px' }, dom(poeng === 1, poeng === 1 ? 'Riktig' : 'Riktig rekkefølge står her'), ...avsnitt(q.svar))); v.ferdig(st); }, 'hoved', valgt.length < ledd.length) };
  },
  par(st, v) {
    const q = st.q, bok = 'ABCDEF', brikker = stokk([...q.par.map(p => p.svar), ...(q.ekstra || [])]), plass = q.par.map(() => null), boks = h('div', { class: 'steg' }), pool = h('div', { class: 'brikker' }), liste = h('ul', { class: 'par' }); let valgt = null, poeng = 0, ferdig = false;
    st.q = { ...q, merk: [...(q.merk || []), ...q.par.map((p, i) => ({ p: p.p, b: bok[i] }))] };
    const legg = (b, i) => { const g = plass.indexOf(b); if (g >= 0) plass[g] = null; if (i != null) plass[i] = b; valgt = null; tegn(); v.oppdater(); };
    const dra = b => e => {
      if (e.button || ferdig) return; const x0 = e.clientX, y0 = e.clientY; let gjenferd = null; const over = q => document.elementsFromPoint(q.clientX, q.clientY).find(n => n.classList?.contains('plass'));
      const flytt = q => { if (!gjenferd) { if (Math.hypot(q.clientX - x0, q.clientY - y0) < 7) return; gjenferd = h('div', { class: 'brikke drar' }, b); document.body.append(gjenferd); } gjenferd.style.left = q.clientX - gjenferd.offsetWidth / 2 + 'px'; gjenferd.style.top = q.clientY - 22 + 'px'; for (const p of liste.querySelectorAll('.plass')) p.classList.toggle('over', p === over(q)); };
      const slutt = q => { removeEventListener('pointermove', flytt); removeEventListener('pointerup', slutt); removeEventListener('pointercancel', slutt); if (gjenferd) { gjenferd.remove(); const p = over(q); if (p) legg(b, +p.dataset.i); else tegn(); hopp = true; setTimeout(() => hopp = false, 60); } }; addEventListener('pointermove', flytt); addEventListener('pointerup', slutt); addEventListener('pointercancel', slutt);
    }; let hopp = false;
    const tegn = () => {
      pool.replaceChildren(...brikker.filter(b => !plass.includes(b)).map(b => h('button', { type: 'button', class: 'brikke' + (b === valgt ? ' valgt' : ''), disabled: ferdig, 'aria-pressed': String(b === valgt), on: { pointerdown: dra(b), click: () => { if (hopp) return; const tomme = plass.map((x, i) => x == null ? i : -1).filter(i => i >= 0); if (valgt === b) { valgt = null; tegn(); } else if (tomme.length === 1) legg(b, tomme[0]); else { valgt = b; tegn(); } } } }, b))); pool.hidden = ferdig || !pool.children.length;
      liste.replaceChildren(...q.par.map((p, i) => { const b = plass[i], ok = b === p.svar; return h('li', {}, h('span', { class: 'bok' }, bok[i]), h('button', { type: 'button', class: 'plass' + (b ? ' full' : '') + (ferdig ? ok ? ' rett' : ' feil' : ''), 'data-i': i, disabled: ferdig, 'aria-label': `${bok[i]}: ${b || 'tom'}`, on: { pointerdown: b ? dra(b) : () => {}, click: () => { if (hopp) return; if (valgt) legg(valgt, i); else if (b) legg(b, null); } } }, b || '\u00a0', ferdig && !ok ? h('small', {}, p.svar) : null)); }));
    };
    tegn(); boks.append(liste, pool);
    return { felt: () => boks, poeng: () => poeng, knapp: () => knapp('Svar', () => { ferdig = true; const n = plass.filter((b, i) => b === q.par[i].svar).length; poeng = n / plass.length; tegn(); boks.append(st.svarEl = h('div', { class: 'svar' }, dom(poeng === 1, poeng === 1 ? 'Riktig' : `${n} av ${plass.length} riktige`), ...avsnitt(q.svar))); v.ferdig(st); }, 'hoved', plass.includes(null)) };
  },
  anslag(st, v) {
    const q = st.q, boks = h('div', { class: 'anslag' }), ut = h('output', {}, '?'); let rort = false, poeng = 0; const f = h('input', { type: 'range', min: q.min, max: q.max, step: q.steg || 1, value: q.start ?? (q.min + q.max) / 2, 'aria-label': 'Anslag', on: { input: () => { ut.textContent = `${tall(+f.value)} ${q.enhet}`; if (!rort) { rort = true; v.oppdater(); } } } });
    boks.append(ut, f, h('div', {}, h('span', {}, `${tall(q.min)} ${q.enhet}`), h('span', {}, `${tall(q.max)} ${q.enhet}`)));
    return { felt: () => boks, poeng: () => poeng, knapp: () => knapp(rort ? 'Svar' : 'Dra i linja', () => {
      f.disabled = true; const d = Math.abs(f.value - q.riktig), s = q.slakk ?? (q.max - q.min) * .1; poeng = d <= s ? 1 : d <= s * 2.5 ? .5 : 0; const x = (q.riktig - q.min) / (q.max - q.min) * 100;
      boks.lastChild.replaceWith(h('div', { class: 'strekk' }, h('i', { style: `left:calc(8px + (100% - 16px)*${x / 100})` }), h('span', { style: `left:${Math.max(16, Math.min(84, x))}%` }, `${tall(q.riktig)} ${q.enhet}`))); boks.append(st.svarEl = h('div', { class: 'svar', style: 'display:flex;flex-direction:column;justify-content:start' }, dom(poeng > 0, poeng === 1 ? 'Godt anslag' : poeng ? 'Ikke så langt unna' : 'Langt unna'), ...avsnitt(q.svar).map(p => (p.style.cssText = 'color:var(--blekk)', p)))); v.ferdig(st);
    }, 'hoved', !rort) };
  },
};
export function lagSteg(q, v) { const st = { q, ferdig: false }; const t = typer[q.t || 'forklar'](st, v); return Object.assign(st, t); }

// ---- måling i kartet ----
const rad = Math.PI / 180, tilLinje = (p, a, b) => { // avstand i km fra p til linjestykket a–b, regnet på et plan rundt p
  const k = Math.cos(p.lat * rad), f = q => [((q.lon - p.lon + 540) % 360 - 180) * k * 111.2, (q.lat - p.lat) * 111.2], [x, y] = f(a), [u, w] = f(b), dx = u - x, dy = w - y, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, -(x * dx + y * dy) / l)) : 0; return Math.hypot(x + t * dx, y + t * dy); };
const langs = (p, L) => { let m = Infinity; for (let i = 1; i < L.length; i++) m = Math.min(m, tilLinje(p, L[i - 1], L[i])); return L.length === 1 ? km(p, L[0]) : m; }, ll = L => L.map(([lat, lon]) => ({ lat, lon })), inni = (r, x, y) => { let p = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) p = !p; return p; };
// Forklarer hva slags plategrense eleven klikket på, så et feil klikk også lærer bort noe.
async function hvaErHer(p, slakk) {
  let best = [Infinity, null]; for (const g of await last.plater()) for (const s of g.linjer) { const l = s.ll; if (vek(p.lon, p.lat).reduce((a, x, i) => a + (x - s.c[i]) ** 2, 0) > (s.r + .1) ** 2) continue; for (let i = 2; i < l.length; i += 2) { const d = tilLinje(p, { lon: l[i - 2], lat: l[i - 1] }, { lon: l[i], lat: l[i + 1] }); if (d < best[0]) best = [d, g.type]; } }
  return best[0] > Math.max(220, slakk) ? 'Her er det ingen plategrense i nærheten. Prøv en gang til.' : { spredning: 'Her går platene fra hverandre.', glide: 'Her glir platene sidelengs forbi hverandre.', kollisjon: 'Her går platene mot hverandre.' }[best[1]] + ' Prøv en gang til.';
}
/* mal: { test: (p, { slakk, kart }) => ({ ok, sone, tekst }) }, { p: [[lat, lon], …], km }, { l: [[lat, lon], …], km }, { f: 'felt-donau' }, { soner: [{ id, l: [[lat, lon], …] }], km } eller { grense: ['kollisjon'], km } */
export async function treff(m, p, kart) {
  const slakk = kart ? 13 * 6371 / kart.R : 0, nær = Math.max(m.km || 0, slakk);
  if (m.test) return m.test(p, { slakk, kart });
  if (m.f) { const f = (await last.flater())[m.f], ok = f.s.some(P => inni(P[0].ll, p.lon, p.lat) && !P.slice(1).some(r => inni(r.ll, p.lon, p.lat))); return { ok, tekst: m.nei }; }
  if (m.soner) { const D = m.soner.map(s => [langs(p, ll(s.l)), s]).sort((a, b) => a[0] - b[0]), [d, sone] = D[0], ok = d <= Math.max(sone.nar || nær, slakk); return { ok, sone, tekst: ok ? null : (m.hva && await hvaErHer(p, slakk)) || m.nei }; }
  if (m.grense) { const naermest = () => m.soner?.map(s => [langs(p, ll(s.l)), s]).sort((a, b) => a[0] - b[0])[0][1]; const G = (await last.plater()).filter(g => m.grense.includes(g.type)); let d = Infinity; for (const g of G) for (const s of g.linjer) { const l = s.ll; if (vek(p.lon, p.lat).reduce((a, x, i) => a + (x - s.c[i]) ** 2, 0) > (s.r + .1) ** 2) continue; for (let i = 2; i < l.length; i += 2) d = Math.min(d, tilLinje(p, { lon: l[i - 2], lat: l[i - 1] }, { lon: l[i], lat: l[i + 1] })); } return { ok: d <= nær, sone: naermest(), tekst: d <= nær ? null : await hvaErHer(p, slakk) || m.nei }; }
  const d = m.l ? langs(p, ll(m.l)) : Math.min(...m.p.map(([lat, lon, k]) => km(p, { lat, lon }) - (k ? k - (m.km || 0) : 0))); return { ok: d <= nær, tekst: m.nei, km: d };
}
export async function fasitlinje(l) {
  if (l.f) { const s = (await last.flater())[l.f].s[0].ll, o = []; for (let i = 0; i < s.length; i += 2) o.push({ lon: s[i], lat: s[i + 1] }); return [o]; }
  if (l.l) return [ll(l.l)]; const [s, v, n, e] = l.boks, ut = []; for (const g of await last.plater()) if (l.grense.includes(g.type)) for (const q of g.linjer) { let b = []; for (let i = 0; i < q.ll.length; i += 2) { const lon = (q.ll[i] + 540) % 360 - 180, lat = q.ll[i + 1]; if (lat >= s && lat <= n && lon >= v && lon <= e) b.push({ lon, lat }); else { if (b.length > 1) ut.push(b); b = []; } } if (b.length > 1) ut.push(b); } return ut;
}
export function avvik(strek, L) {
  const jevn = []; let sum = 0; for (let i = 1; i < strek.length; i++) sum += km(strek[i - 1], strek[i]); const steg = sum / 60; let r = 0; jevn.push(strek[0]); for (let i = 1; i < strek.length; i++) { r += km(strek[i - 1], strek[i]); if (r >= steg) { jevn.push(strek[i]); r = 0; } }
  // En strek som fortsetter forbi enden av linja, trekker ikke ned.
  const ender = L.flatMap(l => [l[0], l.at(-1)]), inne = jevn.filter(p => { const a = Math.min(...L.map(l => langs(p, l))); return !ender.some(e => km(p, e) < a * 1.001 + .001); }), maal = inne.length > jevn.length * .6 ? inne : jevn, snitt = maal.reduce((a, p) => a + Math.min(...L.map(l => langs(p, l))), 0) / maal.length; let tot = 0, dek = 0; const naer = Math.max(snitt * 2.5, sum * .06); for (const l of L) for (let i = 1; i < l.length; i++) { const w = km(l[i - 1], l[i]); tot += w; if (langs(l[i], jevn) < naer) dek += w; } return { snitt, dekket: tot ? dek / tot : 0 };
}
