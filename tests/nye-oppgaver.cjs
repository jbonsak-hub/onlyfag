/* Oppgavene med egne figurer under Indre og Ytre krefter.
   node tests/nye-oppgaver.cjs                     alle oppgavene
   BARE=plata,episenter node tests/nye-oppgaver.cjs  bare disse
   DEL=svar | plass                                 bare svarene eller bare plassen på skjermen
   Hver oppgave har sin egen fil i tests/nye-oppgaver/, som løser deloppgavene riktig og galt. Plassen sjekkes likt for alle her. */
const fs = require('node:fs'), path = require('node:path');
const { start } = require('./nye-oppgaver/felles.cjs');
const mappe = path.join(__dirname, 'nye-oppgaver'), bare = process.env.BARE?.split(','), del = process.env.DEL;
const filer = fs.readdirSync(mappe).filter(f => f.endsWith('.cjs') && f !== 'felles.cjs').map(f => f.slice(0, -4)).filter(n => !bare || bare.includes(n));
(async () => {
  const t = await start(); let feil = 0;
  for (const navn of filer) {
    const oppgave = require(path.join(mappe, navn + '.cjs'));
    for (const [hva, gjor] of [['svar', () => oppgave.svar(t)], ['plass', () => t.plass(oppgave)]]) {
      if (del && del !== hva) continue;
      try { await gjor(); t.rene(); console.log(`ok    ${navn}: ${hva}`); } catch (e) { feil++; console.log(`FEIL  ${navn}: ${hva}\n      ${String(e.message).split('\n').slice(0, 6).join('\n      ')}`); await t.nyttFeilbilde(navn + '-' + hva); }
    }
  }
  await t.slutt(); if (feil) { console.log(feil + ' feil'); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
