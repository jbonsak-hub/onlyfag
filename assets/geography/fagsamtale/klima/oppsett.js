/* Oppsettet for Fagsamtale om vær og klima. */
import { start } from '../app.js?v=5';
import { VaerKart } from './kart.js?v=3';
import { figur } from './figurer.js?v=3';
import { hekt } from './lag.js?v=3';
import { vaer } from './vaer.js?v=3';
import { klima } from './klima.js?v=3';
import { endring } from './endring.js?v=3';
import { finn } from './finn.js?v=3';
start({ steder: [...vaer, ...klima, ...endring, ...finn], tema: ['vaer', 'klima', 'endring', 'alt'], standard: 'alt', hjem: () => '/geografi.html#klima-sporsmal', lagring: 'fagsamtale-klima:', Kart: VaerKart, figur, hekt });
