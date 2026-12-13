import {elements} from '../../assets/periodic-table/elements.js';

const elementsByPosition = new Map(elements.map(element => [
  `${element.row}/${element.col}`, element
]));
const groups = Array.from({length:18}, (_, index) => index + 1);

function renderRow(row, heading) {
  const detached = elements.filter(element => element.detached && element.period + 1 === row);
  const cells = groups.map(group => {
    const element = elementsByPosition.get(`${row}/${group}`);
    if (element) return `<td class="q-periodic-element" data-element="${element.symbol}" title="${element.name}">
      <span>${element.z}</span><strong>${element.symbol}</strong>
    </td>`;
    if (group === 3 && detached.length) return `<td class="q-periodic-range">
      <span>${detached[0].z}–</span><span>${detached.at(-1).z}</span>
    </td>`;
    return '<td></td>';
  });
  return `<tr><th scope="row">${heading}</th>${cells.join('')}</tr>`;
}

const periods = Array.from({length:7}, (_, index) => renderRow(index + 2, index + 1));
const detachedRows = [
  renderRow(10, '<span class="sr-only">Lantanoider</span>'),
  renderRow(11, '<span class="sr-only">Aktinoider</span>')
];

export const periodicTableFigure = `<style>
  .q-periodic-table {container-type:inline-size;margin:0;min-width:0}
  .q-periodic-table figcaption {display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;padding:2px 3px 5px}
  .q-periodic-table-hint {display:none;color:var(--muted);font-size:.8rem}
  .q-periodic-table-scroll {overflow-x:auto;overscroll-behavior-x:contain}
  .q-periodic-table-scroll:focus-visible {outline:2px solid var(--blue);outline-offset:-2px;border-radius:4px}
  .q-periodic-table table {width:100%;min-width:23.5rem;table-layout:fixed;border-collapse:separate;border-spacing:2px;color:var(--ink);text-align:center}
  .q-periodic-table col:first-child {width:1.3rem}
  .q-periodic-table th {font-size:.8rem;color:var(--muted);font-weight:600}
  .q-periodic-table .q-periodic-element,.q-periodic-table .q-periodic-range {
    padding:3px 0;border:1px solid var(--line);border-radius:4px;background:var(--surface);line-height:1.1;
  }
  .q-periodic-table :is(.q-periodic-element,.q-periodic-range) span {display:block;font-size:.8rem;font-variant-numeric:tabular-nums;color:var(--muted)}
  .q-periodic-table .q-periodic-element strong {display:block;margin-top:1px;font-size:1rem;font-weight:700}
  .q-periodic-table .q-periodic-range {background:transparent;border-style:dashed}
  .q-periodic-table .q-periodic-gap td {height:5px}
  @container (max-width:35.99rem) {
    .q-periodic-table table {border-spacing:1px}
    .q-periodic-table col:first-child {width:1rem}
    .q-periodic-table .q-periodic-element,.q-periodic-table .q-periodic-range {padding:2px 0;border:0;border-radius:2px}
    .q-periodic-table :is(.q-periodic-element,.q-periodic-range) span {font-size:clamp(9px,2.5cqi,.8rem)}
    .q-periodic-table .q-periodic-element strong {font-size:clamp(10px,3cqi,1rem)}
  }
  @container (max-width:23.49rem) {
    .q-periodic-table-hint {display:inline}
  }
  @container (min-width:660px) {
    .q-card:has(.q-periodic-table) {grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr)}
  }
</style>
<figure class="q-periodic-table">
  <figcaption><strong>Periodesystemet</strong><span class="q-periodic-table-hint">Rull sideveis for å se hele tabellen.</span></figcaption>
  <div class="q-periodic-table-scroll" role="region" aria-label="Periodesystemet" tabindex="0">
    <table aria-label="Grunnstoff og atomnummer">
      <colgroup><col><col span="18"></colgroup>
      <thead><tr><td></td>${groups.map(group => `<th scope="col">${group}</th>`).join('')}</tr></thead>
      <tbody>
        ${periods.join('')}
        <tr class="q-periodic-gap" aria-hidden="true"><td colspan="19"></td></tr>
        ${detachedRows.join('')}
      </tbody>
    </table>
  </div>
</figure>`;
