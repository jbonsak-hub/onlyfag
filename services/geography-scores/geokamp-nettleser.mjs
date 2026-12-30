// Det nettleseren trenger fra motoren. Pakkes av scripts/geokampen/pakk.mjs.
export { OMRADER, NIVAER, OVELSER, fro, tilbud, lagDeck, velgFro, rett, fasit, lagHint, visHint } from './geokamp-motor.mjs';
import { readCatalog, splitLevels } from './mapwiz-live.mjs';
// Stedene og nivåene slik de er satt i JB nå.
export const hentNivaer = async () => splitLevels(await readCatalog());
