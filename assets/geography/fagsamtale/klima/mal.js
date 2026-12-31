/* Kartmål som regnes ut fra værdataene, og steder som brukes flere ganger. */
import { hentVaer, klimaI } from './felt.js?v=3';
import { km } from '../../geokampen/klode.js?v=6';
export * from '../mal.js?v=5';
export const PROV = 'Prøv en gang til.';
/** Nærmeste høytrykk eller lavtrykk på værkartet som vises. */
export const senter = (L, rekke = 650) => ({ test(p, { slakk, kart }) { const M = kart.finnMerker()?.ut || [], D = M.map(m => [km(p, m), m]).sort((a, b) => a[0] - b[0]), n = D.find(d => d[1].L === L), ok = !!n && n[0] <= Math.max(rekke, slakk * 2); return { ok, sone: n?.[1], tekst: D[0]?.[0] < rekke ? `Her er det et ${L ? 'høytrykk' : 'lavtrykk'}. Se hvilken vei vinden går rundt det. ${PROV}` : `Se etter lukkede ringer av linjer. ${PROV}` }; } });
/** Et sted der klimaet oppfyller et krav: krav(k, p) gir true eller en forklaring på hvorfor stedet ikke passer. k = { t[12], p[12], aar, kald, varm }. */
export const klimakrav = krav => ({ async test(p) { const k = await klimaI(p), r = krav(k, p); return { ok: r === true, sone: { p, k }, tekst: r === true ? null : r + ' ' + PROV }; } });
/** Et punkt i ett av datasettene. */
export const feltkrav = (sett, krav) => ({ async test(p) { const V = await Promise.all(sett.map(hentVaer)), r = await krav(...V.map(v => v.felt), p); return { ok: r === true, sone: { p }, tekst: r === true ? null : r + ' ' + PROV }; } });
