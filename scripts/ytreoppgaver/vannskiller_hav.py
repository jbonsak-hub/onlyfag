"""Hvilket hav regnet når: hver rute får havet der veien ned ender. Grensene mellom havene følger faktaarket (Store norske leksikon).
1 Atlanterhavet  2 Nordsjøen (med Skagerrak og Kattegat)  3 Østersjøen  4 Norskehavet  5 Barentshavet (med Kvitsjøen)  6 Middelhavet (med Adriaterhavet og Marmarahavet)  7 Svartehavet (med Azovhavet)  8 Kaspihavet"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from vannskiller_kart import *
from vannskiller_terreng import X0, Y1, D, W, H
HAV = ['', 'Atlanterhavet', 'Nordsjøen', 'Østersjøen', 'Norskehavet', 'Barentshavet', 'Middelhavet', 'Svartehavet', 'Kaspihavet']
# Havet avgjøres der elva når sjøen. I en fjord er det åpningen ut mot havet som teller, ikke hvor langt inn fjorden går.
# Kysten rundt Nordsjøen: Dunnet Head, Doverstredet, midt gjennom Jylland, Hasenøre–Gniben, rundt Isefjorden, Gilleleje–Kullen, rundt Skälderviken, Stad
NORDSJO = [(-3.37, 58.75), (-4.6, 58.2), (-5.1, 57.1), (-4.2, 56.3), (-3.3, 55.8), (-2.6, 55), (-2, 54), (-1.9, 53), (-1.5, 52), (-.6, 51.45), (.9, 51.3), (1.38, 51.13), (1.86, 50.95), (3, 50.3), (8, 51), (10.3, 53), (10.3, 53.75), (9.3, 53.98), (9.1, 54.5), (9.15, 55.5), (9.5, 56.2), (10.75, 56.13), (11.28, 56.01), (11.5, 55.93), (11.55, 55.68), (11.75, 55.6), (12.15, 55.58), (12.3, 55.8), (12.35, 56.05), (12.31, 56.13), (12.45, 56.3), (12.62, 56.25), (13, 56.2), (13.6, 57.5), (13.5, 59.5), (11, 62.8), (2, 62.8), (-3, 61.5)]
# Porsangerfjorden åpner seg øst for Nordkapp, og hører til Barentshavet
PORSANGER = [(24.7, 69.85), (24.8, 70.4), (24.95, 70.6), (25.4, 70.77), (25.6, 70.9), (25.8, 71), (26.5, 70.6), (26, 69.85)]
def inni(lo, la, P):
    ja = np.zeros(lo.shape, bool)
    for (a, b), (c, d) in zip(P, P[-1:] + P[:-1]): ja ^= ((b > la) != (d > la)) & (lo < (c - a) * (la - b) / (d - b + 1e-12) + a)
    return ja
def hav_ved(lo, la):
    """Havet ved et punkt på kysten."""
    k = np.ones(lo.shape, 'u1')                                                     # Atlanterhavet, hvis ikke noe annet passer
    k[(lo > 9) & (lo < 32) & (la > 53.3) & (la < 66.2)] = 3
    k[inni(lo, la, NORDSJO)] = 2
    stad = 62.19 - .17 * np.clip((lo - 5.1) / .37, 0, 1)                            # langs Stadlandet, så fjordene på Sunnmøre hører til Norskehavet
    k[(la > stad) & (lo > 4) & (lo < 25.78) & ~((lo > 16) & (la < 67))] = 4
    k[(la > 63.3) & (lo >= 25.78) & (lo < 66) & ~((lo < 26.5) & (la < 67))] = 5; k[(la > 63.3) & (lo > 31)] = 5; k[inni(lo, la, PORSANGER)] = 5
    k[((la < 42.6) & (lo > -5.61)) | ((la < 46.1) & (lo > 2.9) & (lo < 20))] = 6
    k[(lo > 27.3) & (lo < 42.5) & (la > 40.85) & (la < 48) & ~((lo < 29.95) & (la < 41.17))] = 7
    k[(lo > 46) & (lo < 56) & (la < 48)] = 8
    return k
def klasser(f):
    """Hav for hver rute. 0 der vannet renner ut av kartet."""
    U = f['U']; w = np.unique(U); hav = f['hav'].ravel(); lo, la = geo(X0 + (w % W + .5) * D, Y1 - (w // W + .5) * D); k = hav_ved(lo, la); k[~hav[w]] = 0
    T = np.zeros(W * H, 'u1'); T[w] = k; return T[U].reshape(H, W)
if __name__ == '__main__':
    f = np.load(f'{RAA}/europa-felt.npz'); K = klasser(f); K[f['hav']] = 0; np.save(f'{RAA}/europa-hav.npy', K)
    F = np.array([[22, 30, 44], [78, 165, 255], [242, 209, 75], [199, 125, 255], [90, 220, 220], [240, 245, 250], [255, 122, 69], [47, 191, 143], [229, 72, 127]], 'u1'); B = F[K]
    A = f['A'].reshape(H, W); B[(A > 3000) & ~f['hav']] = [20, 40, 90]; B[(~f['hav']) & (K == 0)] = [90, 90, 90]
    Image.fromarray(B[::3, ::3]).save(f'{RAA}/hav.png'); print([(HAV[i], int((K == i).sum())) for i in range(1, 9)])
