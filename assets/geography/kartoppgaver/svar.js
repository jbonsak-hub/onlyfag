// Svartypene i oppgavene: valg, tekst, brøk, brikker som dras på plass, og klikk i kartet.
import { el, hentHoyder, hoydeVed, klem, lengdetekst, plasser, plassI, tall } from './kart.js?v=k9';

const stokk = liste => {
  const kopi = [...liste];
  for (let i = kopi.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [kopi[i], kopi[j]] = [kopi[j], kopi[i]]; }
  return kopi;
};
export const tynn = tekst => tekst.replace(/(\d) (?=\d{3}\b)/g, '$1\u202f');

// ── Klikk i kartet ──────────────────────────────────────────────────────────
const inni = ([x, y], flate) => {
  let ja = false;
  for (let i = 0, j = flate.length - 1; i < flate.length; j = i++) {
    const [a, b] = flate[i], [c, d] = flate[j];
    if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) ja = !ja;
  }
  return ja;
};
function naermest(p, linje, forhold) {
  let best = null, min = Infinity;
  for (let i = 1; i < linje.length; i++) {
    const [a, b] = [linje[i - 1], linje[i]], dx = b[0] - a[0], dy = (b[1] - a[1]) / forhold;
    const t = klem(((p[0] - a[0]) * dx + (p[1] - a[1]) / forhold * dy) / (dx * dx + dy * dy || 1), 0, 1);
    const q = [a[0] + dx * t, a[1] + (b[1] - a[1]) * t], d = Math.hypot(p[0] - q[0], (p[1] - q[1]) / forhold);
    if (d < min) { min = d; best = q; }
  }
  return best;
}
function avstandTil(rute, p, mal, kart) {
  if (mal.ved) return mal.ved(p, rute, kart) ? 0 : Infinity; // leser de samme tallene som kartet viser
  if (mal.hoyde) { const h = rute.H ? hoydeVed(rute.H, ...p) : Infinity; return h >= mal.hoyde[0] && h <= mal.hoyde[1] ? 0 : Infinity; }
  if (mal.x) return rute.iX(mal.x, p) ? 0 : Infinity;
  if (mal.punkt) return rute.avstand(p, mal.punkt);
  if (mal.sirkel) return Math.max(0, rute.avstand(p, mal.sirkel) - rute.avstand(mal.sirkel, [mal.sirkel[0] + mal.sirkel[2], mal.sirkel[1]]));
  if (mal.flate) return inni(p, mal.flate) ? 0 : rute.avstand(p, naermest(p, [...mal.flate, mal.flate[0]], rute.forhold));
  const linjer = mal.grense
    ? rute.data.grenser.filter(([type, , pts]) => mal.grense.includes(type) && (!mal.boks || pts.some(([u, v]) => u >= mal.boks[0] && v >= mal.boks[1] && u <= mal.boks[2] && v <= mal.boks[3]))).map(g => g[2])
    : [mal.linje];
  return Math.min(...linjer.filter(l => l.length > 1).map(l => rute.avstand(p, naermest(p, l, rute.forhold))));
}

function pekSvar({ part, state, kart, endret, igjen }) {
  // ogsa: steder som er like riktige, men fortjener en egen kommentar. Tekster kan være funksjoner av stedet.
  const { mal, innen = 0, navn, tips = [], ogsa = [], hoyder, bom = 'Flytt merket og prøv igjen.' } = part.pek;
  const merke = el('span', { class: 'kart-merke', 'aria-hidden': 'true' });
  const ventet = new Set(); let resultat;
  const maal = Array.isArray(mal) ? mal : [mal], vann = maal.some(m => m.hoyde); // vann: svaret avhenger av hvor høyt stedet ligger
  const vurder = () => {
    if (!state.pek) return;
    const rute = kart.ruter[state.pek.r], p = state.pek.p;
    if (!rute.data || kart.vaer && !kart.vaer.d || hoyder && !rute.hoyder || vann && !rute.H) {
      resultat = { ok: false, tekst: 'Kartet lastes …' };
      if (!ventet.has(rute)) { // Svaret rettes når kartet er på plass, også når eleven kommer tilbake til oppgaven
        ventet.add(rute);
        Promise.all([rute.info, kart.vaer?.klar, (hoyder || vann) && hentHoyder(rute.id)]).then(([, , H]) => { if (H) { rute.H ??= H; rute.hoyder ??= H; } if (merke.isConnected) igjen(); }, () => {});
      }
      return;
    }
    const til = m => avstandTil(rute, p, m, kart), her = liste => { const t = liste.find(t => til(t) === 0); return t && (typeof t.tekst === 'function' ? t.tekst(p, rute, kart) : t.tekst); };
    const d = Math.min(...maal.filter(m => (m.r ?? 0) === state.pek.r).map(til)), ekstra = her(ogsa);
    resultat = ekstra ? { ok: true, tekst: 'Riktig. ' + ekstra } : d <= innen ? { ok: true, tekst: 'Riktig.' } : { ok: false, tekst: (her(tips) ?? (navn && Number.isFinite(d) ? 'Merket ligger ' + lengdetekst(d) + ' fra ' + navn + '.' : 'Ikke her.')) + ' ' + bom };
  };
  const vis = () => {
    if (!state.pek) return;
    const rute = kart.ruter[state.pek.r];
    if (merke.parentNode !== rute.lag) { rute.lag.append(merke); kart.svarnoder.push(merke); }
    plasser(merke, state.pek.p);
  };
  kart.klikk = (rute, p) => { state.pek = { r: rute.indeks, p }; vis(); endret(); };
  kart.ruter.forEach(rute => { rute.tastatur(); rute.rot.classList.add('kan-pekes'); });
  if (hoyder) kart.ruter.forEach(rute => hentHoyder(rute.id).then(H => { rute.hoyder = H; }, () => {}));
  vis();
  return {
    node: null,
    klar: () => Boolean(state.pek),
    vent: 'Klikk i ' + (kart.flatenavn ?? 'kartet') + '.',
    riktig: () => { vurder(); return Boolean(resultat?.ok); },
    tekst: () => { vurder(); return resultat?.tekst; },
    tegn(sjekket) {
      vurder();
      merke.classList.toggle('riktig', sjekket && Boolean(resultat?.ok)); merke.classList.toggle('feil', sjekket && !resultat?.ok);
    },
  };
}

// ── Brikker som dras eller velges ───────────────────────────────────────────
function brikkeSvar({ state, endret, brikker, mal, fasit, gjenbruk = false, bygg }) {
  state.plass ??= Array(mal.length).fill(null);
  state.rekkefolge ??= stokk(brikker.map((_, i) => i));
  let valgt = null, flytter = null;
  const bank = el('div', { class: 'svar-brikker', role: 'group', 'aria-label': 'Brikker' });
  const maalnoder = [];

  const sett = (brikke, m) => {
    if (!gjenbruk) state.plass = state.plass.map(b => b === brikke ? null : b);
    if (m !== null) state.plass[m] = brikke;
    valgt = null; endret();
  };
  const trykkMaal = m => {
    if (valgt !== null) sett(valgt, m);
    else if (state.plass[m] !== null) { const b = state.plass[m]; state.plass[m] = null; valgt = b; endret(); }
  };
  const treffer = e => document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest('[data-mal]')).find(Boolean);

  function startDrag(e, node, brikke, fra) {
    if (e.button) return;
    const start = [e.clientX, e.clientY]; let skygge = null, over = null;
    const flytt = h => {
      if (!skygge) {
        if (Math.hypot(h.clientX - start[0], h.clientY - start[1]) < 6) return;
        skygge = el('span', { class: 'svar-skygge' }, tynn(brikker[brikke])); node.closest('.geo-landforms, body').append(skygge); node.classList.add('dras');
      }
      h.preventDefault();
      skygge.style.left = h.clientX + 'px'; skygge.style.top = h.clientY + 'px';
      const ny = treffer(h);
      if (ny !== over) { over?.classList.remove('over'); ny?.classList.add('over'); over = ny; }
    };
    const slutt = h => {
      removeEventListener('pointermove', flytt); removeEventListener('pointerup', slutt); removeEventListener('pointercancel', slutt);
      if (!skygge) return;
      skygge.remove(); node.classList.remove('dras'); over?.classList.remove('over');
      flytter = brikke; setTimeout(() => { flytter = null; });
      if (h.type === 'pointerup' && over) sett(brikke, Number(over.dataset.mal));
      else if (h.type === 'pointerup' && fra !== null) { state.plass[fra] = null; endret(); }
    };
    addEventListener('pointermove', flytt, { passive: false }); addEventListener('pointerup', slutt); addEventListener('pointercancel', slutt);
  }

  mal.forEach((m, i) => {
    const node = el('button', { type: 'button', class: 'svar-mal', 'data-mal': i });
    node.addEventListener('click', () => { if (flytter === null) trykkMaal(i); });
    node.addEventListener('pointerdown', e => { e.stopPropagation(); if (state.plass[i] !== null) startDrag(e, node, state.plass[i], i); });
    maalnoder.push(node);
  });
  const node = bygg(bank, maalnoder);

  function tegn(sjekket) {
    const fokus = document.activeElement?.closest?.('.svar-brikker') === bank ? document.activeElement.dataset.brikke : null;
    bank.replaceChildren(...state.rekkefolge.filter(b => gjenbruk || !state.plass.includes(b)).map(b => {
      const knapp = el('button', { type: 'button', class: 'svar-brikke', 'data-brikke': b, 'aria-pressed': String(valgt === b) }, tynn(brikker[b]));
      knapp.addEventListener('click', () => { if (flytter !== null) return; valgt = valgt === b ? null : b; tegn(sjekket); });
      knapp.addEventListener('pointerdown', e => startDrag(e, knapp, b, null));
      return knapp;
    }));
    bank.hidden = !bank.childElementCount;
    if (fokus) bank.querySelector(`[data-brikke="${fokus}"]`)?.focus({ preventScroll: true });
    maalnoder.forEach((n, i) => {
      const b = state.plass[i], navn = mal[i].navn ?? '', ok = fasit[i] === b;
      const innhold = el('span', { class: 'svar-innhold' }, b === null ? '' : tynn(brikker[b]));
      n.replaceChildren(...(navn ? [el('b', {}, navn)] : []), innhold);
      n.classList.toggle('fylt', b !== null); n.classList.toggle('venter', valgt !== null);
      n.classList.toggle('riktig', sjekket && b !== null && ok); n.classList.toggle('feil', sjekket && b !== null && !ok);
      n.setAttribute('aria-label', (mal[i].tekst ?? 'Plass ' + (navn || i + 1)) + ': ' + (b === null ? 'tom' : brikker[b]) + (sjekket && b !== null ? ok ? ', riktig' : ', feil' : ''));
    });
  }
  const antall = () => state.plass.filter((b, i) => b === fasit[i]).length;
  return {
    node, tegn,
    klar: () => !state.plass.includes(null),
    riktig: () => antall() === mal.length,
    tekst: () => antall() === mal.length ? 'Riktig.' : antall() + ' av ' + mal.length + ' riktige.',
    visFasit: () => { state.plass = [...fasit]; valgt = null; },
  };
}

function plasserSvar(inn) {
  const { brikker, mal } = inn.part.plasser, { kart } = inn;
  return brikkeSvar({
    ...inn, brikker, mal, fasit: mal.map((_, i) => i),
    bygg: (bank, noder) => {
      noder.forEach((node, i) => {
        const m = mal[i];
        node.classList.add(m.pos ? 'paa-punkt' : m.profil !== undefined ? 'paa-profil' : 'paa-rute');
        if (m.pos) { const pos = plassI(kart, node, m.pos); if (m.venstre ?? pos[0] > 72) node.classList.add('mot-venstre'); }
        (m.profil !== undefined ? kart.snittnoder[m.profil] : m.pos ? kart.ruter[m.r ?? 0].lag : kart.ruter[m.r].rot).append(node);
        kart.svarnoder.push(node);
        if (kart.ruter[m.r ?? 0]?.erFoto) kart.ruter[m.r ?? 0].rot.dataset.mal = i; // hele bildet tar imot brikken
      });
      return bank;
    },
  });
}

function matcheSvar(inn) {
  const { items, options, headers, correct } = inn.part.matching;
  return brikkeSvar({
    ...inn, brikker: options, fasit: correct, gjenbruk: new Set(correct).size < correct.length,
    mal: items.map(item => ({ tekst: typeof item === 'string' ? item : item.label })),
    bygg: (bank, noder) => {
      const tabell = headers
        ? el('table', { class: 'land-practice-match-table' }, el('thead', {}, el('tr', {}, ...headers.map(h => el('th', { scope: 'col' }, h)))),
          el('tbody', {}, ...items.map((item, i) => el('tr', { class: 'land-practice-match' }, el('th', { scope: 'row' }, item), el('td', {}, noder[i])))))
        : el('div', { class: 'land-practice-matches' }, ...items.map((item, i) => el('div', { class: 'land-practice-match' },
          item.figure && inn.figur(item.figure), el('span', { class: 'svar-navn' }, item.label ?? item), noder[i])));
      return el('div', { class: 'svar-matche' }, bank, tabell);
    },
  });
}

// ── Valg, brøk og tekst ─────────────────────────────────────────────────────
function valgSvar({ part, state, id, kart, endret }) {
  const flere = Array.isArray(part.correct), fasit = flere ? part.correct : [part.correct], felt = new Map(), knapper = new Map();
  if (flere) state.selected ??= new Set();
  const paa = i => flere ? state.selected.has(i) : state.choice === i;
  const velg = i => { if (flere) { if (!state.selected.delete(i)) state.selected.add(i); } else state.choice = i; endret(); };
  const node = el('fieldset', { class: 'land-practice-choices' }, el('legend', {}, flere ? 'Velg ' + fasit.length + ' svar' : 'Velg ett svar'));
  if (part.kartvalg) node.classList.add('korte');
  for (const i of part.kartvalg ? part.choices.keys() : state.choiceOrder) {
    const f = el('input', { type: flere ? 'checkbox' : 'radio', name: id, value: i });
    f.addEventListener('change', () => velg(i));
    felt.set(i, f); node.append(el('label', {}, f, el('span', {}, tynn(part.choices[i]))));
  }
  part.kartvalg?.forEach((m, i) => {
    // Når et trykk på kartet viser profilen, velges svaret bare i rutene under. Kartet får likevel fargen fra fasiten.
    if (!m.pos && kart.linjeTil) { const ramme = el('span', { class: 'kart-valg paa-rute', 'aria-hidden': 'true' }); kart.ruter[m.r].rot.append(ramme); kart.svarnoder.push(ramme); knapper.set(i, ramme); return; }
    const b = el('button', { type: 'button', class: 'kart-valg' + (m.pos ? '' : ' paa-rute'), 'aria-label': part.choices[i] }, m.navn ?? part.choices[i]);
    if (m.pos) plassI(kart, b, m.pos);
    b.addEventListener('click', () => velg(i)); b.addEventListener('pointerdown', e => e.stopPropagation());
    (m.pos ? kart.ruter[m.r ?? 0].lag : kart.ruter[m.r].rot).append(b); kart.svarnoder.push(b); knapper.set(i, b);
  });
  const riktig = () => flere ? fasit.every(i => state.selected.has(i)) && state.selected.size === fasit.length : state.choice === part.correct;
  return {
    node, enGang: true, riktig,
    klar: () => flere ? state.selected.size === fasit.length : state.choice !== undefined,
    tekst: () => riktig() ? 'Riktig.' : 'Ikke riktig. Se fasiten.',
    tegn(sjekket) {
      for (const [i, f] of felt) {
        f.checked = paa(i);
        for (const n of [f.parentElement, knapper.get(i)]) {
          n?.classList.toggle('correct-choice', sjekket && fasit.includes(i));
          n?.classList.toggle('incorrect-choice', sjekket && paa(i) && !fasit.includes(i));
        }
        if (knapper.get(i)?.type) knapper.get(i).setAttribute('aria-pressed', String(paa(i)));
      }
    },
  };
}

// Regnestykke som brøk: eleven måler i kartet og skriver telleren. Svaret og omregningen vises når telleren er riktig.
function brokSvar({ part, state, id, endret, sjekk }) {
  const { min, maks, millioner, hint, fasit } = part.brok;
  const felt = el('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Avstand i kilometer' });
  felt.addEventListener('input', () => { state.tall = felt.value; endret(); });
  felt.addEventListener('keydown', e => { if (e.key === 'Enter') sjekk(); });
  const verdi = () => Number.parseFloat(String(state.tall ?? '').replace(/\s/g, '').replace(',', '.'));
  const ok = () => verdi() >= min && verdi() <= maks;
  const brok = (teller, nevner) => el('span', { class: 'svar-brok' }, el('span', {}, ...teller), el('span', {}, nevner));
  const ledd = (tegn, innhold) => el('span', { class: 'svar-ledd' }, el('span', {}, tegn), typeof innhold === 'string' ? el('span', {}, innhold) : innhold);
  const svar = el('span', { style: 'display:contents' });
  return {
    node: el('div', { class: 'svar-regn' }, brok([felt, 'km'], tall(millioner) + ' millioner år'), svar),
    klar: () => Number.isFinite(verdi()), riktig: ok,
    tekst: () => ok() ? 'Riktig.' : hint,
    visFasit: () => { state.tall = String(fasit); },
    tegn(sjekket) {
      if (felt.value !== (state.tall ?? '')) felt.value = state.tall ?? '';
      felt.classList.toggle('riktig', sjekket && ok()); felt.classList.toggle('feil', sjekket && !ok());
      svar.replaceChildren(...(sjekket && ok()
        ? [ledd('=', brok([tall(verdi() * 1e5) + ' cm'], tall(millioner * 1e6) + ' år')), ledd('≈', el('strong', {}, tall(verdi() / millioner / 10, 1) + ' cm per år'))]
        : [ledd('=', '? cm per år')]));
    },
  };
}

// Glideren under figuren er svaret: eleven stiller den inn og sjekker.
function stillSvar({ part, state, kart, endret }) {
  const { min, maks, omraader = [[min, maks]], lavt = 'Dra glideren mer mot høyre.', hoyt = 'Dra glideren mer mot venstre.', tekst, fasit = (min + maks) / 2 } = part.still;
  if (state.still !== undefined) kart.settVerdi(state.still);
  kart.vedVerdi = v => { if (v !== state.still) { state.still = v; endret(); } };
  const ok = () => omraader.some(([a, b]) => state.still >= a && state.still <= b);
  return {
    node: null, klar: () => state.still !== undefined, vent: 'Dra i glideren.', riktig: ok,
    tekst: () => ok() ? 'Riktig.' : tekst ?? (state.still < min ? lavt : hoyt),
    visFasit: () => { if (!ok()) { state.still = fasit; kart.settVerdi(fasit); } }, tegn() {},
  };
}

function skriveSvar({ state, id, part }) {
  const felt = el('textarea', { id, rows: 2 });
  felt.value = state.draft ?? '';
  felt.addEventListener('input', () => { state.draft = felt.value; });
  return {
    node: el('div', { class: 'land-practice-writing' }, el('label', { for: id }, part.sjekk ? 'Stikkord (valgfritt)' : 'Ditt svar (valgfritt)'), felt,
      ...(part.begreper ? [el('details', { class: 'svar-begreper' }, el('summary', {}, 'Vis fagbegreper'), el('ul', {}, ...part.begreper.map(b => el('li', {}, b))))] : [])),
    fri: true, klar: () => true, tegn() {},
  };
}

function fasitboks(part, state, id) {
  const boks = el('div', { class: 'land-practice-answer', id }, el('strong', {}, part.sjekk ? 'Fikk du med dette?' : 'Fasit'));
  if (part.sjekk) {
    state.huket ??= new Set();
    const antall = el('span', { class: 'svar-antall', role: 'status' });
    const vis = () => { antall.textContent = state.huket.size + ' av ' + part.sjekk.length; };
    boks.firstChild.append(antall);
    boks.append(el('ul', { class: 'svar-sjekk' }, ...part.sjekk.map((punkt, i) => {
      const f = el('input', { type: 'checkbox' }); f.checked = state.huket.has(i);
      f.addEventListener('change', () => { f.checked ? state.huket.add(i) : state.huket.delete(i); vis(); });
      return el('li', {}, el('label', {}, f, el('span', {}, tynn(punkt))));
    })));
    vis();
  }
  if (part.answer) boks.append(el('p', {}, tynn(part.answer)));
  return boks;
}

export function renderResponse(part, state, sectionId, kart, figur) {
  const id = sectionId + '-response', fasitId = sectionId + '-fasit';
  const melding = el('p', { class: 'land-practice-feedback', role: 'status' }), boks = fasitboks(part, state, fasitId);
  const hoved = el('button', { type: 'button', class: 'land-action land-primary', 'aria-controls': fasitId }), vis = el('button', { type: 'button', class: 'land-action' }, 'Vis fasit');
  const type = part.svar ?? (part.still ? stillSvar : part.pek ? pekSvar : part.plasser ? plasserSvar : part.matching ? matcheSvar : part.brok ? brokSvar : part.choices ? valgSvar : skriveSvar); // svar: egen svartype fra figuren, med de samme metodene som de andre her
  const svar = type({
    part, state, id, kart, figur, sjekk: () => hoved.disabled || hoved.click(),
    endret: () => { state.revealed = false; state.sjekket = false; oppdater(); },
    igjen: () => { if (state.sjekket && !state.revealed) state.revealed = svar.riktig(); oppdater(); },
  });

  function oppdater() {
    const apen = Boolean(state.revealed), sjekket = Boolean(state.sjekket), ok = sjekket && svar.riktig?.();
    boks.hidden = !apen; vis.hidden = apen || !sjekket || ok;
    hoved.disabled = !apen && !svar.klar();
    hoved.setAttribute('aria-expanded', String(apen));
    hoved.textContent = apen ? 'Skjul fasit' : svar.fri ? part.sjekk ? 'Sjekk mot fasit' : 'Vis fasit' : 'Sjekk svar';
    melding.textContent = sjekket ? svar.tekst() : !apen && svar.vent && !svar.klar() ? svar.vent : '';
    melding.classList.toggle('riktig', Boolean(ok));
    svar.tegn(sjekket);
    if (apen) kart?.visJord();
    kart?.fasit(apen, part.fasitlag);
  }
  // Figurer som blir stående på skjermen, lar siden rulle fram til forklaringen.
  const visBoks = () => { if (state.revealed && kart?.staar) requestAnimationFrame(() => boks.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); };
  hoved.addEventListener('click', e => {
    if (e.detail > 1) return; // et dobbeltklikk skal ikke lukke fasiten igjen
    if (state.revealed) { state.revealed = false; state.sjekket = false; }
    else if (svar.fri) state.revealed = true;
    else { state.sjekket = true; state.revealed = svar.enGang || svar.riktig(); }
    oppdater(); visBoks();
  });
  vis.addEventListener('click', () => { svar.visFasit?.(); state.revealed = true; state.sjekket = Boolean(svar.visFasit); oppdater(); hoved.focus({ preventScroll: true }); visBoks(); });
  oppdater();
  return [svar.node, el('div', { class: 'land-practice-actions' }, hoved, vis, melding), boks].filter(Boolean);
}
