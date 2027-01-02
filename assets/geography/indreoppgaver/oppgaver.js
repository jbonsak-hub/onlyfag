// Oppgavene med egne figurer under Indre krefter, og hvor de står i lista: [id-en til oppgaven foran (null: først), navn, fil].
// Hver oppgave lastes for seg, så resten virker også om én av dem ikke kan hentes.
const liste = [
  [null, 'jordasIndre', import('./jordas-indre.js?v=1')],
  ['central-america', 'plata', import('./plata.js?v=1')],
  ['earthquake-site-effects', 'episenter', import('./episenter.js?v=1')],
  ['episenter', 'haitiChile', import('./haiti-chile.js?v=1')],
  ['norwegian-bedrock', 'landetStiger', import('./landet-stiger.js?v=1')],
];
export const nye = (await Promise.all(liste.map(async ([etter, navn, fil]) => { try { return { etter, oppgave: (await fil)[navn] }; } catch (feil) { console.error(feil); } }))).filter(x => x?.oppgave);
