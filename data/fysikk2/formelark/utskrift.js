import { programmering } from './programmering.js';

const titles = {fysikk: 'Fysiske formler', matematikk: 'Matematiske formler', konstanter: 'Konstanter',
  periodesystem: 'Periodesystemet', prefikser: 'SI-prefikser', hr: 'HR-diagram', programmering: 'Programmeringskoder'};
const query = new URLSearchParams(location.search);
const defaultKeys = 'fysikk,matematikk,konstanter';
const selected = new Set((query.get('deler') ?? defaultKeys).split(','));
const keys = Object.keys(titles).filter(key => selected.has(key));
const printButton = document.getElementById('print');
const status = document.getElementById('status');

function prefixes() {
  const columns = document.createElement('div');
  columns.className = 'prefix-columns';
  const pairs = [
    [30, 'quetta', 'Q', 'quecto', 'q'], [27, 'ronna', 'R', 'ronto', 'r'],
    [24, 'yotta', 'Y', 'yocto', 'y'], [21, 'zetta', 'Z', 'zepto', 'z'],
    [18, 'exa', 'E', 'atto', 'a'], [15, 'peta', 'P', 'femto', 'f'],
    [12, 'tera', 'T', 'piko', 'p'], [9, 'giga', 'G', 'nano', 'n'],
    [6, 'mega', 'M', 'mikro', 'µ'], [3, 'kilo', 'k', 'milli', 'm'],
    [2, 'hekto', 'h', 'centi', 'c'], [1, 'deka', 'da', 'desi', 'd']
  ];
  for (const large of [true, false]) {
    const rows = large ? pairs : [...pairs].reverse();
    const table = document.createElement('table');
    table.innerHTML = '<thead><tr><th>Faktor</th><th>Prefiks</th><th>Symbol</th></tr></thead>';
    const body = table.createTBody();
    for (const [power, big, bigSymbol, small, smallSymbol] of rows) {
      const row = body.insertRow();
      row.insertCell().innerHTML = '10<sup>' + (large ? '' : '−') + power + '</sup>';
      row.insertCell().textContent = large ? big : small;
      row.insertCell().textContent = large ? bigSymbol : smallSymbol;
    }
    columns.append(table);
  }
  return columns;
}

async function hrDiagram() {
  const frame = document.createElement('iframe');
  frame.className = 'snapshot-source';
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  const loaded = new Promise((resolve, reject) => {
    frame.onload = resolve;
    frame.onerror = () => reject(new Error('Kunne ikke laste HR-diagrammet.'));
  });
  frame.src = '../hr-diagram.html?embed=1&theme=light';
  document.body.append(frame);
  try {
    await loaded;
    const doc = frame.contentDocument;
    await doc.fonts.ready;
    const snapshot = frame.contentWindow.onlyfagHrSnapshot;
    if (typeof snapshot !== 'function') throw new Error('Kunne ikke klargjøre HR-diagrammet.');
    const svg = snapshot(740, 472, 'light');
    const container = document.createElement('div');
    container.className = 'hr-chart';
    container.innerHTML = svg;
    if (!container.querySelector('svg')) throw new Error('Kunne ikke klargjøre HR-diagrammet.');
    return container;
  } finally {
    frame.remove();
  }
}

async function compose() {
  if (!keys.length) throw new Error('Velg minst én del av formelarket.');
  const needsTemplates = keys.some(key => ['fysikk', 'matematikk', 'periodesystem'].includes(key));
  let templates = null;
  if (needsTemplates) {
    const response = await fetch('grunnlag.html?v=20261201-ruter');
    if (!response.ok) throw new Error('Kunne ikke laste formelgrunnlaget.');
    templates = new DOMParser().parseFromString(await response.text(), 'text/html');
  }

  // Give the first selection a full side when the count is odd. This puts the densest
  // default section, physical equations, on its own side in the three-section layout.
  const pages = [], pending = keys.slice();
  if (pending.length % 2) pages.push(pending.splice(0, 1));
  while (pending.length) pages.push(pending.splice(0, 2));
  const sheets = document.getElementById('sheets');
  for (const page of pages) {
    const preview = document.createElement('div');
    preview.className = 'paper-preview';
    const sheet = document.createElement('article');
    sheet.className = page.length === 1 ? 'sheet single' : 'sheet';
    sheet.setAttribute('aria-label', 'Side ' + (sheets.children.length + 1));
    for (const key of page) {
      const section = document.createElement('section');
      section.className = 'panel ' + key;
      const heading = document.createElement('h2');
      heading.textContent = titles[key];
      section.append(heading);
      if (key === 'prefikser') section.append(prefixes());
      else if (key === 'hr') section.append(await hrDiagram());
      else if (key === 'programmering') section.append(programmering());
      else {
        const template = (key === 'konstanter' ? document : templates).getElementById(key);
        section.append(document.importNode(template.content, true));
      }
      sheet.append(section);
    }
    preview.append(sheet);
    sheets.append(preview);
  }
  await document.fonts.ready;
  status.textContent = pages.length + (pages.length === 1 ? ' A4-side' : ' A4-sider') +
    (pages.length > 1 ? ' · Velg tosidig utskrift, lang kant.' : '');
  printButton.disabled = false;
  if (query.get('print') === '1') requestAnimationFrame(() => window.print());
}

function fitPreview() {
  const paperWidth = 210 * 96 / 25.4;
  const scale = Math.min(1, (document.getElementById('sheets').clientWidth - 24) / paperWidth);
  document.documentElement.style.setProperty('--preview-scale', scale);
}
fitPreview();
new ResizeObserver(fitPreview).observe(document.getElementById('sheets'));
printButton.addEventListener('click', () => window.print());
compose().catch(error => {
  status.textContent = error.message || 'Kunne ikke klargjøre formelarket.';
});
