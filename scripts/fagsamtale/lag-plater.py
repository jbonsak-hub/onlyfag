"""Plategrensene fra globusen på forsiden (Bird 2003), uten grensene rundt småplatene inne i Kina og Andes, som bare forvirrer på dette nivået.
Skriver data/plater.json: [spredning, kollisjon, glide], hver med linjer som differanser i titusendels grader."""
import json, os
HER = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(HER, '../../assets/geography')
BORT = [(-71.2, -27, -62, -12.3), (-74.9, -16.6, -69.9, -11.5), (103, 23.5, 125.5, 59), (100, 20.2, 119.5, 34), (110, 45, 143, 60), (-79.2, -1.5, -71.5, 8.5), (-70.5, -29, -66, -26.5)]
inne = lambda x, y: any(a <= x <= c and b <= y <= d for a, b, c, d in BORT); ut = []; n = [0, 0]
for g in json.load(open(f'{G}/physical-globe/plates.json'))['plates']:
    N = []
    for l in g:
        x = y = 0; bit = []
        for i in range(0, len(l), 2):
            x += l[i]; y += l[i + 1]; n[0] += 1
            if inne(x / 1e4, y / 1e4):
                n[1] += 1
                if len(bit) > 1: N.append(bit)
                bit = []
            else: bit.append((x, y))
        if len(bit) > 1: N.append(bit)
    P = []
    for b in N:
        o = []; px = py = 0
        for a, c in b: o += [a - px, c - py]; px, py = a, c
        P.append(o)
    ut.append(P)
# Bird tegner forkastningen gjennom Palu på Sulawesi som en spredningslinje. Skjelvet i 2018 viste at sidene glir sidelengs (Palu–Koro-forkastningen).
def flytt(boks, fra, til):
    a, b, c, d = boks; bli = []
    for l in ut[fra]:
        x = y = 0; ps = [(x := x + l[i], y := y + l[i + 1]) for i in range(0, len(l), 2)]; deler = []; forrige = None
        for p, q in zip(ps, ps[1:]):
            i = a <= (p[0] + q[0]) / 2e4 <= c and b <= (p[1] + q[1]) / 2e4 <= d
            if i != forrige: deler.append((i, [p])); forrige = i
            deler[-1][1].append(q)
        for i, v in deler: o = [v[0][0], v[0][1]] + [k for p, q in zip(v, v[1:]) for k in (q[0] - p[0], q[1] - p[1])]; (ut[til] if i else bli).append(o)
    ut[fra] = bli
flytt((118.8, -2.6, 121.3, 1.2), 0, 2)
json.dump(ut, open(f'{G}/fagsamtale/data/plater.json', 'w'), separators=(',', ':')); print(n, [len(g) for g in ut], os.path.getsize(f'{G}/fagsamtale/data/plater.json') // 1024, 'kB')
