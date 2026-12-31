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

// Finn munningen når nedbørfeltet er tegnet inn. Kongo har ikke noe stort delta, og Amazonas munner ut mellom store øyer.
const MUNN = {
  donau: ['Klikk på deltaet til Donau.', [45.1, 29.5], 130, 'Donau munner ut i Svartehavet i Romania. Deltaet vokser fortsatt noen meter i året.', 'Feltet smalner av mot utløpet. Se etter grønt, flatt land ved Svartehavet.'],
  mississippi: ['Klikk på deltaet til Mississippi.', [29.2, -89.3], 150, 'Alt vannet i feltet går til slutt gjennom dette smale deltaet i Mexicogolfen.', 'Vannet renner sørover. Se etter en smal tunge av land ut i havet.'],
  ganges: ['Klikk på deltaet til Ganges og Brahmaputra.', [22.3, 90.2], 330, 'De to elvene møtes i Bangladesh og har bygd verdens største delta.', 'Begge elvene ender i Bengalbukta. Se etter mørkegrønt land som er delt opp av brede løp.'],
  amazonas: ['Klikk der Amazonas renner ut i havet.', [0, -50], 420, 'Her ligger store øyer mellom elveløpene. Strømmen i havet fører mye av slammet bort, så landet vokser lite utover.', 'Vannet renner østover, bort fra Andesfjellene.'],
  kongo: ['Klikk der Kongo renner ut i havet.', [-6.05, 12.6], 150, 'Kongo har nesten ikke noe delta. En dyp kløft i havbunnen starter i selve munningen, og slammet raser ned i den.', 'Følg feltet dit det smalner av mot vestkysten.'],
};
export const munning = (hvilken, felt = {}) => { const [sp, p, km, svar, nei] = MUNN[hvilken]; return K(sp, { p: [p], km: Math.max(130, km * .75), nei }, svar, { kart: 'k', tegn: [{ f: 'felt-' + hvilken, farge: '#3fa9f5', dekk: .13, navn: 'Nedbørfeltet' }], fasit: { se: { p, km } }, ...felt }); };
