# python3 klode_kart.py plater.npz <utmappe> [plate|felt|norge]… – bildene kloden trenger i tillegg til høyde og skygge fra fortid/
# klode-plate.webp: R plata, G naboplata, B når landet kom til (3 mill. år per trinn, 255 = alltid).   klode-felt.webp: sju gråtonekart under hverandre (se LAG), i millioner år der ikke annet står (2,2 per trinn)
# klode-norge.webp: avstanden til Norges grense (Natural Earth 1:10 mill.), 0,02 jordradier hver vei, sett rett ned på 69° N 17° Ø
import sys, gzip, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
P = np.load(sys.argv[1]); full, E = P['full'], P['E']; H, W = full.shape; ut = sys.argv[2] + '/'; HVA = sys.argv[3:] or ['plate', 'felt', 'norge']
NAVN = 'bal sko ava gro lau flo alk kar ibe fra ita tyr ira sib kaz mon tar nki jap ski ido sbm tib lha ind ara afr mad sam ant aus nze'.split(); nr = {k: i + 1 for i, k in enumerate(NAVN)}
def naermest(m, maks=900):
    """Avstand i km til nærmeste sanne piksel. Belter med riktig bredde i øst–vest."""
    h, w = m.shape; la = 90 - (np.arange(h) + .5) / h * 180; D = np.zeros((h, w), np.float32); pad = w // 6; kmr = 180 / h * 111.2; rad = int(maks / kmr) + 2; gr = [-90, -84, -79, -74, -68, -61, -53, -44, -33, -18, 0, 18, 33, 44, 53, 61, 68, 74, 79, 84, 90.1]
    for a, b in zip(gr, gr[1:]):
        r = np.nonzero((la >= a) & (la < b))[0]; c = max(np.cos(np.radians((a + b) / 2)), .05); r0, r1 = max(r[0] - rad, 0), min(r[-1] + rad + 1, h); M = np.concatenate([m[r0:r1, -pad:], m[r0:r1], m[r0:r1, :pad]], 1)
        D[r] = 1e4 if not M.any() else nd.distance_transform_edt(~M, sampling=(1, c))[r[0] - r0:r[-1] - r0 + 1, pad:-pad] * kmr
    return D
def plater():
    f = full[::2, ::2]; best = np.full(f.shape, 1e4, np.float32); nabo = np.zeros(f.shape, np.uint8)
    for k in range(1, int(full.max()) + 1):
        m = f == k; d = np.where(m, 1e4, naermest(m, 560)); n = d < best; best = np.where(n, d, best); nabo = np.where(n, k, nabo)
    nabo[best > 520] = 0; return f, nabo, best
# ---- malte felt, 1024 × 512 ----
w, h = 1024, 512; LA, LO = np.meshgrid(90 - (np.arange(h) + .5) / h * 180, (np.arange(w) + .5) / w * 360 - 180, indexing='ij')
def flate(p):
    i = Image.new('L', (w * 4, h * 4), 0); ImageDraw.Draw(i).polygon([((lo + 180) / 360 * w * 4, (90 - la) / 180 * h * 4) for la, lo in p], fill=255); return np.asarray(i.resize((w, h), Image.BOX)).astype(np.float32) / 255
def myk(a, s): return nd.gaussian_filter(a, s, mode=('nearest', 'wrap'))
def mal(grunn, L, s):
    """Maler flatene oppå hverandre: [(verdi, punkter)]. Vektene mykes opp så overgangene blir jevne."""
    a = np.full((h, w), float(grunn), np.float32); v = np.ones((h, w), np.float32)
    for x, p in L: m = myk(flate(p), s); a = a * (1 - m) + x * m
    return a
def belte(L, s):
    a = np.zeros((h, w), np.float32)
    for b, p in L:
        i = Image.new('L', (w * 4, h * 4), 0); ImageDraw.Draw(i).line([((lo + 180) / 360 * w * 4, (90 - la) / 180 * h * 4) for la, lo in p], fill=255, width=int(b / 360 * w * 4), joint='curve'); a = np.maximum(a, myk(np.asarray(i.resize((w, h), Image.BOX)).astype(np.float32) / 255, s))
    return a
# Når fjellene slik de står i dag, ble til
UNG = [(30, [(50, -12), (50, 20), (36, 45), (28, 60), (30, 15), (34, -12)]), (22, [(44, 36), (42, 50), (36, 60), (26, 62), (28, 50), (37, 40)]), (25, [(52, 80), (52, 104), (45, 108), (40, 96), (36, 104), (30, 105), (22, 101), (15, 98), (20, 92), (26, 86), (29, 78), (33, 70), (28, 64), (36, 62), (42, 70), (46, 78)]),
  (30, [(13, -74), (8, -70), (0, -74), (-14, -66), (-24, -63), (-36, -67), (-56, -66), (-56, -77), (-30, -74), (-16, -76), (-4, -82), (8, -80)]), (60, [(70, -165), (70, -130), (62, -122), (50, -112), (38, -102), (26, -98), (16, -92), (14, -98), (30, -118), (48, -126), (58, -140), (54, -168)]), (14, [(18, -106), (16, -84), (6, -76), (6, -84), (14, -96)]),
  (14, [(46, 138), (46, 148), (34, 143), (30, 128), (36, 130)]), (12, [(2, 128), (0, 142), (-8, 156), (-12, 152), (-6, 136)]), (10, [(-33, 165), (-36, 180), (-48, 172), (-47, 164)]), (22, [(16, 36), (14, 46), (2, 42), (-14, 38), (-16, 32), (-2, 28), (8, 34)]), (15, [(20, 116), (8, 128), (-12, 126), (-10, 104), (6, 94), (8, 98), (-2, 106)]),
  (120, [(74, 110), (72, 160), (58, 165), (54, 136), (66, 126)]), (40, [(62, 155), (62, 165), (50, 160), (50, 154)]), (60, [(-70, 160), (-78, 150), (-87, 180), (-87, -60), (-62, -52), (-64, -66), (-78, -100), (-80, -170)])]
GAMMEL = [(260, [(72, 84), (72, 110), (62, 114), (60, 96), (64, 86)]), (200, [(-16, 142), (-30, 153), (-39, 150), (-36, 143), (-22, 142)])]
# Fjellkjedene fra kaledonsk tid (428–390) og da Pangea ble samlet (330–270)
KAL = [(7, [(58.6, 5.5), (61, 7), (63.5, 10.5), (66.5, 14), (69.5, 20), (71, 26)]), (4.5, [(61, 2), (65, 7), (69, 14)]), (7.5, [(70.5, -25), (74, -23), (77, -21), (80.5, -19)]), (4, [(77, -13), (72, -17), (68, -24)]), (4, [(54.4, -8), (57, -5), (59.5, -2.5), (61.5, 0)]), (4, [(77, 15), (80, 16)])]
VAR = [(4.5, [(38, -7), (42.5, -6.5), (43, -3)]), (6, [(48, -4), (46, 2), (48.5, 8), (50, 13), (49.5, 16)]), (3, [(50.6, -4.5), (51.5, -8)]), (5, [(33, -87), (36, -82), (40, -77.5), (44, -72), (47.5, -65), (49, -57)]), (4, [(34.5, -97), (34.6, -92.5)]), (5, [(31, -8), (33, -3), (35, 3)]), (4, [(25, -13), (18, -13), (12, -11)]), (5, [(50, 58.5), (56, 59), (62, 60), (67, 64), (72, 57), (75, 60)]), (4, [(42, 68), (43, 80), (44, 92)])]
# Land som er yngre enn dette
FODT = [(310, [(47.5, 29), (47, 40), (49.5, 50), (50, 59), (45, 66), (36, 66), (34, 50), (40.5, 42), (42, 34), (44.5, 28)]), (310, [(75, 64), (74, 80), (64, 84), (52, 78), (50, 62), (57, 62.5), (68, 66)]), (440, [(56, 62), (54, 80), (45, 86), (40, 76), (41, 64), (50, 60)]), (160, [(75, 125), (73, 180), (58, 180), (43, 150), (43, 138), (54, 135), (60, 136), (66, 126)]), (70, [(63, 156), (63, 176), (54, 168), (44, 154), (44, 145), (51, 141), (55, 143), (50, 152)]),
  (150, [(72, -180), (71, -156), (69, -140), (62, -137), (59, -135), (50, -124), (34, -117), (21, -103), (20, -112), (34, -126), (52, -136), (56, -152), (50, -180)]), (180, [(22, -107), (24, -98), (19, -94), (14, -93), (14, -106)]), (70, [(18, -93), (17, -82), (11, -82), (11, -88), (13, -93)]), (17, [(11.5, -87), (11, -82), (10.2, -79), (9.6, -75.8), (7.4, -75.8), (5, -77), (4, -80), (7, -84), (9.5, -87)]), (60, [(24.5, -86), (24, -74), (19, -58), (10, -58), (10.6, -64), (15, -72), (17, -84)]), (150, [(13, -76), (9, -72), (2, -76), (-5, -79.5), (-5, -84), (6, -80)]),
  (20, [(68, -28), (68, -11), (62, -11), (62, -28)]), (20, [(44, -35), (44, -22), (34, -22), (34, -35)]), (20, [(34, -22), (34, -12.2), (26, -12.4), (26, -22)]), (16, [(19, -28), (19, -20), (13, -20), (13, -28)]), (6, [(25, -165), (25, -150), (15, -150), (15, -165)]), (6, [(4, -95), (4, -86), (-4, -86), (-4, -95)]), (9, [(-17, 53), (-17, 66), (-24, 66), (-24, 53)]), (40, [(-44, 48), (-44, 80), (-56, 80), (-56, 48)]), (16, [(-5, -20), (-5, -2), (-42, -2), (-42, -20)]), (40, [(-52, -46), (-52, -22), (-62, -22), (-60, -42)]), (30, [(80, -16), (80, -2), (68, -2), (69, -14)]),
  (130, [(46.5, 138.6), (46, 149), (36, 143), (30, 133), (28, 126), (34, 127.8), (36.5, 131.5), (42, 137.5)]), (8, [(26, 119.9), (26, 123), (21, 123), (21, 119.9)]), (45, [(20, 117), (20, 128), (4, 128), (4, 120), (8, 116.5)]), (28, [(4, 117.6), (4, 131), (-7, 131), (-7, 117.6)]), (45, [(-5.6, 104), (-6, 117), (-7.5, 126), (-12, 126), (-10, 104)]), (30, [(1, 130), (0, 140), (-3.6, 146), (-8, 149), (-13, 156), (-13, 170), (2, 160)]), (35, [(-8, 155), (-8, 180), (-23, 180), (-23, 162), (-13, 158)]), (35, [(-10, -180), (-10, -140), (-30, -140), (-30, -180)]), (40, [(22, 138), (22, 150), (0, 150), (4, 130), (10, 132)]), (60, [(14, 91), (14, 95), (6, 95), (6, 91)])]
# Sokkel som var land til bruddet kom: (sjø etter, land fra, flate)
LUKK = [(150, 424, [(62, -1), (62.5, 6), (66, 14), (70, 20), (72, 14), (78, -2), (82, -6), (80, -22), (70, -24), (66, -34), (59, -42), (58, -20), (59, -6)]), (165, 424, [(62, -2), (62, 5), (58, 8), (54, 8), (52.5, 4), (54, 0), (58, -2)]), (85, 600, [(59, -44), (62, -51), (70, -56), (78, -72), (80, -66), (76, -80), (66, -62), (60, -62), (53, -54), (50, -46)]), (125, 310, [(54, -56), (52, -40), (42, -46), (40, -62), (46, -64)]), (125, 310, [(56, -24), (54, -6), (49, 2), (43, 0), (44, -2), (36, -6), (36, -16), (46, -18)]), (185, 312, [(44, -68), (40, -60), (24, -72), (24, -82), (32, -84), (40, -76)]), (185, 312, [(36, -4), (36, -16), (22, -24), (8, -22), (8, -12), (20, -14), (32, -6)]), (165, 312, [(32, -98), (31, -82), (24, -79), (16, -86), (18, -98)]),
  (112, 620, [(10, -60), (6, -44), (-4, -28), (-12, -30), (-40, -48), (-56, -50), (-56, -70), (-38, -60), (0, -52)]), (112, 620, [(8, -20), (-2, -2), (-4, 4), (-20, 6), (-38, 12), (-40, 30), (-30, 36), (-30, 16), (2, 12), (6, -4), (10, -12)]), (160, 620, [(-38, 24), (-36, 40), (-12, 54), (4, 54), (14, 56), (12, 44), (-4, 36), (-16, 34), (-32, 26)]), (150, 620, [(-8, 46), (-10, 56), (-28, 52), (-28, 40), (-16, 40)]), (128, 620, [(10, 68), (22, 62), (24, 92), (6, 86), (4, 76)]), (130, 620, [(-58, -20), (-60, 88), (-72, 88), (-74, -20)]), (92, 620, [(-60, 88), (-60, 165), (-76, 168), (-72, 88)]), (92, 620, [(-30, 112), (-32, 138), (-38, 148), (-46, 150), (-44, 130), (-38, 110)]), (132, 620, [(-16, 108), (-18, 124), (-34, 118), (-38, 110), (-26, 106)]), (82, 620, [(-20, 150), (-38, 148), (-48, 148), (-46, 156), (-22, 160)]), (82, 620, [(-16, 156), (-34, 156), (-54, 164), (-54, 179), (-30, 179)]), (26, 620, [(30, 31), (28, 36), (12, 46), (14, 56), (10, 52), (10, 42), (20, 35)]), (95, 620, [(-60, -75), (-60, -40), (-76, -20), (-78, -70)])]
# Innlandsisen på sitt største for rundt 21 000 år siden (grovt)
IS = [[(51.5, -11), (51.6, -4), (53, 0), (55, 4), (55.5, 9), (53, 12), (52.5, 18), (54, 26), (57.5, 34), (61, 42), (65, 48), (69, 55), (73, 66), (77, 72), (81, 66), (82, 30), (81, 8), (77, 8), (71, 14), (66, 8), (62.5, 2), (61, -6), (57, -11)], [(80, -60), (77, -74), (66, -60), (58, -58), (50, -52), (45.5, -56), (42, -66), (40.5, -74), (41, -82), (39.5, -88), (43, -94), (45.5, -100), (48, -110), (47.5, -122), (50, -129), (56, -136), (59.5, -148), (57, -158), (61, -158), (63, -146), (64.5, -138), (68, -136), (72, -126), (77, -120), (82, -92), (83.3, -70)], [(64.6, -25), (66.8, -23), (66.8, -14), (63, -14), (63, -24)]]
def ungt():
    """Land som kom til siden: avstanden inn i det gamle landet (128 på kanten, 0,6 per km, ujevn kyst), og alderen på det nye landet som ligger nærmest (3 mill. år per trinn)."""
    R = np.random.default_rng(11); kyst = sum(k * (lambda q: q / q.std())(nd.gaussian_filter(R.standard_normal((h, w)), (s, s * 1.5), mode=('nearest', 'wrap'))) for s, k in [(5, 40), (2.4, 28), (1.2, 15)]); best, ald = np.full((h, w), 1e4, np.float32), np.full((h, w), 765., np.float32)
    for x, p in sorted(FODT, key=lambda q: -q[0]): m = flate(p) > .4; d = naermest(m, 700) - naermest(~m, 700); n = (d < best) | (d < -60); best = np.where(n, d, best); ald = np.where(n & (d < 330), x, ald)
    return np.clip(128 + .6 * (best + np.clip(kyst, -120, 120) - 20), 0, 255), ald / 3
def felter():
    _, _, avst = plater(); a = np.asarray(Image.fromarray(np.minimum(avst, 210).astype(np.float32)).resize((w, h), Image.BOX)); G = {'avst': a * 1.2}
    G['ung'] = mal(130, GAMMEL + UNG, 2.2) / 2.2; G['kal'] = belte(KAL, 3.2) * 330; G['var'] = belte(VAR, 3) * 330
    f = np.full((h, w), 255, np.float32)
    G['fodt'] = ungt()[0]; til, fra, vekt = np.zeros((h, w), np.float32), np.zeros((h, w), np.float32), np.zeros((h, w), np.float32)
    for x, y, p in LUKK: m = myk(flate(p), 3); n = m > vekt; til = np.where(n, x / 2.2, til); fra = np.where(n, y / 2.2, fra); vekt = np.maximum(vekt, m)
    til = np.where(vekt < .25, 255, myk(til, 1.2)); G['lukktil'] = np.where(vekt < .25, 255, til); G['lukkfra'] = np.where(vekt < .25, 0, myk(fra, 1.2))
    i = np.zeros((h, w), np.float32)
    for p in IS: m = flate(p) > .5; i = np.maximum(i, np.where(m, .12 + .88 * np.minimum(naermest(~m, 2600) / 1150, 1) ** .6, 0))
    G['is'] = myk(i, 1.6) * 255; return G
LAG = ['avst', 'ung', 'kal', 'var', 'fodt', 'lukktil', 'lukkfra', 'is']
if 'plate' in HVA: f, n, _ = plater(); Image.fromarray(np.stack([f, n, np.repeat(np.repeat(np.round(ungt()[1]), 2, 0), 2, 1)], -1).astype(np.uint8)).save(ut + 'klode-plate.webp', lossless=True, quality=100, method=6)
if 'felt' in HVA: G = felter(); Image.fromarray(np.concatenate([np.clip(np.round(G[k]), 0, 255) for k in LAG]).astype(np.uint8)).save(ut + 'klode-felt.webp', quality=82, method=6)
if 'norge' in HVA:
    land = json.load(gzip.open(__file__.rsplit('/scripts/', 1)[0] + '/assets/geography/sources/worldle/countries-10m.json.gz'))['Norge']['polygons']; n, S = 1024, .2216; im = Image.new('L', (n, n), 0); la0, lo0 = np.radians([69, 17])
    for pol in land:
        r = np.radians(np.array(pol[0])); lo, la = r[:, 0] - lo0, r[:, 1]; x, y, z = np.cos(la) * np.sin(lo), np.cos(la0) * np.sin(la) - np.sin(la0) * np.cos(la) * np.cos(lo), np.sin(la0) * np.sin(la) + np.cos(la0) * np.cos(la) * np.cos(lo)
        if z.min() > .9 and max(abs(x).max(), abs(y).max()) < S: ImageDraw.Draw(im).polygon([((a / S + 1) * n / 2 - .5, (1 - b / S) * n / 2 - .5) for a, b in zip(x, y)], fill=1)
    m = np.asarray(im) > 0; d = (nd.distance_transform_edt(m) - nd.distance_transform_edt(~m)) * 2 * S / n; Image.fromarray(np.clip(np.round(127.5 + d / .02 * 127.5), 0, 255).astype(np.uint8)).resize((256, 256), Image.BOX).save(ut + 'klode-norge.webp', quality=90, method=6)
