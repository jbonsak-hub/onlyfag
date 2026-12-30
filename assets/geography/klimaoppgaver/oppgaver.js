// Oppgavene til vær og klima, i samme rekkefølge som fagstoffet.
import { vaer } from './vaer.js?v=v2';
import { sirkulasjon } from './sirkulasjon.js?v=v2';
import { klimaendring } from './klimaendring.js?v=v2';

export const oppgaver = [...vaer, ...sirkulasjon, ...klimaendring];
