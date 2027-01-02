// Henter oppgavene med egne figurer. Hver oppgave har sin egen fil og sin egen stil, så resten virker også om én av dem ikke kan hentes.
const stiler = new Map();
function stil(adresse) {
  if (!stiler.has(adresse)) stiler.set(adresse, new Promise(ferdig => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: adresse, onload: ferdig, onerror: ferdig }))));
  return stiler.get(adresse);
}
/** liste: [id-en til oppgaven foran (null: først), navnet som eksporteres, import av fila, adressen til stilen]. kilder: siden som «Kilder» under figurene åpner. */
export async function hent(liste, kilder) {
  const figur = new URL('./figur.css?v=1', import.meta.url).href;
  const nye = (await Promise.all(liste.map(async ([etter, navn, fil, css]) => {
    try { const [modul] = await Promise.all([fil, stil(figur), stil(css)]); return { etter, oppgave: modul[navn] }; } catch (feil) { console.error(feil); }
  }))).filter(x => x?.oppgave);
  for (const { oppgave } of nye) for (const { kart } of [oppgave, ...oppgave.parts]) if (kart) kart.kildelenke ??= new URL('#' + oppgave.id, kilder).href;
  return nye;
}
