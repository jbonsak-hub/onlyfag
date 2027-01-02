// Oppgavene til vær og klima, i samme rekkefølge som fagstoffet.
import { vaer } from './vaer.js?v=v5';
import { sirkulasjon } from './sirkulasjon.js?v=v5';
import { klimaendring } from './klimaendring.js?v=v5';
import { platedrift } from './platedrift.js?v=v5';

const [foer, ...resten] = klimaendring;
export const oppgaver = [...vaer, ...sirkulasjon, foer, ...platedrift, ...resten];
