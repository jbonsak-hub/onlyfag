// Oppgavene med egne figurer under Ytre krefter, i den rekkefølgen de skal inn i lista (se ../indreoppgaver/last.js).
import { hent } from '../indreoppgaver/last.js?v=1';
const stil = navn => new URL(navn + '.css?v=1', import.meta.url).href;
export const nye = await hent([
  ['to-nedborfelt', 'vannskiller', import('./vannskiller.js?v=1'), stil('vannskiller')],
  ['vannskiller', 'vannskillerNorge', import('./vannskiller-norge.js?v=1'), stil('vannskiller')],
], new URL('./KILDER.html', import.meta.url));
