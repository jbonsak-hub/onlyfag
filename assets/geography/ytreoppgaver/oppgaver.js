// Oppgavene med egne figurer under Ytre krefter, og hvor de står i lista: [id-en til oppgaven foran (null: først), navn, fil].
// Hver oppgave lastes for seg, så resten virker også om én av dem ikke kan hentes.
const liste = [
  ['to-nedborfelt', 'vannskiller', import('./vannskiller.js?v=1')],
];
export const nye = (await Promise.all(liste.map(async ([etter, navn, fil]) => { try { return { etter, oppgave: (await fil)[navn] }; } catch (feil) { console.error(feil); } }))).filter(x => x?.oppgave);
