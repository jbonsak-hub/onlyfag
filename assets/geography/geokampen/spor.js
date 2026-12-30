/* Kjennetegn på en oppgave. Motoren bruker dem til å styre unna det spilleren nettopp har sett.
   `p` er oppgaven, og `f` er fasiten. En rad begynner med øvelsen («flagg:Kenya»), med @ for landet eller
   stedet det handler om, eller med = for et svaralternativ. */
const kort = s => String(s ?? '').replace(/\s*\([^()]*\)/g, '').replace(/^Delstaten /, '').trim();
export function kjennetegn(mode, p, f = {}) {
  const svar = String(f.feedback ?? f.reveal ?? '').split(' · '), valg = Array.isArray(p.options) ? p.options.map(o => typeof o === 'string' ? o : o.n) : [];
  const [id, ting, alt = []] = {
    flagg: () => [svar[0], [svar[0]], valg], hovedsteder: () => [svar[0], svar.slice(0, 2), valg], steder: () => [svar[0], [svar[0]], valg], ovenfra: () => [svar[0], [svar[0]], valg],
    mapwiz: () => [kort(p.name), [kort(p.name), kort(f.name)]], kart: () => [p.name, [p.name]], worldle: () => [f.reveal || svar[0], [f.reveal || svar[0]]], tradle: () => [svar[0], [svar[0]]],
    streetview: () => [p.key, [kort(f.city || svar[0]), f.country || svar[1]]], travle: () => [p.start + '–' + p.end, [], [p.start, p.end]], geogrid: () => [null, [], [...(p.rows || []), ...(p.cols || [])].map(String)],
    avstand: () => [[p.hva || 'km', p.a?.n, p.b?.n, p.land, p.navn].filter(Boolean).join(' '), [p.a?.n, p.b?.n, p.land, p.navn]], ranger: () => [p.maal + ' ' + valg.slice().sort().join(), [], valg]
  }[mode]?.() || [null, []];
  const t = [...new Set(ting.filter(Boolean))]; return { id: id && mode + ':' + id, ting: t, alt: alt.filter(a => a && !t.includes(a)) };
}
export const rader = ({ id, ting, alt }) => [...(id ? [id] : []), ...ting.map(t => '@' + t), ...alt.map(a => '=' + a)].map(s => s.slice(0, 80));
