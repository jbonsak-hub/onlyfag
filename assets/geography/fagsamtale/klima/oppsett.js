/* Oppsettet for Fagsamtale om vær og klima. */
import { start } from '../app.js?v=7';
import { VaerKart } from './kart.js?v=4';
import { figur } from './figurer.js?v=6';
import { hekt } from './lag.js?v=4';
import { vaer } from './vaer.js?v=4';
import { klima } from './klima.js?v=4';
import { endring } from './endring.js?v=4';
import { drift } from './drift.js?v=4';
import { finn } from './finn.js?v=4';
start({ steder: [...vaer, ...klima, ...endring, ...drift, ...finn], tema: ['vaer', 'klima', 'endring', 'alt'], standard: 'alt', hjem: () => '/geografi.html#klima-sporsmal', lagring: 'fagsamtale-klima:', Kart: VaerKart, figur, hekt });
