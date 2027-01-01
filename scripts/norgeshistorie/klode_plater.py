# PYTHONPATH=<pygplates> python3 klode_plater.py <mappe med static_polygons.shp> <hoyde.webp> <ut.npz> – hvilken plate hvert sted hører til
# De små platene i Zahirovic mfl. 2022 er slått sammen til 32 som flytter seg omtrent likt. England og Skottland er delt langs Iapetussømmen.
import sys, numpy as np, pygplates as pg
from PIL import Image, ImageDraw
from scipy import ndimage as nd
W, H = 4096, 2048
NAVN = 'bal sko ava gro lau flo alk kar ibe fra ita tyr ira sib kaz mon tar nki jap ski ido sbm tib lha ind ara afr mad sam ant aus nze'.split()
MED = dict(bal=[302, 301, 390, 311, 309, 330, 372, 373, 404, 551, 319], gro=[102, 907], lau=[101, 107, 154, 178, 173, 108, 104, 105, 215, 176, 16130, 16140, 16141, 6662, *range(120, 125), 141, *range(16101, 16125)], flo=[109, 233, 2004], alk=[103, 113, 43300, 43301, 42300, 42200, 42201, 42101, 42102, *range(18102, 18204)],
  ibe=[304, 329, 320, 306], fra=[305, 374, 375, 344], ita=[307, 3071, 308, 328, 322, 323, 3307, 334, 337, 338, 340, 346, 347, 349, 3022, 3446], tyr=[522, 525, 526, 520, 521], ira=[505, 506, 50601, 50602], sib=[401, 406, 43101, 43102, 43202, 43203, 43200, 43201, 43205, 43206, 43207, 43400, 44100, 44101, 44102, 44103, 42400, 619, 622],
  kaz=[*range(458, 469), 450], mon=[430, 453, 454, 455], tar=[580, 451, 456, 457, 590], nki=[601], jap=[*range(625, 633), 636, 659], ski=[602, 612, 613, 649, 648, 60201, 677], ido=[604, *range(60401, 60410), 64701, 614, *range(61401, 61420), 673, 67301, 67350, 67352, 657, 65702, 68601, 735, 736, 737, 668, 669, 667, 566, 565, 674, 678, 679, 680, 646, 652, 651, 608, 664, 676, 687, 675],
  sbm=[603, 60302, 60301, 647], tib=[616, 61601, 591], lha=[606, 607, 7250], ind=[501, 502], ara=[503, 508], afr=[701, 714, 715, 709, 712, 713, 710, 706, 718, 720, 721, 7701], mad=[702, 704], sam=[201, 202, 2901, 283, 290, 291, 28800, 28900, 28011, 2881, 2891, 29800, 2030, 2041, 293, 815, 817, 818, 8184], ant=[802, 804, 811, 812, 514], nze=[813, 833, 869, 868, 8064, 8065, 80613, 834, 835, 844, 845, 866, 879, 883, 889, 890, 887])
gr = {p: k for k, v in MED.items() for p in v}
def gruppe(p):
    if p in gr: return gr[p]
    if 2000 <= p < 2060: return 'kar'
    if p == 315: return 'sko'
    return 'aus' if 800 <= p < 900 or p in (615, 681, 684, 698, 697, 69702, 699, 610, 611, 61501, 61502, 670, 763, 765) else None # resten får samme plate som naboen
ras = lambda P, I, v: ImageDraw.Draw(I).polygon([((lo + 180) / 360 * W - .5, (90 - la) / 180 * H - .5) for la, lo in P], fill=v)
kont, alder, hav, halder = (Image.new('I', (W, H), 0) for _ in range(4)); ukjent = {}
for f in pg.FeatureCollection(sys.argv[1] + '/static_polygons.shp'):
    p, t, b = f.get_reconstruction_plate_id(), f.get_valid_time()[0], f.get_feature_type().get_name() == 'Basin'; g_ = gruppe(p)
    if not b and not g_: ukjent[p] = ukjent.get(p, 0) + sum(g.get_area() for g in f.get_geometries()) * 40.6
    for g in f.get_geometries():
        if not b and not g_: continue
        for q in pg.DateLineWrapper(0).wrap(g, 1):
            P = [(x.get_latitude(), x.get_longitude()) for x in q.get_exterior_points()]
            if len(P) > 2: ras(P, hav if b else kont, p if b else NAVN.index(g_) + 1); ras(P, halder if b else alder, int(min(t, 4000)))
print('uten gruppe:', {k: round(v, 2) for k, v in ukjent.items() if v > .03})
# Iapetussømmen (Shannon, Solway, Berwick), Tornquistlinja og den rheiske sømmen (Cornwall, Mosel)
IAP = [(52.6, -10.5), (53.7, -6.3), (54.6, -4.6), (54.95, -3.3), (55.8, -1.9), (56.3, 1.8)]
ras(IAP + [(55.6, 5.2), (54.9, 8.4), (54.4, 11.5), (54.0, 14.3), (52.9, 16.8), (51.2, 16.6), (50.7, 12), (50.2, 8), (49.8, 5.5), (50.2, 2), (50, -2), (49.9, -5.7), (49.3, -9.5), (49.3, -14), (51.5, -16), (52.6, -14)], kont, NAVN.index('ava') + 1)
ras(IAP + [(58.6, 1.6), (61.4, 1), (62.6, -1.5), (63, -10), (60, -20), (56, -24), (52.6, -18), (52.6, -14)], kont, NAVN.index('sko') + 1)
k = np.asarray(kont).copy(); a = np.asarray(alder); s = np.asarray(hav)
h = np.asarray(Image.open(sys.argv[2]).convert('L')).astype(float); mm = (h - 128) / 127; E = mm * np.abs(mm) * 6000
# hull i Arktis, Nordsjøen og lignende får samme plate som nærmeste kontinent
la = 90 - (np.arange(H) + .5) / H * 180; w = np.clip(np.cos(np.radians(la)), .05, 1)
def naermest(maske):
    """Nærmeste piksel der maska er sann, med riktig bredde i øst–vest (grovt: fem belter)."""
    I = np.zeros((2, H, W), np.int32); D = np.zeros((H, W), np.float32); pad = 400
    for lo_, hi_ in [(0, 20), (20, 40), (40, 55), (55, 65), (65, 72), (72, 78), (78, 83), (83, 90.1)]:
        for hemi in (1, -1):
            r = np.nonzero((np.abs(la) >= lo_) & (np.abs(la) < hi_) & (la * hemi >= 0))[0]
            if not len(r): continue
            c = np.cos(np.radians(min((lo_ + min(hi_, 89)) / 2, 88))); r0, r1 = max(r[0] - 260, 0), min(r[-1] + 261, H); m = np.concatenate([maske[r0:r1, -pad:], maske[r0:r1], maske[r0:r1, :pad]], 1)
            d, ix = nd.distance_transform_edt(~m, sampling=(1, c), return_indices=True); j = slice(r[0] - r0, r[-1] - r0 + 1); D[r[0]:r[-1] + 1] = d[j, pad:-pad]; I[0, r[0]:r[-1] + 1] = ix[0][j, pad:-pad] + r0; I[1, r[0]:r[-1] + 1] = (ix[1][j, pad:-pad] - pad) % W
    return D * 180 / H * 111.2, I
if __name__ == '__main__':
    _, I = naermest(k > 0); full = k[I[0], I[1]]; np.savez_compressed(sys.argv[3], full=full.astype(np.uint8), kont=k.astype(np.uint8), alder=a.astype(np.int16), hav=s, halder=np.asarray(halder).astype(np.int16), E=E.astype(np.float32))
    R = np.random.default_rng(4); pal = R.integers(70, 255, (40, 3)); im = pal[full] * np.where(E > 0, 1, np.where(E > -5500, .6, .28))[..., None]; Image.fromarray(im.astype(np.uint8)).resize((2048, 1024)).save(sys.argv[3].replace('.npz', '.png'))
