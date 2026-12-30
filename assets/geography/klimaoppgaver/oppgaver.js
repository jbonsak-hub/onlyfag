// Oppgavene til vær og klima, i samme rekkefølge som fagstoffet.
import { vaer } from './vaer.js?v=v1';
import { sirkulasjon } from './sirkulasjon.js?v=v1';
import { klimaendring } from './klimaendring.js?v=v1';

export const oppgaver = [...vaer, ...sirkulasjon, ...klimaendring];
