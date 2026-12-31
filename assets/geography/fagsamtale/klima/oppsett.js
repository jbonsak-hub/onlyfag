/* Oppsettet for Fagsamtale om vær og klima. */
import { start } from '../app.js?v=4';
import { VaerKart } from './kart.js?v=2';
import { figur } from './figurer.js?v=2';
import { hekt } from './lag.js?v=2';
import { vaer } from './vaer.js?v=2';
import { klima } from './klima.js?v=2';
import { endring } from './endring.js?v=2';
import { finn } from './finn.js?v=2';
start({ steder: [...vaer, ...klima, ...endring, ...finn], tema: ['vaer', 'klima', 'endring', 'alt'], standard: 'alt', hjem: () => '/geografi.html#klima-sporsmal', lagring: 'fagsamtale-klima:', Kart: VaerKart, figur, hekt });
