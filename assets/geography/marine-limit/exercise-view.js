import {geographicToUTM} from './projection.js?v=20261101-2';

export function exerciseMapView(params, compact) {
  if (params.get('embed') !== 'exercise') return null;

  if (compact) {
    document.body.classList.add('exercise-map');
    document.body.setAttribute('data-info-native', '');
    const layers = document.querySelector('.layers');
    const legend = document.querySelector('.legend');
    layers.open = false;
    layers.querySelector('summary').textContent = 'Kartlag';
    if (legend) {
      layers.addEventListener('toggle', () => {
        if (layers.open) legend.open = false;
      });
      legend.addEventListener('toggle', () => {
        if (legend.open) layers.open = false;
      });
    }
  }

  const lon = Number(params.get('lon'));
  const lat = Number(params.get('lat'));
  const km = Number(params.get('km'));
  if (!(lon >= 4 && lon <= 32 && lat >= 57 && lat <= 72 && km >= 2 && km <= 1800)) return null;
  const [east, north] = geographicToUTM(lon, lat);
  return {x: east, y: -north, metres: km * 1000};
}
