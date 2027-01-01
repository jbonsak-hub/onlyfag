/* Oppsettet for Fagsamtale om indre og ytre krefter (geografi/fagsamtale.html). */
import { start } from './app.js?v=6';
import { DYBDE, GRENSER, Kart } from './kart.js?v=6';
import { figur } from './figurer.js?v=7';
import { indre } from './indre.js?v=7';
import { ytre } from './ytre.js?v=7';
import { finn } from './finn.js?v=7';
start({
  steder: [...indre, ...ytre, ...finn], tema: ['indre', 'ytre', 'begge'], hjem: t => `/geografi.html#${t}-sporsmal`, lagring: 'fagsamtale:', Kart, figur, LAG: ['plater', 'piler', 'vulkaner', 'skjelv'],
  forklar(rad, r, paa) {
    if (paa('plater')) rad.push(...Object.values(GRENSER).map(g => r('', g.farge, g.navn)));
    if (paa('vulkaner')) rad.push(r('tr', '#d8261c', 'Vulkan'));
    if (paa('skjelv')) rad.push(...DYBDE.map(d => r('pr', d.farge, 'Skjelv ' + d.navn)));
  },
});
