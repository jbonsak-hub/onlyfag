export function nuclideChartFigure(region, {details=false,legend=true} = {}) {
  const regionQuery = region ? `&amp;region=${encodeURIComponent(region)}` : '';
  const detailsQuery = details ? '&amp;details=1' : '';
  const legendQuery = legend ? '' : '&amp;legend=0';
  return `<iframe class="q-nuclide-chart"${details?' data-details':''}${!region&&!legend?' data-overview':''} title="Interaktivt nuklidekart" src="/data/fysikk2/nuklidekart.html?view=exercise&amp;v=20261213-nuklidekart${regionQuery}${detailsQuery}${legendQuery}" loading="lazy" width="620" height="450"></iframe>`;
}
