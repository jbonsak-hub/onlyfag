// Tegninger til oppgavene. Alle er 1000 enheter brede, så posisjoner i oppgavene er x / 10 prosent. Tegninger med glider har svg.oppdater(verdi).
let nr = 0;
const svg = (h, alt, tegn) => {
  const id = 'sk' + ++nr, boks = document.createElement('div');
  boks.innerHTML = `<svg viewBox="0 0 1000 ${h}" role="img" aria-label="${alt}" class="skisse"><defs>
    <linearGradient id="${id}h" x2="0" y2="1"><stop stop-color="#8fc6ea"/><stop offset="1" stop-color="#e4f3fb"/></linearGradient><linearGradient id="${id}n" x2="0" y2="1"><stop stop-color="#0d1b36"/><stop offset="1" stop-color="#3b5a80"/></linearGradient>
    <linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="#3f94c8"/><stop offset="1" stop-color="#123f66"/></linearGradient><linearGradient id="${id}j" x2="0" y2="1"><stop stop-color="#8fae5d"/><stop offset=".18" stop-color="#9b7a4e"/><stop offset="1" stop-color="#6b4f33"/></linearGradient>
    <linearGradient id="${id}f" x2="0" y2="1"><stop stop-color="#a9b0b4"/><stop offset="1" stop-color="#6f7a80"/></linearGradient><linearGradient id="${id}k" x2="0" y2="1"><stop stop-color="#d5e9f8"/><stop offset="1" stop-color="#8dbde6"/></linearGradient><linearGradient id="${id}v" x2="0" y2="1"><stop stop-color="#fdeacb"/><stop offset="1" stop-color="#f7b97f"/></linearGradient>
    <radialGradient id="${id}g"><stop offset=".35" stop-color="#ffd84d"/><stop offset=".45" stop-color="#ffd84d" stop-opacity=".45"/><stop offset="1" stop-color="#ffd84d" stop-opacity="0"/></radialGradient>
    ${[['', '#fff', '#17303c'], ['r', '#d6361c'], ['b', '#1f6fc4'], ['o', '#f0a400'], ['l', '#e6eef5'], ['g', '#1f8a4c']].map(([n, f, k]) => `<marker id="${id}p${n}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${k ?? f}"/></marker>`).join('')}</defs>${tegn(id)}</svg>`;
  return boks.firstChild;
};
const sol = (id, x, y, r = 34) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#${id}g)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23c"/>`;
const sky = (x, y, s = 1, f = '#fff', ekstra = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${ekstra}><path d="M-88 26a30 30 0 0 1 2-60 48 48 0 0 1 88-22 38 38 0 0 1 60 30 26 26 0 0 1 14 52z" fill="${f}" stroke="#c4d6e0" stroke-width="1.5"/></g>`;
const regn = (x, y, b, h, n, frø = 3, f = '#2f7fc4') => { let r = frø, ut = ''; for (let i = 0; i < n; i++) { r = r * 16807 % 2147483647; const u = r / 2147483647; r = r * 16807 % 2147483647; const v = r / 2147483647; ut += `<path d="M${(x + u * b).toFixed(0)} ${(y + v * h).toFixed(0)}l-5 17"/>`; } return `<g class="regn" stroke="${f}" stroke-width="3" stroke-linecap="round">${ut}</g>`; };
const pil = (id, d, t = '', b = 9) => `<path d="${d}" fill="none" stroke="${{ '': '#17303c', r: '#d6361c', b: '#1f6fc4', o: '#f0a400', l: '#e6eef5', g: '#1f8a4c' }[t]}" stroke-width="${b}" stroke-linecap="round" marker-end="url(#${id}p${t})" class="flyt"/>`;
// Bølget stråle: korte bølger for sollys, lange for varmestråling.
const stråle = (id, [x0, y0], [x1, y1], lang, t) => {
  const L = Math.hypot(x1 - x0, y1 - y0) - 22, a = Math.atan2(y1 - y0, x1 - x0), n = Math.max(2, Math.round(L / lang)), l = L / n, A = lang * .32; let d = `M0 0`;
  for (let i = 0; i < n; i++) d += `q${l / 4} ${-A} ${l / 2} 0t${l / 2} 0`; return `<g transform="translate(${x0} ${y0}) rotate(${a * 180 / Math.PI})"><path d="${d}l12 0" fill="none" stroke="${t === 'o' ? '#f0a400' : '#d6361c'}" stroke-width="6" stroke-linejoin="round" marker-end="url(#${id}p${t})"/></g>`;
};
const tre = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0h6v12h-6z" fill="#6b4b2c"/><path d="M0-46L17-14H9L22 2H-22L-9-14H-17z" fill="#2f6b3c"/></g>`;
const T = (x, y, t, k = '') => `<text x="${x}" y="${y}" class="${k}">${t}</text>`;

export const system = (kretslop = false) => svg(600, 'Landskap med fjell, isbre, skog, elv og hav under en himmel med skyer.', id => `
  <path d="M0 0h1000v600H0z" fill="url(#${id}h)"/>${sol(id, 905, 80)}
  <path d="M0 420L70 300 130 210 200 120 262 178 330 250 400 330 470 400 560 440H0z" fill="url(#${id}f)"/>
  <path d="M130 210L200 120 262 178 300 218 268 232 236 205 214 240 186 214 158 246z" fill="#fff"/><path d="M186 214L214 240 236 205 268 232C262 280 250 306 268 336 240 330 214 306 206 276z" fill="#cfe9f7" stroke="#8fc3dd" stroke-width="2"/>
  <path d="M0 372C120 360 240 352 330 372 450 398 540 430 620 470L700 520V600H0z" fill="url(#${id}j)"/>
  <path d="M600 462C720 470 860 466 1000 462V600H560C600 560 640 500 600 462z" fill="url(#${id}s)"/><path d="M262 336C300 380 380 384 430 416 490 452 540 462 622 474" fill="none" stroke="#4fa5d8" stroke-width="10" stroke-linecap="round"/>
  ${[[330, 430], [366, 446], [402, 470], [300, 452], [344, 476], [440, 494], [382, 508], [474, 516], [420, 530], [316, 500]].map(([x, y]) => tre(x, y, 1.05)).join('')}
  ${sky(330, 96, 1.15)}${sky(720, 120, 1.35)}
  ${kretslop ? `${regn(255, 130, 120, 70, 20)}<g>${pil(id, 'M850 450C868 380 862 300 836 214', 'r')}${pil(id, 'M610 110C560 84 500 74 448 78')}${pil(id, 'M452 436C520 470 560 478 640 494', 'b')}</g>` : ''}`);

export const solstråle = () => {
  const cx = 330, cy = 330, r = 262, b = 26, s = svg(600, 'En solstråle treffer jorda på ulike breddegrader.', id => `
    <path d="M0 0h1000v600H0z" fill="#0f1f38"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}s)"/><path d="M${cx} ${cy - r}a${r} ${r} 0 0 0 0 ${2 * r}z" fill="#081527" fill-opacity=".62"/>
    <path d="M${cx - r - 14} ${cy}H${cx + r + 14}" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="7 7"/>${T(cx - 120, cy - 10, 'Ekvator', 'lys')}${T(cx, cy - r - 14, 'Nordpolen', 'lys')}
    <path class="lysstripe" fill="#ffd84d" fill-opacity=".55"/><path class="treff" fill="none" stroke="#ff7a1a" stroke-width="16"/><g class="flater" transform="translate(720 470)"></g>`);
  const lys = s.querySelector('.lysstripe'), treff = s.querySelector('.treff'), fl = s.querySelector('.flater');
  s.oppdater = grad => {
    const a = grad * Math.PI / 180, y = cy - r * Math.sin(a), kant = q => { const v = Math.asin(Math.min(1, (cy - q) / r)); return [cx + r * Math.cos(v), q]; }, [x0, y0] = kant(Math.max(cy - r, y - b)), [x1, y1] = kant(y + b), k = 1 / Math.cos(a), B = 62;
    lys.setAttribute('d', `M1000 ${y - b}L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}L1000 ${y + b}z`); treff.setAttribute('d', `M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}`);
    fl.innerHTML = `<rect x="-100" y="-26" width="${B}" height="${B}" rx="4" fill="#ffd84d"/><text class="lys" x="-69" y="62">stråle</text><rect x="20" y="-26" width="${B * k}" height="${B}" rx="4" fill="#ff7a1a"/><text class="lys" x="${20 + B * k / 2}" y="62">bakke</text>`;
  };
  s.oppdater(0); return s;
};

export const drivhus = () => svg(600, 'Stråling mellom sola, atmosfæren og bakken.', id => `
  <path d="M0 0h1000v600H0z" fill="#12233f"/><path d="M0 210h1000v390H0z" fill="url(#${id}h)"/><path d="M0 210h1000" stroke="#fff" stroke-opacity=".5" stroke-dasharray="8 8"/>${sol(id, 90, 74, 42)}
  <path d="M0 512C200 492 420 520 640 500 780 488 900 500 1000 494V600H0z" fill="url(#${id}j)"/>
  <g fill="#51616b" fill-opacity=".55">${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 137.5) % 960 + 20}" cy="${236 + (i * 67) % 190}" r="7"/><circle cx="${(i * 137.5) % 960 + 31}" cy="${240 + (i * 67) % 190}" r="5"/>`).join('')}</g>
  ${stråle(id, [130, 120], [330, 496], 26, 'o')}${stråle(id, [470, 498], [520, 40], 62, 'r')}${stråle(id, [640, 494], [690, 300], 62, 'r')}<circle cx="700" cy="272" r="17" fill="#d6361c"/>${stråle(id, [722, 290], [850, 480], 62, 'r')}${stråle(id, [708, 250], [752, 60], 62, 'r')}`);

export const trykk = () => svg(560, 'Snitt gjennom lufta over to områder ved siden av hverandre.', id => `
  <path d="M0 0h1000v560H0z" fill="url(#${id}h)"/>${sol(id, 90, 80)}<path d="M0 470h1000v90H0z" fill="url(#${id}j)"/>
  <g class="flytende">${pil(id, 'M170 110V400', 'b', 12)}${pil(id, 'M270 110V400', 'b', 12)}${pil(id, 'M740 410V240', 'r', 12)}${pil(id, 'M840 410V240', 'r', 12)}${pil(id, 'M330 440H660', '', 12)}${pil(id, 'M660 70H350', '', 7)}</g>
  ${sky(690, 150, 1.25, '#dfe6ea')}${sky(850, 130, 1.5, '#cfd8de')}${sky(780, 170, 1.4, '#eef2f4')}${regn(880, 210, 90, 220, 26)}`);

export const bris = natt => svg(560, natt ? 'Kyst om natta: hav til venstre og land til høyre.' : 'Kyst om dagen: hav til venstre og land til høyre.', id => `
  <path d="M0 0h1000v560H0z" fill="url(#${id}${natt ? 'n' : 'h'})"/>${natt ? '<path d="M120 60a42 42 0 1 0 38 66 34 34 0 0 1-38-66z" fill="#f4eecb"/>' : sol(id, 500, 66)}
  <path d="M520 430C600 412 640 400 760 396H1000V560H470z" fill="${natt ? '#4c5a48' : `url(#${id}j)`}"/><path d="M0 436H520L470 560H0z" fill="url(#${id}s)"/><path d="M520 430C600 412 640 400 760 396H1000v10H760C660 410 600 424 512 446z" fill="${natt ? '#7d8a6c' : '#e8cf93'}"/>
  ${[[720, 392], [760, 390], [930, 390]].map(([x, y]) => tre(x, y, 1.1)).join('')}<path d="M810 396v-40l28-22 28 22v40z" fill="#c9553e"/>
  ${natt ? `${pil(id, 'M700 350C600 356 520 372 380 384', 'l', 11)}${pil(id, 'M250 390V170', 'r', 11)}${pil(id, 'M300 110H720', 'l', 7)}${pil(id, 'M800 140V320', 'b', 11)}${sky(230, 130, .8, '#8b9bb4')}` : `${pil(id, 'M330 384C460 376 560 358 690 346', '', 11)}${pil(id, 'M800 320V170', 'r', 11)}${pil(id, 'M740 100H290', '', 7)}${pil(id, 'M210 130V380', 'b', 11)}${sky(830, 126, .95)}`}`);

const fjell = 'M0 470H140C250 460 300 330 390 230 440 170 470 128 520 122 570 128 600 190 650 270 720 380 780 462 880 470H1000V560H0z';
export const fønluft = () => {
  // Lufta følger fjellet: 1 °C per 100 m i tørr luft, 0,5 °C per 100 m inne i skyen.
  const vei = [[40, 440], [150, 440], [230, 412], [300, 330], [370, 226], [440, 142], [520, 92], [590, 140], [650, 226], [720, 332], [800, 426], [900, 442], [960, 442]], h = y => Math.max(0, (440 - y) / 348 * 2000);
  const s = svg(560, 'Fuktig luft blåser over et fjell.', id => `<path d="M0 0h1000v560H0z" fill="url(#${id}h)"/>${sol(id, 880, 80)}<path d="M0 470H160L120 560H0z" fill="url(#${id}s)"/><path d="${fjell}" fill="url(#${id}f)"/><path d="M430 182C462 136 486 124 520 122 552 126 574 146 596 182 560 170 540 196 516 178 490 196 462 172 430 182z" fill="#fff"/>
    ${sky(270, 250, 1.1, '#e3e9ed')}${sky(390, 150, 1.25, '#dbe2e7')}${sky(470, 92, 1.1, '#e9eef1')}${regn(230, 290, 130, 120, 30)}${pil(id, 'M40 60H190', '', 8)}<path class="spor" fill="none" stroke="#d6361c" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><g class="ball"><circle r="19" fill="#ffd84d" stroke="#17303c" stroke-width="4"/></g><g class="skilt"><rect x="-86" y="-34" width="172" height="62" rx="10" fill="#10231d"/><text class="lys stor" y="-7"></text><text class="lys" y="19"></text></g>`);
  const L = [0]; for (let i = 1; i < vei.length; i++) L.push(L[i - 1] + Math.hypot(vei[i][0] - vei[i - 1][0], vei[i][1] - vei[i - 1][1]));
  const punkt = d => { const i = Math.min(vei.length - 2, Math.max(0, L.findIndex(v => v > d) - 1)), t = (d - L[i]) / (L[i + 1] - L[i]); return [vei[i][0] + (vei[i + 1][0] - vei[i][0]) * t, vei[i][1] + (vei[i + 1][1] - vei[i][1]) * t]; };
  const ball = s.querySelector('.ball'), skilt = s.querySelector('.skilt'), [a, b] = skilt.querySelectorAll('text'), spor = s.querySelector('.spor'), toppL = L[6];
  s.temp = v => { const [, y] = punkt(v / 100 * L.at(-1) * .999), m = h(y); return v / 100 * L.at(-1) <= toppL ? (m < 500 ? 10 - m / 100 : 5 - (m - 500) / 200) : -2.5 + (2000 - m) / 100; };
  s.oppdater = v => {
    const d = v / 100 * L.at(-1) * .999, [x, y] = punkt(d), m = Math.round(h(y) / 50) * 50; ball.setAttribute('transform', `translate(${x} ${y})`); skilt.setAttribute('transform', `translate(${Math.min(900, Math.max(100, x + (d > toppL ? 116 : -116) * (d > L[2] ? 1 : 0)))} ${Math.max(46, y - (d > L[2] && d < L[10] ? 30 : 62))})`);
    a.textContent = Math.round(s.temp(v)) + ' °C'; b.textContent = m.toLocaleString('nb-NO') + ' moh.'; let bane = `M${vei[0]}`; for (let q = 0; q <= d; q += 12) bane += `L${punkt(q)}`; spor.setAttribute('d', bane);
  };
  s.oppdater(0); return s;
};

export const byge = () => svg(600, 'Bygesky som vokser over varm bakke, med fem nummererte steder.', id => `
  <path d="M0 0h1000v600H0z" fill="url(#${id}h)"/>${sol(id, 110, 90, 40)}<path d="M0 510C200 500 420 516 600 506 760 498 880 510 1000 504V600H0z" fill="url(#${id}j)"/>
  <ellipse cx="420" cy="520" rx="170" ry="16" fill="#ff7a1a" fill-opacity=".55"/>${stråle(id, [160, 140], [350, 500], 26, 'o')}
  ${pil(id, 'M400 480C392 430 396 400 404 350', 'r', 12)}${pil(id, 'M456 480C452 430 456 400 462 350', 'r', 12)}
  ${sky(470, 262, 1.7, '#dfe5ea')}${sky(610, 280, 1.6, '#c3ced6')}${sky(540, 190, 1.7, '#eef3f6')}${sky(470, 130, 1.3)}${sky(600, 110, 1.6)}<path d="M330 66C420 30 760 28 860 62 800 84 700 92 590 90 480 92 390 88 330 66z" fill="#fff" stroke="#c4d6e0" stroke-width="1.5"/>
  ${regn(560, 340, 190, 150, 46)}<path d="M690 330l-26 58h22l-20 60 52-78h-24l22-40z" fill="#ffd23c" stroke="#b98200" stroke-width="2"/>`);

// Kaldfront og varmfront i snitt. Kald luft er blå, varm luft er gul.
export const fronter = () => svg(600, 'To snitt gjennom lufta der kald og varm luft møtes.', id => {
  const bakke = '<path d="M0 520h485v80H0z"/>';
  return `<path d="M0 0h1000v600H0z" fill="url(#${id}v)"/><g fill="#8a9c66">${bakke}<path d="M515 520h485v80H515z"/></g>
  <path d="M0 210C120 214 200 260 238 330 262 380 282 450 290 520H0z" fill="url(#${id}k)"/><path d="M290 520C282 450 262 380 238 330 200 260 120 214 0 210" fill="none" stroke="#1f6fc4" stroke-width="6"/>
  ${sky(258, 210, 1.05, '#c9d2d9')}${sky(290, 140, 1.15, '#dde4e9')}${sky(276, 74, 1)}${regn(236, 270, 72, 240, 40)}${pil(id, 'M50 430H200', 'b', 12)}${pil(id, 'M400 460C350 440 322 390 316 300', 'r', 12)}
  <path d="M515 120V520H1000V520C860 500 700 300 515 120z" fill="none"/><path d="M640 520C720 430 850 330 1000 270V520z" fill="url(#${id}k)"/><path d="M640 520C720 430 850 330 1000 270" fill="none" stroke="#d6361c" stroke-width="6"/>
  ${sky(740, 350, .95, '#c3cdd5')}${sky(820, 286, 1.05, '#d3dbe1')}${sky(900, 226, 1, '#e3e9ed')}${sky(690, 384, .7, '#cbd4db')}${regn(700, 400, 230, 112, 46)}${pil(id, 'M540 470C620 440 700 350 800 200', 'r', 12)}${pil(id, 'M900 470H820', 'b', 9)}
  <path d="M485 0h30v600h-30z" class="skille"/>`;
});

// Kaldfronten tar igjen varmfronten når glideren dras mot høyre.
export const okklusjon = () => {
  const s = svg(520, 'Kald luft fra venstre tar igjen den kalde lufta foran, med varm luft mellom.', id => `<path d="M0 0h1000v520H0z" fill="url(#${id}h)"/><path class="varm" fill="url(#${id}v)" stroke="#e08a3c" stroke-width="3"/><path class="kald1" fill="url(#${id}k)" stroke="#1f6fc4" stroke-width="5"/><path class="kald2" fill="#b9d8f0" stroke="#d6361c" stroke-width="5"/><g class="skyer">${sky(0, 0, 1, '#d3dbe1')}${sky(120, 24, .9, '#e3e9ed')}</g>${regn(0, 0, 220, 150, 34)}<path d="M0 450h1000v70H0z" fill="#8a9c66"/>`);
  const [varm, k1, k2, skyer, r] = ['.varm', '.kald1', '.kald2', '.skyer', '.regn'].map(q => s.querySelector(q));
  s.oppdater = v => {
    const t = v / 100, a = 230 + 400 * t, b = 640, møte = Math.max(0, a - b + 0), y = 450 - Math.max(0, (t - .72) / .28) * 170, x = Math.min(a, b + 30);
    k1.setAttribute('d', `M0 170C${x - 150} 178 ${x - 60} 260 ${x} ${y}${y < 450 ? `L${x} 450` : ''}H0z`); k2.setAttribute('d', `M1000 210C${b + 220} 250 ${b + 90} 330 ${x > b - 30 ? x : b} ${y}${y < 450 ? `L${x} 450` : ''}H1000z`);
    varm.setAttribute('d', `M0 170C${x - 150} 178 ${x - 60} 260 ${x} ${y}H${Math.max(x, y < 450 ? x : b)}C${b + 90} 330 ${b + 220} 250 1000 210V110C700 60 300 60 0 100z`);
    skyer.setAttribute('transform', `translate(${x + 10} ${200 - 60 * t}) scale(${1 + .5 * t})`); r.setAttribute('transform', `translate(${x - 80} ${260 - 20 * t})`); return møte;
  };
  s.oppdater(0); return s;
};

// Lufta mellom ekvator og 30 grader nord.
export const celle = () => svg(560, 'Snitt gjennom lufta fra ekvator til 30 grader nord.', id => `
  <path d="M0 0h1000v560H0z" fill="url(#${id}h)"/>${sol(id, 880, 84, 38)}<path d="M0 462C160 452 330 458 460 464H560L540 560H0z" fill="url(#${id}j)"/><path d="M520 464C600 470 640 440 720 448 790 455 830 430 900 444 950 452 980 446 1000 448V560H500z" fill="#e2b76b"/><path d="M640 462C700 440 760 470 830 450 900 432 960 470 1000 460V476C940 484 880 460 820 474 760 488 690 466 640 476z" fill="#c9964a" fill-opacity=".55"/>
  ${[[40, 452], [70, 460], [104, 450], [136, 458], [172, 448], [206, 458], [240, 450], [276, 460], [310, 454], [345, 462]].map(([x, y]) => tre(x, y, 1.35)).join('')}
  ${sky(120, 200, 1.2, '#d3dbe1')}${sky(250, 190, 1.3, '#c6d0d7')}${sky(186, 130, 1.5, '#eaf0f3')}${regn(60, 240, 110, 170, 26)}${regn(290, 240, 80, 170, 20)}
  <g class="flytende">${pil(id, 'M206 420V250', 'r', 13)}${pil(id, 'M320 76H700', '', 9)}${pil(id, 'M800 130V396', 'b', 13)}${pil(id, 'M700 424H400', '', 11)}</g>${T(186, 548, 'Ekvator', 'lys')}${T(800, 548, '30° nord')}`);

// Stillehavet langs ekvator. 0 er et vanlig år, 100 er El Niño.
export const stillehav = () => {
  const s = svg(560, 'Snitt gjennom Stillehavet langs ekvator, fra Indonesia til Peru.', id => `<path d="M0 0h1000v560H0z" fill="url(#${id}h)"/><path d="M60 232H940V560H60z" fill="#1b4f7f"/><path class="varmt" fill="#ef7a3c"/><path class="lunkent" fill="none" stroke="#f9c48b" stroke-width="5"/>
    <g class="oppvell">${pil(id, 'M740 500C800 480 838 420 846 290', 'l', 11)}${pil(id, 'M680 470C740 450 776 390 784 296', 'l', 9)}</g><g class="fisk" fill="#dce7ee">${[[640, 340], [690, 372], [612, 392], [664, 418], [720, 330]].map(([x, y]) => `<path d="M${x} ${y}c14-12 34-12 46 0-12 12-32 12-46 0zm46 0l14-9v18z"/>`).join('')}</g>
    <path d="M0 226C40 214 90 218 124 236L170 560H0z" fill="url(#${id}j)"/><path d="M1000 90L960 60 930 130 904 180 884 232 850 560H1000z" fill="url(#${id}f)"/><path d="M1000 90L960 60 944 98 966 90 980 112z" fill="#fff"/>${tre(40, 218, 1.1)}${tre(74, 220, .95)}
    <g class="regnvaer">${sky(-40, 0, 1.1, '#d0d9df')}${sky(46, -26, 1.25, '#e6ecef')}${regn(-110, 34, 190, 84, 30)}</g><path class="vind" fill="none" stroke="#17303c" stroke-width="13" stroke-linecap="round" marker-end="url(#${id}p)"/>${T(70, 540, 'Indonesia', 'lys')}${T(935, 540, 'Peru', 'lys')}`);
  const [varmt, kant, opp, fisk, vaer, vind] = ['.varmt', '.lunkent', '.oppvell', '.fisk', '.regnvaer', '.vind'].map(q => s.querySelector(q));
  s.oppdater = v => {
    const t = v / 100, a = 430 - 90 * t, b = 238 + 82 * t, linje = `M116 ${a}C380 ${a - 14 * (1 - t)} 620 ${(a + b) / 2 - 20 * (1 - t)} 880 ${b}`; varmt.setAttribute('d', linje + 'V232H116z'); kant.setAttribute('d', linje);
    opp.style.opacity = 1 - .92 * t; fisk.style.opacity = 1 - .85 * t; vaer.setAttribute('transform', `translate(${240 + 430 * t} 70)`); vind.setAttribute('d', `M${560 + 130 * (1 - t)} 190H${520 - 170 * (1 - t)}`); vind.style.opacity = 1 - .6 * t; vind.style.strokeWidth = 13 - 7 * t;
  };
  s.oppdater(0); return s;
};

// Atlanterhavet fra sør til nord, sett fra siden.
export const dypvann = () => svg(560, 'Snitt gjennom Atlanterhavet fra Florida i sør til havet ved Grønland i nord.', id => `<defs><linearGradient id="${id}q"><stop stop-color="#ef7a3c"/><stop offset=".55" stop-color="#8fb6c8"/><stop offset="1" stop-color="#2d6fb0"/></linearGradient><linearGradient id="${id}w"><stop stop-color="#d6361c"/><stop offset="1" stop-color="#3d7dbd"/></linearGradient></defs>
  <path d="M0 0h1000v560H0z" fill="url(#${id}h)"/>${sol(id, 90, 62, 32)}<path d="M0 140h1000v420H0z" fill="#143c63"/><path d="M0 140H1000V208H820C560 214 300 236 0 246z" fill="url(#${id}q)" fill-opacity=".85"/>
  <path d="M0 560V520C160 500 280 526 400 506 470 494 500 430 540 424 590 420 610 496 690 510 800 526 900 500 1000 470V560z" fill="#5a4a3b"/><path d="M930 140L950 84 976 100 1000 70V140z" fill="#fff"/><path d="M930 140H1000V180L968 194z" fill="#d6ebf7" fill-opacity=".8"/>
  <path d="M90 186H720" fill="none" stroke="url(#${id}w)" stroke-width="16" stroke-linecap="round"/>${pil(id, 'M700 186H792', 'b', 16)}${pil(id, 'M858 214C872 280 868 330 846 398', 'l', 14)}${pil(id, 'M760 446C660 440 600 380 520 372 420 370 320 442 150 442', 'l', 14)}
  <g stroke="#d6361c" stroke-width="5" fill="none" stroke-linecap="round">${[700, 760, 820].map(x => `<path d="M${x} 124c-12-14 12-22 0-36s12-22 0-36"/>`).join('')}</g>${T(60, 542, 'Sør', 'lys')}${T(940, 542, 'Nord', 'lys')}`);

export const iskjerne = () => svg(600, 'Snitt gjennom en tykk innlandsis med et borehull fra overflata til bunnen.', id => {
  const lag = Array.from({ length: 17 }, (_, i) => 150 + 390 * (1 - (1 - i / 17) ** 1.7)), farger = ['#f4fafd', '#e3f1f9'];
  return `<path d="M0 0h1000v600H0z" fill="url(#${id}h)"/>${sol(id, 90, 66, 30)}<path d="M0 150C200 140 420 146 640 148H1000V560H0z" fill="#eaf5fb"/>${lag.map((y, i) => `<path d="M0 ${y}C200 ${y - 6} 420 ${y + 5} 1000 ${y}V560H0z" fill="${farger[i % 2]}" stroke="#a9cbe0" stroke-width="1.5"/>`).join('')}<path d="M0 150H1000V560H0z" fill="#3d8fc4" fill-opacity=".16"/>
  <path d="M0 536C160 520 300 552 460 536 640 520 820 552 1000 530V600H0z" fill="#6d5a47"/><path d="M296 150V534" stroke="#17303c" stroke-width="9"/><path d="M262 150L296 44 330 150M272 118H320M282 88H310" fill="none" stroke="#c0392b" stroke-width="7"/><path d="M360 150v-34h74v34z" fill="#c9553e"/>
  <g transform="translate(620 176)"><path d="M-324 60L0 0V330L-324 74z" fill="#fff" fill-opacity=".45"/><rect width="200" height="330" rx="26" fill="#d9eefa" stroke="#5f9fc4" stroke-width="4"/>${Array.from({ length: 26 }, (_, i) => `<circle cx="${22 + (i * 61) % 158}" cy="${24 + (i * 97) % 284}" r="${5 + i % 4 * 2}" fill="#fff" stroke="#7fb3d0" stroke-width="2"/>`).join('')}</g>${T(900, 330, 'Luftbobler')}${T(470, 134, '')}`;
});

// Karbonets kretsløp. `piler` viser hvordan karbonet flyttes.
export const karbon = (piler = false) => svg(600, 'Landskap med skog, fabrikk, hav og et lag med kull og olje dypt i bakken.', id => `
  <path d="M0 0h1000v600H0z" fill="url(#${id}h)"/><path d="M0 330C120 300 260 316 380 330 480 342 560 340 640 366L760 600H0z" fill="url(#${id}j)"/><path d="M640 366C760 378 880 370 1000 368V600H700C690 520 690 440 640 366z" fill="url(#${id}s)"/><path d="M0 330C120 300 260 316 380 330 480 342 560 340 640 366L650 384C540 360 440 366 340 352 220 340 110 330 0 354z" fill="#5c4327"/>
  <path d="M0 520C140 496 300 500 420 514 520 526 620 540 736 556L760 600H0z" fill="#23201e"/>${[[60, 318], [96, 306], [130, 314], [166, 304], [200, 314], [40, 330], [112, 328], [184, 328], [232, 320], [76, 338], [150, 334]].map(([x, y]) => tre(x, y, 1.55)).join('')}
  <path d="M430 336V262h34v-90h26v90h36v-52h24v52h40v80z" fill="#8a5a48"/><path d="M442 284h20v18h-20zm34 0h20v18h-20zm34 0h20v18h-20zm34 0h20v18h-20z" fill="#ffe08a"/><g fill="#8f989d" fill-opacity=".75"><circle cx="486" cy="142" r="20"/><circle cx="512" cy="112" r="26"/><circle cx="550" cy="82" r="32"/><circle cx="546" cy="182" r="16"/><circle cx="572" cy="156" r="22"/></g>
  ${piler ? `${pil(id, 'M110 90C100 140 100 180 108 236', 'g', 13)}${pil(id, 'M620 130C650 110 670 96 706 78', 'r', 13)}${pil(id, 'M880 130V330', 'b', 13)}${pil(id, 'M480 512V366', '', 13)}` : ''}`);

// Sløyfe med fire bokser. Den første er gitt.
export const sloyfe = start => svg(600, 'Fire bokser i ring med piler mellom.', id => `<rect width="1000" height="600" fill="#dcebf5"/>${[['M672 98C754 110 804 146 834 192'], ['M836 396C800 460 740 494 650 504'], ['M350 504C260 494 200 460 164 396'], ['M164 196C196 146 246 110 312 98']].map(([d]) => pil(id, d, '', 12)).join('')}<rect x="340" y="54" width="320" height="84" rx="18" fill="#17303c"/>${T(500, 105, start, 'lys stor')}`);
