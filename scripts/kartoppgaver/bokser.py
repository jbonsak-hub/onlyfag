"""Skriver utsnittene til assets/geography/kartoppgaver/utsnitt.js, slik at oppgavene kan bruke lengde- og breddegrad."""
import glob, json, os
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/kartoppgaver')
D = {os.path.basename(f)[:-5]: json.load(open(f)) for f in sorted(glob.glob(f'{M}/kart/*.json'))}
OMLAND = [k for k in D if k.startswith('u-')] + ['fk-alpene', 'fk-skandinavia', 'indonesia', 'island', 'japan', 'romerike', 'sornorge', 'verden', 'k-verden']
L = [f"  '{k}': [{', '.join(str(round(v, 8)) for v in d['x'] + d['y'])}]," for k, d in D.items() if 'x' in d]
open(f'{M}/utsnitt.js', 'w').write("""// Laget av scripts/kartoppgaver/bokser.py. Kartutsnitt i normalisert Web Mercator: vest, øst, nord, sør.
export const utsnitt = {
""" + '\n'.join(L) + """
};

// Kart som kan vises rundt de andre når eleven zoomer ut.
export const omland = [""" + ', '.join(f"'{k}'" for k in OMLAND) + """];

// Posisjon i prosent av kartet for en lengde- og breddegrad.
export function p(kart, lengde, bredde) {
  const [x0, x1, y0, y1] = utsnitt[kart];
  let x = lengde / 360 + .5;
  if (x < x0 && x + 1 <= x1) x += 1;
  const y = .5 - Math.log(Math.tan(Math.PI / 4 + bredde * Math.PI / 360)) / 2 / Math.PI;
  return [(x - x0) / (x1 - x0) * 100, (y - y0) / (y1 - y0) * 100];
}
""")
