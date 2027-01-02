// Oppgavene med egne figurer under Indre krefter, i den rekkefølgen de skal inn i lista (se last.js).
import { hent } from './last.js?v=1';
const stil = navn => new URL(navn + '.css?v=1', import.meta.url).href;
export const nye = await hent([
  [null, 'jordasIndre', import('./jordas-indre.js?v=1'), stil('jordas-indre')],
  ['central-america', 'plata', import('./plata.js?v=1'), stil('plata')],
  ['earthquake-site-effects', 'episenter', import('./episenter.js?v=1'), stil('episenter')],
  ['episenter', 'haitiChile', import('./haiti-chile.js?v=1'), stil('haiti-chile')],
  ['norwegian-bedrock', 'landetStiger', import('./landet-stiger.js?v=1'), stil('landet-stiger')],
], new URL('./KILDER.html', import.meta.url));
