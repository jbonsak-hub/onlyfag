// Oppgavene med egne figurer under Indre krefter, og hvor de står i lista. `etter` er id-en til oppgaven foran. Uten `etter` står oppgaven først.
import { jordasIndre } from './jordas-indre.js?v=1';
import { plata } from './plata.js?v=1';
import { episenter } from './episenter.js?v=1';
import { haitiChile } from './haiti-chile.js?v=1';
import { landetStiger } from './landet-stiger.js?v=1';

export const nye = [
  { oppgave: jordasIndre },
  { etter: 'central-america', oppgave: plata },
  { etter: 'earthquake-site-effects', oppgave: episenter },
  { etter: 'episenter', oppgave: haitiChile },
  { etter: 'norwegian-bedrock', oppgave: landetStiger },
];
