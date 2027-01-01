# PYTHONPATH=<pygplates> python3 klode_rot.py <mappe med CombinedRotations.rot> <ut.bin> – hvor hver plate lå fra 550 mill. år siden til i dag
# 0–430: platene i forhold til Baltika fra Zahirovic mfl. 2022 (magnetisk ramme, anker 701701). Banen til Norge følger breddegradene fra faktaarkene.
# 430–550: Gondwana fra samme modell. Modellen gjelder egentlig bare for 400–0 og legger Grønland opptil 33° for langt nord før 440, så Laurentia er flyttet sørover til Øst-Grønland ligger på 10° sør (Torsvik og Trench 1991, Peel 2021, GEUS). Baltika (Ahanin og Gilder 2025), Avalonia og Sibir følger publiserte breddegrader og retninger. Lengdegradene er valgt.
import sys, numpy as np, pygplates as pg
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
R = pg.RotationModel(sys.argv[1] + '/CombinedRotations.rot'); ANKER = 701701
T = np.arange(0, 551, 5)
# navn: (plate i modellen, eldste år med data, følger denne lenger tilbake)
PLATER = dict(bal=(302, 430, None), sko=(315, 420, 'gro'), ava=(315, 420, None), gro=(102, 550, None), lau=(101, 550, None), flo=(109, 550, None), alk=(103, 550, None), kar=(2011, 130, 'lau'),
  ibe=(304, 550, None), fra=(305, 550, None), ita=(307, 405, 'afr'), tyr=(522, 405, 'afr'), ira=(505, 550, None), sib=(401, 400, None), kaz=(459, 400, 'sib'), mon=(430, 405, 'aus'), tar=(580, 405, 'aus'), nki=(601, 405, 'aus'), jap=(630, 20, 'nki'),
  ski=(602, 405, 'aus'), ido=(604, 405, 'aus'), sbm=(603, 405, 'aus'), tib=(616, 405, 'ind'), lha=(606, 405, 'ind'), ind=(501, 550, None), ara=(503, 550, None), afr=(701, 550, None), mad=(702, 550, None), sam=(201, 550, None), ant=(802, 550, None), aus=(801, 550, None), nze=(813, 540, 'ant'))
# ---- kvaternioner (w, x, y, z) ----
def m(a, b): w, x, y, z = a; W, X, Y, Z = b; return np.array([w*W-x*X-y*Y-z*Z, w*X+x*W+y*Z-z*Y, w*Y-x*Z+y*W+z*X, w*Z+x*Y-y*X+z*W])
inv = lambda q: q * np.array([1, -1, -1, -1]); n = lambda q: q / np.linalg.norm(q)
def akse(la, lo, v): la, lo, h = np.radians([la, lo, v / 2]); return np.array([np.cos(h), *(np.sin(h) * np.array([np.cos(la)*np.cos(lo), np.cos(la)*np.sin(lo), np.sin(la)]))])
def vri(q, v): w, u = q[0], q[1:]; return v + 2 * np.cross(u, np.cross(u, v) + w * v)
vek = lambda la, lo: np.array([np.cos(np.radians(la))*np.cos(np.radians(lo)), np.cos(np.radians(la))*np.sin(np.radians(lo)), np.sin(np.radians(la))])
def slerp(a, b, u): b = b if a @ b > 0 else -b; return n(a * (1 - u) + b * u)
def modell(p, t):
    if t == 0: return np.array([1., 0, 0, 0])
    r = R.get_rotation(float(t), p, 0, ANKER); la, lo, v = r.get_lat_lon_euler_pole_and_angle_degrees(); return akse(la, lo, v)
def sted(q, la, lo):
    """Hvor et sted ligger etter rotasjonen, og hvor mye det er vridd med klokka."""
    p, k = vri(q, vek(la, lo)), vri(q, vek(la + .5, lo)); o = np.cross([0, 0, 1.], p); o /= np.linalg.norm(o); nord = np.cross(p, o); d = k - p * (k @ p); return np.degrees(np.arcsin(p[2])), np.degrees(np.arctan2(p[1], p[0])), np.degrees(np.arctan2(d @ o, d @ nord))
def legg(la0, lo0, la, lo, az):
    """Rotasjonen som flytter stedet (la0, lo0) til (la, lo) og vrir det az grader med klokka."""
    q = akse(90, 0, lo)
    for a in (akse(0, 90, -la), akse(0, 0, -az), akse(0, 90, la0), akse(90, 0, -lo0)): q = m(q, a)
    return q
def kurve(P, glatt=4):
    """Myk kurve gjennom (tid, verdi)."""
    x, y = zip(*sorted(P)); f = PchipInterpolator(x, y); t = np.arange(-60, 611); v = f(np.clip(t, x[0], x[-1])); v[t < 0] = 2 * v[60] - v[120:60:-1]; v = gaussian_filter1d(v, glatt); return lambda s: float(np.interp(s, t, v))

# ---- banen til Norge (61° N 9° Ø): breddegrad, lengdegrad og retning ----
LAT = kurve([(0, 61), (10, 59), (20, 57), (30, 55), (42, 52.6), (55, 51), (66, 50), (80, 51), (100, 53), (120, 50), (135, 45.6), (150, 43), (160, 45), (170, 47.6), (185, 48.6), (200, 47), (215, 41), (230, 35), (250, 30), (265, 25.4), (280, 20), (300, 15), (320, 8), (330, 4), (340, 0), (350, -5), (358, -8.5), (366, -10), (380, -10), (390, -7.6), (400, -5), (415, -5), (430, -12), (440, -18), (448, -23), (454, -31), (460, -42), (465, -52), (469, -56.5), (474, -55.5), (480, -51), (490, -47.5), (500, -45), (520, -43), (535, -41), (550, -40)], 2.2)
VRI = kurve([(0, 0), (10, -2), (30, -5.5), (50, -4), (66, -2), (80, -2), (100, -4), (120, -6), (140, -10), (150, -13), (160, -21), (170, -29), (180, -37), (190, -45), (200, -48.5), (210, -49.5), (220, -47), (230, -41), (240, -35), (250, -31), (270, -30), (300, -32), (330, -33), (360, -37), (380, -39), (400, -43), (415, -47), (430, -45), (440, -31), (454, 0), (466, 35), (478, 66), (490, 89), (500, 106), (515, 124), (535, 135), (550, 137)], 3.2)
LON = kurve([(0, 9), (10, 7.5), (30, 6), (55, 11), (66, 14), (80, 16.5), (100, 23), (120, 30), (135, 32.5), (150, 32), (160, 28.5), (170, 24), (180, 19.5), (200, 14), (215, 13.5), (230, 17), (250, 22.5), (280, 22), (300, 20), (320, 17), (350, 12), (400, 9), (450, 8), (550, 8)], 4)
def baltika(t): return legg(61, 9, LAT(t), LON(t), VRI(t)) if t else np.array([1., 0, 0, 0])
# Øst-Grønland (72° N 25° V) i forhold til Norge i lengde, 430–550
DLON = kurve([(425, -5), (430, -5), (436, -8), (450, -15), (465, -20), (480, -25), (500, -29), (520, -28), (550, -24)], 3)

def bane(navn):
    p, eldst, folg = PLATER[navn]; ut = []
    for t in T:
        if t <= min(eldst, 430): q = m(baltika(t), m(inv(modell(302, t)), modell(p, t)))
        elif t <= eldst: q = m(L(t) if navn in ('lau', 'gro', 'alk') else Lg(t), modell(p, t))
        else: q = None
        ut.append(q)
    return ut
L430 = m(baltika(430), inv(modell(302, 430)))
lonG = kurve([(t, x) for t, x in zip(range(425, 551, 5), np.unwrap([sted(modell(102, t), 72, -25)[1] for t in range(425, 551, 5)], period=360))], 7)
def L0(t):
    """Fra modellens ramme til vår for 430–550: lengden velges, og skjevheten ved 430 tones bort. Gondwana følger denne."""
    rz = akse(90, 0, LON(t) + DLON(t) - lonG(t)); rz0 = akse(90, 0, LON(430) + DLON(430) - lonG(430)); rest = m(inv(rz0), L430); u = np.clip((t - 430) / 35, 0, 1); u = u * u * (3 - 2 * u); return m(rz, slerp(rest, np.array([1., 0, 0, 0]), u))
BREDDE = kurve([(425, sted(m(L0(430), modell(102, 430)), 72, -25)[0]), (432, sted(m(L0(430), modell(102, 430)), 72, -25)[0]), (440, -10), (550, -10)], 2)
def L(t):
    """Laurentia og Grønland: skjøvet langs meridianen til Øst-Grønland ligger på riktig bredde."""
    la, lo, _ = sted(m(L0(t), modell(102, t)), 72, -25); return m(akse(0, lo + 90, la - BREDDE(t)), L0(t))
# Gondwana flyttes noen grader (innenfor usikkerheten) bort fra Baltika, så kontinentene ikke ligger oppå hverandre
SKYV = kurve([(430, 0), (440, 0), (455, 2.5), (470, 7), (480, 9), (520, 9), (535, 7), (550, 7)], 4); SVING = kurve([(430, 0), (515, 0), (530, -6), (540, -14), (550, -18)], 4)
def Lg(t): return m(akse(0, 98, SKYV(t)), m(akse(90, 0, SVING(t)), L0(t)))
Q = {k: bane(k) for k in PLATER}
# Baltika alene før 430
for i, t in enumerate(T): Q['bal'][i] = baltika(t)
i0 = {t: i for i, t in enumerate(T)}
def frys(navn, hos, t0):
    k = i0[t0]; rel = m(inv(Q[hos][k]), Q[navn][k])
    for i in range(k + 1, len(T)): Q[navn][i] = m(Q[hos][i], rel)
# Skottland hører til Grønland før 430
k = i0[420]; rel = m(inv(Q['gro'][k]), Q['bal'][k])
for i, t in enumerate(T): Q['sko'][i] = Q['bal'][i] if t <= 420 else m(Q['gro'][i], rel)
# Sibir: fra modellen til 400, så etter Cocks og Torsvik 2007: 30° N i silur, ekvator i ordovicium, opp ned og litt sør for ekvator i kambrium
s0 = sted(Q['sib'][i0[395]], 62, 100)
SLA = kurve([(385, sted(Q['sib'][i0[385]], 62, 100)[0]), (395, s0[0]), (420, 29), (440, 24), (460, 12), (480, 2), (500, -6), (520, -9), (550, -12)], 4); az = [sted(Q['sib'][i0[t]], 62, 100)[2] for t in (385, 395)]; lo = [sted(Q['sib'][i0[t]], 62, 100)[1] for t in (385, 395)]
SVR = kurve([(385, az[0]), (395, az[1]), (420, -142), (450, -152), (480, -165), (520, -178), (550, -182)], 4); SLO = kurve([(385, lo[0]), (395, lo[1]), (420, lo[1] - 2), (450, 66), (480, 60), (520, 58), (550, 58)], 5)
for i, t in enumerate(T):
    if t > 395: Q['sib'][i] = legg(62, 100, SLA(t), SLO(t), SVR(t))
frys('kaz', 'sib', 395)
for a, (p, eldst, hos) in PLATER.items():
    if hos and a not in ('sko', 'kaz'): frys(a, hos, eldst)
# Avalonia (England, Wales, Nord-Tyskland): ved kanten av Gondwana til 485, inntil Baltika fra 443
def avalonia():
    g = Q['flo'][i0[495]]; AV = (52, -1.5); mal = legg(*AV, *AVA); rel = m(inv(g), mal)
    for i, t in enumerate(T):
        if t <= 443: Q['ava'][i] = Q['bal'][i]
        else:
            u = np.clip((t - 441) / (498 - 441), 0, 1); u = u * u * (3 - 2 * u); a = sted(Q['bal'][i], *AV); b = sted(m(Q['flo'][i], rel), *AV); d = (b[1] - a[1] + 180) % 360 - 180; v = (b[2] - a[2] + 180) % 360 - 180; Q['ava'][i] = legg(*AV, a[0] + (b[0] - a[0]) * u, a[1] + d * u, a[2] + v * u) if u < 1 else m(Q['flo'][i], rel)
AVA = (-58.5, -66, 20)
if __name__ == '__main__' or True:
    avalonia()
# ---- glatting, mer jo eldre ----
def glatt(q):
    q = np.array(q); 
    for i in range(1, len(q)):
        if q[i] @ q[i - 1] < 0: q[i] = -q[i]
    ut = q.copy()
    for i, t in enumerate(T):
        if t == 0: continue
        s = min(t / 2.5, np.interp(t, [0, 60, 120, 320, 420, 550], [2.2, 2.6, 4, 5, 6, 7])); g = np.exp(-((T - t) / s) ** 2 / 2)
        if 550 - t < 3 * s: g *= np.abs(T - t) <= 550 - t
        ut[i] = n((q * g[:, None]).sum(0))
    return ut
Q = {k: (glatt(v) if k != 'bal' else glatt(v)) for k, v in Q.items()}
if __name__ == '__main__':
    A = np.round(np.stack([Q[k] for k in PLATER]) * 32767).astype('<i2'); A.tofile(sys.argv[2]); print(list(PLATER), A.shape, A.nbytes)
