/* Korte skrivemåter for oppgavene i indre.js, ytre.js og finn.js. I flervalg står det riktige svaret først; rekkefølgen stokkes når oppgaven vises. */
export const F = (sp, svar, x) => ({ t: 'forklar', sp, svar, ...x });
export const V = (sp, alt, svar, x) => ({ t: 'valg', sp, alt, svar, ...x });
export const K = (sp, mal, svar, x) => ({ t: 'klikk', sp, mal, svar, ...x });
export const T = (sp, linje, hva, km, svar, x) => ({ t: 'tegn', sp, linje, hva, km, svar, ...x });
export const R = (sp, ledd, svar, x) => ({ t: 'rekke', sp, ledd, svar, ...x });
export const P = (sp, par, svar, x) => ({ t: 'par', sp, par, svar, ...x });
export const A = (sp, [min, max, steg, enhet], riktig, svar, x) => ({ t: 'anslag', sp, min, max, steg, enhet, riktig, svar, ...x });
export const stokk = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const noen = (a, n) => { const v = new Set(stokk(a.map((_, i) => i)).slice(0, n)); return a.filter((_, i) => v.has(i)); };
// Et sted: id, emne, navn, land, [bredde, lengde], km (bredden på utsnittet), innledning, spørsmål
export const sted = (tema, emne) => (id, navn, land, p, km, intro, spm, x) => ({ id, tema, emne, navn, land, p, km, intro, spm, ...x });
