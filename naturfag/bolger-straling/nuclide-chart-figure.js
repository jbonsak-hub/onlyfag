export function nuclideChartFigure(region) {
  const regionQuery = region ? `&amp;region=${encodeURIComponent(region)}` : '';
  return `<iframe class="q-nuclide-chart" title="Interaktivt nuklidekart" src="/data/fysikk2/nuklidekart.html?view=exercise&amp;v=20261210-kartutsnitt${regionQuery}" loading="lazy" width="620" height="450"></iframe>`;
}
