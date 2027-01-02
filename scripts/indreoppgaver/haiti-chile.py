"""Data til oppgaven «To jordskjelv i 2010» (assets/geography/indreoppgaver/haiti-chile.js).

  python haiti-chile.py hus                 de to testhusene på ristebordet -> data/haiti-chile-hus.bin
  RAA=/en/mappe python haiti-chile.py kart  kartene og jordkloden -> bilder/haiti-chile-*.webp
  RAA=/en/mappe python haiti-chile.py data  hvor folk bor på Sør-Haiti -> data/haiti-chile-kart.json

HUSENE er regnet ut, ikke tegnet for hånd. Hver murstein, søylebit og dekkebit er et stivt rektangel i et snitt langs fasaden. De er bundet sammen av fuger og jern:
  - Mørtel sprekker med en gang strekket eller skjæret blir for stort. Etterpå er det bare trykk og friksjon igjen.
  - Jernet gir etter seigt, og ryker når det er dratt for langt ut.
  - Svake blokker og svake søylender knuser når trykket varer for lenge. Da faller de ut av veggen, eller blir liggende som mindre biter.
Begge husene får nøyaktig den samme bevegelsen i bakken (0,4 g på det meste, som målt i Concepción). Bare byggemåten er forskjellig. Styrkene er valgt så husene oppfører seg slik fagfolk
beskriver skadene i Port-au-Prince og Chile, så dette er en forenklet modell og ikke en beregning av bestemte hus. Dybden i bildet (ut og inn av fasaden) legges på i nettleseren."""
import gzip, json, os, sys, time
from math import cos, sin, sqrt
import numpy as np, numba as nb
ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/indreoppgaver')
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../kartoppgaver'))

@nb.njit(cache=True, fastmath=True)
def treff(xa, ya, ca, sa, hxa, hya, xb, yb, cb, sb, hxb, hyb, ut):
    """Kontaktpunkter mellom to rektangler (skilleakser og klipping). ut: [x, y, dybde, nx, ny, id] per punkt. Normalen peker fra a mot b."""
    dx = xb - xa; dy = yb - ya
    ax = ca * dx + sa * dy; ay = -sa * dx + ca * dy; bx = cb * dx + sb * dy; by = -sb * dx + cb * dy
    c00 = ca * cb + sa * sb; c01 = -ca * sb + sa * cb; c10 = -sa * cb + ca * sb; c11 = sa * sb + ca * cb
    a00 = abs(c00); a01 = abs(c01); a10 = abs(c10); a11 = abs(c11)
    fax = abs(ax) - hxa - (a00 * hxb + a01 * hyb)
    if fax > 0: return 0
    fay = abs(ay) - hya - (a10 * hxb + a11 * hyb)
    if fay > 0: return 0
    fbx = abs(bx) - (a00 * hxa + a10 * hya) - hxb
    if fbx > 0: return 0
    fby = abs(by) - (a01 * hxa + a11 * hya) - hyb
    if fby > 0: return 0
    # beste akse, med litt forkjærlighet for den forrige så den ikke hopper fram og tilbake
    akse = 0; s = fax; nx = ca if ax > 0 else -ca; ny = sa if ax > 0 else -sa
    if fay > .95 * s + .01 * hya: akse = 1; s = fay; nx = -sa if ay > 0 else sa; ny = ca if ay > 0 else -ca
    if fbx > .95 * s + .01 * hxb: akse = 2; s = fbx; nx = cb if bx > 0 else -cb; ny = sb if bx > 0 else -sb
    if fby > .95 * s + .01 * hyb: akse = 3; s = fby; nx = -sb if by > 0 else sb; ny = cb if by > 0 else -cb
    if akse < 2:
        fnx, fny = nx, ny
        if akse == 0: foran = xa * nx + ya * ny + hxa; sx, sy, h = -sa, ca, hya
        else: foran = xa * nx + ya * ny + hya; sx, sy, h = ca, sa, hxa
        side = xa * sx + ya * sy; ox, oy, oc, os, ohx, ohy = xb, yb, cb, sb, hxb, hyb
    else:
        fnx, fny = -nx, -ny
        if akse == 2: foran = xb * fnx + yb * fny + hxb; sx, sy, h = -sb, cb, hyb
        else: foran = xb * fnx + yb * fny + hyb; sx, sy, h = cb, sb, hxb
        side = xb * sx + yb * sy; ox, oy, oc, os, ohx, ohy = xa, ya, ca, sa, hxa, hya
    # kanten på den andre som vender mot flata
    lx = -(oc * fnx + os * fny); ly = -(-os * fnx + oc * fny)
    if abs(lx) > abs(ly):
        if lx > 0: p1x, p1y, p2x, p2y, e1, e2 = ohx, -ohy, ohx, ohy, 0, 1
        else: p1x, p1y, p2x, p2y, e1, e2 = -ohx, ohy, -ohx, -ohy, 2, 3
    else:
        if ly > 0: p1x, p1y, p2x, p2y, e1, e2 = ohx, ohy, -ohx, ohy, 1, 2
        else: p1x, p1y, p2x, p2y, e1, e2 = -ohx, -ohy, ohx, -ohy, 3, 0
    q1x = ox + oc * p1x - os * p1y; q1y = oy + os * p1x + oc * p1y; q2x = ox + oc * p2x - os * p2y; q2y = oy + os * p2x + oc * p2y
    d1 = q1x * sx + q1y * sy - side; d2 = q2x * sx + q2y * sy - side
    for g, t in ((h, 1.), (h, -1.)):
        u1 = t * d1 - g; u2 = t * d2 - g
        if u1 > 0 and u2 > 0: return 0
        if u1 > 0: f = u1 / (u1 - u2); q1x += f * (q2x - q1x); q1y += f * (q2y - q1y); d1 += f * (d2 - d1); e1 += 4 if t > 0 else 8
        elif u2 > 0: f = u2 / (u2 - u1); q2x += f * (q1x - q2x); q2y += f * (q1y - q2y); d2 += f * (d1 - d2); e2 += 4 if t > 0 else 8
    n = 0
    for qx, qy, e in ((q1x, q1y, e1), (q2x, q2y, e2)):
        dyp = foran - (qx * fnx + qy * fny)
        if dyp >= 0:
            ut[n, 0] = qx; ut[n, 1] = qy; ut[n, 2] = dyp; ut[n, 3] = nx; ut[n, 4] = ny; ut[n, 5] = e + 16 * akse; n += 1
    return n

@nb.njit(cache=True)
def naboer(x, y, th, hx, hy, gruppe, marg, laast, N, maks):
    """Par som er nær hverandre og ikke bundet sammen. gruppe 0 treffer alt, ellers bare sin egen gruppe og 0."""
    ex = np.abs(np.cos(th)) * hx + np.abs(np.sin(th)) * hy + marg; ey = np.abs(np.sin(th)) * hx + np.abs(np.cos(th)) * hy + marg
    o = np.argsort(x - ex); par = np.empty((maks, 2), np.int64); n = 0
    for a in range(N):
        i = o[a]; xm = x[i] + ex[i]
        for b in range(a + 1, N):
            j = o[b]
            if x[j] - ex[j] > xm: break
            if abs(y[i] - y[j]) > ey[i] + ey[j]: continue
            if gruppe[i] and gruppe[j] and gruppe[i] != gruppe[j]: continue
            if (gruppe[i] == 3 and j) or (gruppe[j] == 3 and i): continue  # knuste blokker faller utenfor veggen og treffer bare bordet
            p, q = (i, j) if i < j else (j, i)
            if laast[p, q]: continue
            if n < maks: par[n, 0] = p; par[n, 1] = q; n += 1
    k = np.argsort(par[:n, 0] * N + par[:n, 1]); return par[:n][k]

@nb.njit(cache=True, fastmath=True)
def kjor(x, y, th, vx, vy, w, m, I, hx, hy, gruppe, bi, bj, ai, aj, nn, kn, kt, fs, fc, umax, smax, my_b, tett, bord, bordv, dt, hver, kmin, mu, demp, tr0, ro, knus, ned):
    """bi, bj: forbindelsene. ai, aj: festepunktene (to per forbindelse). fs: strekk per punkt, fc: skjær per punkt, umax/smax: hvor langt armeringen kan dras (0 = mørtel).
    Kropp 0 er bordet. Gir bilder (tid, kropp, 3), når hvert punkt sprakk, største åpning, og støt."""
    N = len(x); M = len(bi); S = len(bord); F = S // hver; ut = np.empty((F, N, 3)); tid = np.full((M, 2), 1e9); opn = np.zeros((F, M)); tilst = np.zeros((M, 2), np.int64)  # 0 hel, 1 sprukket
    unp = np.zeros((M, 2)); utp = np.zeros((M, 2)); slitt = np.zeros((M, 2)); lev = np.ones(M, np.bool_); laast = np.zeros((N, N), np.bool_)
    for b in range(M): laast[bi[b], bj[b]] = True; laast[bj[b], bi[b]] = True
    fx = np.zeros(N); fy = np.zeros(N); tq = np.zeros(N); kon = np.empty((2, 6)); par = np.empty((0, 2), np.int64); minne = np.zeros((0, 2, 2)); stot = np.empty((60000, 5)); ns = 0; maks = 24 * N
    sist = np.full(N, -1.); los = np.full(N, 1e9); mett = np.zeros(N); paa = np.zeros(N)
    for s in range(S):
        t = s * dt; hvile = s < ro  # først faller alt til ro, med fuger som ikke kan ryke
        if s == ro:
            for b in range(M):
                i = bi[b]; j = bj[b]; c0 = cos(th[i]); s0 = sin(th[i]); c1 = cos(th[j]); s1 = sin(th[j]); nx = c0 * nn[b, 0] - s0 * nn[b, 1]; ny_ = s0 * nn[b, 0] + c0 * nn[b, 1]
                for p in range(2):
                    dx = x[j] + c1 * aj[b, p, 0] - s1 * aj[b, p, 1] - x[i] - c0 * ai[b, p, 0] + s0 * ai[b, p, 1]; dy = y[j] + s1 * aj[b, p, 0] + c1 * aj[b, p, 1] - y[i] - s0 * ai[b, p, 0] - c0 * ai[b, p, 1]; unp[b, p] = max(0., dx * nx + dy * ny_); utp[b, p] = -dx * ny_ + dy * nx
        if s % 40 == 0:
            ny = naboer(x, y, th, hx, hy, gruppe, .012, laast, N, maks); mn = np.zeros((len(ny), 2, 2)); mn[:, :, 0] = -1; a = 0
            for b in range(len(ny)):
                q = ny[b, 0] * N + ny[b, 1]
                while a < len(par) and par[a, 0] * N + par[a, 1] < q: a += 1
                if a < len(par) and par[a, 0] * N + par[a, 1] == q: mn[b] = minne[a]
            par = ny; minne = mn
        for i in range(N): fx[i] = 0.; fy[i] = -9.81 * m[i]; tq[i] = 0.
        c = np.cos(th); si = np.sin(th)
        for b in range(M):
            if not lev[b]: continue
            i = bi[b]; j = bj[b]; nx = c[i] * nn[b, 0] - si[i] * nn[b, 1]; ny_ = si[i] * nn[b, 0] + c[i] * nn[b, 1]; tx = -ny_; ty = nx; stor = 0.
            for p in range(2):
                rix = c[i] * ai[b, p, 0] - si[i] * ai[b, p, 1]; riy = si[i] * ai[b, p, 0] + c[i] * ai[b, p, 1]; rjx = c[j] * aj[b, p, 0] - si[j] * aj[b, p, 1]; rjy = si[j] * aj[b, p, 0] + c[j] * aj[b, p, 1]
                dx = x[j] + rjx - x[i] - rix; dy = y[j] + rjy - y[i] - riy; un = dx * nx + dy * ny_; us = dx * tx + dy * ty
                dvx = vx[j] - w[j] * rjy - vx[i] + w[i] * riy; dvy = vy[j] + w[j] * rjx - vy[i] - w[i] * rix; vn = dvx * nx + dvy * ny_; vs = dvx * tx + dvy * ty
                k = kn[b]; Fn = 0.; trykk = 0.
                if un < 0:
                    trykk = -k * un; tak = min(knus[i], knus[j])
                    if trykk > tak:
                        trykk = tak
                        if not hvile:
                            if knus[i] <= knus[j]: mett[i] += dt
                            if knus[j] <= knus[i]: mett[j] += dt
                if tilst[b, p] == 0:
                    e = k * (un - unp[b, p])
                    if umax[b] == 0:
                        if un > 0 and e > fs[b] and not hvile: tilst[b, p] = 1; tid[b, p] = min(tid[b, p], t)
                        elif un > 0: Fn = e
                    else:
                        if un > 0 or e > 0:
                            if hvile: pass
                            elif e > fs[b]: unp[b, p] = un - fs[b] / k; slitt[b, p] += max(0., e - fs[b]) / k; e = fs[b]; tid[b, p] = min(tid[b, p], t)
                            elif e < -fs[b]: unp[b, p] = un + fs[b] / k; e = -fs[b]
                            Fn = e
                            if slitt[b, p] > umax[b]: tilst[b, p] = 1; Fn = 0.
                g = k * (us - utp[b, p]) * kt[b]; grense = my_b[b] * trykk + (fc[b] if tilst[b, p] == 0 else 0.)
                if abs(g) > grense and not hvile:
                    d = (abs(g) - grense) / (k * kt[b]); utp[b, p] += d if g > 0 else -d; g = grense if g > 0 else -grense
                    if tilst[b, p] == 0:
                        tid[b, p] = min(tid[b, p], t); slitt[b, p] += d * (1. if umax[b] == 0 else umax[b] / max(1e-9, smax[b]))
                        if umax[b] == 0 or slitt[b, p] > umax[b]: tilst[b, p] = 1
                me = m[i] * m[j] / (m[i] + m[j]); cd = 2 * demp * sqrt(k * me) * .5
                Fn = Fn - trykk
                if Fn != 0.: Fn += cd * vn
                if grense > 0: g += cd * .5 * vs * (1. if abs(g) < grense else 0.)
                px = Fn * nx + g * tx; py = Fn * ny_ + g * ty
                fx[i] += px; fy[i] += py; tq[i] += rix * py - riy * px; fx[j] -= px; fy[j] -= py; tq[j] -= rjx * py - rjy * px; stor = max(stor, abs(un), abs(us))
            if tilst[b, 0] and tilst[b, 1] and stor > .004: lev[b] = False; laast[i, j] = False; laast[j, i] = False
        for b in range(len(par)):
            i = par[b, 0]; j = par[b, 1]; n = treff(x[i], y[i], c[i], si[i], hx[i], hy[i], x[j], y[j], c[j], si[j], hx[j], hy[j], kon)
            if n == 0: minne[b, :, 0] = -1; continue
            if i == 0: paa[j] = t  # ligger på bordet
            gl = minne[b].copy(); me = m[i] * m[j] / (m[i] + m[j]); k = kmin; cd = 2 * .62 * sqrt(k * me) * .6
            for p in range(n):
                qx, qy, dyp, nx, ny_, e = kon[p, 0], kon[p, 1], kon[p, 2], kon[p, 3], kon[p, 4], kon[p, 5]; us = 0.
                for q in range(2):
                    if gl[q, 0] == e: us = gl[q, 1]
                rix = qx - x[i]; riy = qy - y[i]; rjx = qx - x[j]; rjy = qy - y[j]; dvx = vx[j] - w[j] * rjy - vx[i] + w[i] * riy; dvy = vy[j] + w[j] * rjx - vy[i] - w[i] * rix; vn = dvx * nx + dvy * ny_; vs = -dvx * ny_ + dvy * nx
                if dyp > .03: dyp = .03
                q0 = min(4. * k * dyp, .45 * me / dt); Fn = k * dyp - q0 * vn; Fn = max(0., min(Fn, 2.5 * k * dyp)); tak = min(knus[i], knus[j])
                if Fn > tak:
                    Fn = tak
                    if not hvile:
                        if knus[i] <= knus[j]: mett[i] += dt
                        if knus[j] <= knus[i]: mett[j] += dt
                us += vs * dt; g = -k * .5 * us - cd * .5 * vs; gr = mu * Fn
                if abs(g) > gr: g = gr if g > 0 else -gr; us = -g / (k * .5)
                minne[b, p, 0] = e; minne[b, p, 1] = us
                if vn < -1.0 and ns < len(stot) and t - max(sist[i], sist[j]) > .03: stot[ns, 0] = t; stot[ns, 1] = qx; stot[ns, 2] = qy; stot[ns, 3] = -vn * me; stot[ns, 4] = -vn; ns += 1; sist[i] = t; sist[j] = t
                px = Fn * nx - g * ny_; py = Fn * ny_ + g * nx
                fx[i] -= px; fy[i] -= py; tq[i] -= rix * py - riy * px; fx[j] += px; fy[j] += py; tq[j] += rjx * py - rjy * px
            for p in range(n, 2): minne[b, p, 0] = -1
        if s % 40 == 39:
            for i in range(1, N):
                if mett[i] > .012:  # presset for hardt for lenge: blokka knuser og faller ut av veggen
                    los[i] = t; ut_ = (i * 7919) % 100 < ned; mett[i] = -1e9
                    if ut_: gruppe[i] = 3; w[i] += .8 * ((i * 7919) % 200 / 100 - 1)
                    else: hx[i] *= .74; hy[i] *= .74; knus[i] *= 2.5; mett[i] = -.05
                    for b in range(M):
                        if lev[b] and (bi[b] == i or bj[b] == i):
                            lev[b] = False; laast[bi[b], bj[b]] = False; laast[bj[b], bi[b]] = False
                            for p in range(2): tilst[b, p] = 1; tid[b, p] = min(tid[b, p], t)
        for i in range(1, N):
            vx[i] += fx[i] / m[i] * dt; vy[i] += fy[i] / m[i] * dt; w[i] += tq[i] / I[i] * dt; w[i] *= 1 - (tr0 + (8. if hvile else 0.)) * dt; vx[i] *= 1 - (8. if hvile else 0.) * dt; vy[i] *= 1 - (8. if hvile else 0.) * dt; x[i] += vx[i] * dt; y[i] += vy[i] * dt; th[i] += w[i] * dt
            if m[i] < 600 and t - paa[i] < .02 and t > .5: vx[i] += (bordv[s] - vx[i]) * 7 * dt; w[i] *= 1 - 9 * dt  # småbiter ruller ikke langt
            if m[i] < 600 and vy[i] > 1.: vy[i] *= 1 - 40 * dt  # småbiter skal ikke sprette til værs
        x[0] = bord[s]; vx[0] = bordv[s]
        if s % hver == hver - 1:
            f = s // hver; ut[f, :, 0] = x; ut[f, :, 1] = y; ut[f, :, 2] = th
            for b in range(M):
                i = bi[b]; j = bj[b]; o = 0.
                for p in range(2):
                    dx = x[j] + c[j] * aj[b, p, 0] - si[j] * aj[b, p, 1] - x[i] - c[i] * ai[b, p, 0] + si[i] * ai[b, p, 1]; dy = y[j] + si[j] * aj[b, p, 0] + c[j] * aj[b, p, 1] - y[i] - si[i] * ai[b, p, 0] - c[i] * ai[b, p, 1]; o = max(o, sqrt(dx * dx + dy * dy))
                opn[f, b] = o
    return ut, tid, tilst, opn, stot[:ns], los

G = 9.81
def rystelse(T=13., dt=1e-4, pga=.40, frø=4, start=1.2):
    """Bevegelsen til bordet: støy med mest utslag rundt 0,7 Hz og litt rundt 2,5 Hz, skalert til pga (i g). Gir plass og fart."""
    n = int(round(T / .005)); r = np.random.default_rng(frø); t = np.arange(n) * .005; e = np.interp(t, [start, start + 4.2, start + 8.4, T - .9], [0, 1, 1, 0]); e = e * e * (3 - 2 * e)
    f = np.fft.rfftfreq(4 * n, .005); N = np.fft.rfft(r.standard_normal(n), 4 * n)
    def kt(f0, z): u = f / f0; return np.sqrt((1 + (2 * z * u) ** 2) / ((1 - u * u) ** 2 + (2 * z * u) ** 2))
    H = (kt(.72, .22) + .42 * kt(2.6, .3)) * (f ** 4 / (f ** 4 + .32 ** 4)) / (1 + (f / 9) ** 6); a = np.fft.irfft(N * H)[:n] * e
    A = np.fft.rfft(a, 4 * n); w = 2 * np.pi * f; w[0] = 1; D = -A / w ** 2 * (f ** 4 / (f ** 4 + .3 ** 4)); D[0] = 0; d = np.fft.irfft(D)[:n]; k = np.interp(t, [0, start, T - .5, T], [0, 1, 1, 0]); d = (d - d[0]) * k * k * (3 - 2 * k)
    from scipy.interpolate import CubicSpline
    S = CubicSpline(t, d); q = np.arange(int(round(T / dt))) * dt; g = np.abs(S(t, 2)).max() / G; s = pga / g; print('største fart %.2f m/s, største utslag %.2f m' % (np.abs(S(t, 1)).max() * s, np.abs(d).max() * s)); return S(q) * s, S(q, 1) * s, S(q, 2) * s
class Hus:
    def __init__(h, navn, frø=1, **v):
        h.navn = navn; h.r = np.random.default_rng(frø); h.K = []; h.F = []; h.v = v
    def kropp(h, slag, x, y, hx, hy, tykk, tett, gruppe, **e): h.K.append(dict(slag=slag, x=x, y=y, hx=hx, hy=hy, m=4 * hx * hy * tykk * tett, tykk=tykk, g=gruppe, **e)); return len(h.K) - 1
    def bygg(h):
        """Felles form: 6,2 m bredt, tre etasjer, to tette felt og et midtfelt med dør eller vindu."""
        v = h.v; s = v['soyle']; B = v.get('bredde', 5.2); felt = [(s, s + v['felt']), (B - s - v['felt'], B - s)]; X0 = -B / 2; bh = .245; rader = 10; eh = bh * rader; ph = v['plate']; dyp = v.get('dyp', 3.4)
        h.kropp('bord', 0, -.5, 12, .5, 5, 2400, 0); sx = [s / 2, s + v['felt'] + s / 2, B - s - v['felt'] - s / 2, B - s / 2]; h.sx = [X0 + q for q in sx]
        for et in range(3):
            y0 = et * (eh + ph); seg = v.get('sseg', [.245, .735, .49, .735, .245])
            for k, q in enumerate(sx):
                y = y0
                for n, l in enumerate(seg): h.kropp('soyle', X0 + q, y + l / 2, s / 2, l / 2, 2 * v['sdyp'], 2400, 1, et=et, nr=k, seg=n); y += l
            for a, b in felt:
                for rad in range(rader): h.rad('drager' if v.get('drager') and rad == rader - 1 else 'blokk', X0 + a, X0 + b, y0 + rad * bh, bh, rad % 2, et)
            a, b = s + v['felt'] + s, B - s - v['felt'] - s  # midtfeltet
            if et: 
                for rad in range(3): h.rad('blokk', X0 + a, X0 + b, y0 + rad * bh, bh, rad % 2, et)
            h.kropp('overligger', X0 + (a + b) / 2, y0 + 8.5 * bh, (b - a) / 2, bh / 2, .3, 2200, 1, et=et); h.rad('drager' if v.get('drager') else 'blokk', X0 + a, X0 + b, y0 + 9 * bh, bh, 1, et)
            for side in (0, 1):  # sideveggene, sett fra kanten
                for rad in range(rader): h.kropp('side', X0 + (.075 if side == 0 else B - .075), y0 + (rad + .5) * bh, .075, bh / 2, dyp - .7, 1500, 2, et=et, nr=side)
            n = 6; ut = .2; L = B + 2 * ut
            for k in range(n): h.kropp('plate', X0 - ut + (k + .5) * L / n, y0 + eh + ph / 2, L / n / 2, ph / 2, dyp, 2400, 0, et=et, nr=k)
    def rad(h, slag, a, b, y, bh, skift, et):
        L = b - a; n = max(1, round(L / .5)); l = L / n; k = [0.] + [l * (i + (.5 if skift else 1)) for i in range(n if skift else n - 1)] + [L]
        for p, q in zip(k, k[1:]):
            if q - p > .03: h.kropp(slag, a + (p + q) / 2, y + bh / 2, (q - p) / 2, bh / 2, .3, h.v.get('rho', 1500), 1, et=et)
    def bind(h):
        v = h.v; K = h.K; eps = 1e-3; r = h.r
        def legg(i, j, n, p1, p2, L):
            a, b = K[i], K[j]; s = {a['slag'], b['slag']}; t = min(a['tykk'], b['tykk']); A = L * t
            loddrett = abs(n[1]) > .5; R = r.uniform(1 - v['spred'], 1 + v['spred'])
            if 'drager' in s and not s & {'blokk', 'side'}: q = v['i_drager']
            elif s == {'soyle'}: q = v['i_soyle']
            elif s in ({'soyle', 'plate'}, {'soyle', 'bord'}): q = dict(v['knute']); f = v['svak'] if a.get('et', 0) == 0 and b.get('et', 0) == 0 and 'plate' in s else 1.; q['fs'] *= f
            elif s == {'plate'}: q = v['i_plate']
            elif s == {'soyle', 'overligger'}: q = v['i_overl']
            elif 'soyle' in s: q = v['mot_soyle']
            elif s & {'plate', 'bord'}: q = v['mot_plate'] if n[1] * (1 if b['slag'] in ('plate', 'bord') else -1) > 0 else v['fuge']  # øverste rad mot taket, eller nederste rad mot gulvet
            else: q = v['fuge'] if loddrett else v['stussfuge']
            if q is None: return
            if q.get('punkt'): fs, fc = q['fs'] * R, q['fc'] * R; d = q['arm'] / 2; m = ((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2); tx, ty = -n[1], n[0]; p1 = (m[0] - tx * d, m[1] - ty * d); p2 = (m[0] + tx * d, m[1] + ty * d)
            else:
                if 'side' in s: R *= v.get('side', 1.)
                fs, fc = q['ft'] * 1e6 * A / 2 * R, q['c'] * 1e6 * A / 2 * R; u = .12; p1, p2 = [(p1[0] + (p2[0] - p1[0]) * w, p1[1] + (p2[1] - p1[1]) * w) for w in (u, 1 - u)]
            h.F.append(dict(i=i, j=j, n=n, ai=[(p[0] - a['x'], p[1] - a['y']) for p in (p1, p2)], aj=[(p[0] - b['x'], p[1] - b['y']) for p in (p1, p2)], kn=q.get('k', 6e7), kt=q.get('kt', .5), fs=fs, fc=fc, umax=q.get('umax', 0), smax=q.get('smax', 0), my=q.get('my', .65), L=L, slag='+'.join(sorted(s)) if len(s) > 1 else list(s)[0] + '*', p=[p1, p2]))
        for i in range(len(K)):
            a = K[i]
            for j in range(i + 1, len(K)):
                b = K[j]
                if a['g'] and b['g'] and a['g'] != b['g']: continue
                ox = min(a['x'] + a['hx'], b['x'] + b['hx']) - max(a['x'] - a['hx'], b['x'] - b['hx']); oy = min(a['y'] + a['hy'], b['y'] + b['hy']) - max(a['y'] - a['hy'], b['y'] - b['hy'])
                if abs(oy) < eps and ox > .02: n = (0, 1) if b['y'] > a['y'] else (0, -1); y = a['y'] + n[1] * a['hy']; x0 = max(a['x'] - a['hx'], b['x'] - b['hx']); legg(i, j, n, (x0, y), (x0 + ox, y), ox)
                elif abs(ox) < eps and oy > .02: n = (1, 0) if b['x'] > a['x'] else (-1, 0); x = a['x'] + n[0] * a['hx']; y0 = max(a['y'] - a['hy'], b['y'] - b['hy']); legg(i, j, n, (x, y0), (x, y0 + oy), oy)
    def rist(h, bord, bordv, dt, fps=60, kmin=5e7, demp=.06):
        K, F = h.K, h.F; g = lambda k: np.array([q[k] for q in K], float); f = lambda k: np.array([q[k] for q in F], float); m = g('m'); hx, hy = g('hx'), g('hy'); t = time.time()
        R = kjor(g('x'), g('y'), np.zeros(len(K)), np.zeros(len(K)), np.zeros(len(K)), np.zeros(len(K)), m, m * (hx ** 2 + hy ** 2) / 3, hx * .999, hy * .999, np.array([q['g'] for q in K]), np.array([q['i'] for q in F]), np.array([q['j'] for q in F]), np.array([q['ai'] for q in F]), np.array([q['aj'] for q in F]), np.array([q['n'] for q in F], float), f('kn'), f('kt'), f('fs'), f('fc'), f('umax'), f('smax'), f('my'), 0., bord, bordv, dt, int(round(1 / fps / dt)), kmin, h.v.get("mu", .62), demp, .3, int(round(h.v.get('ro', .9) / dt)), np.array([h.v['knus'].get(q['slag'], 1e9) * (q['tykk'] / .3 if q['slag'] == 'blokk' else h.v.get('topp', 1.) if q.get('seg') == 4 and q['et'] == 0 else h.v.get('opp', 1.) if q.get('seg') is not None and q['et'] else 1.) for q in K]), h.v.get('ned', 50))
        print(h.navn, len(K), 'kropper', len(F), 'forbindelser', round(g('m')[1:].sum() / 1000, 1), 'tonn', round(time.time() - t, 1), 's', flush=True); return R
# Hus 2: tunge dekker på tynne søyler med lite jern, og løse vegger av dårlige betongblokker. Knuten øverst på søylene i første etasje er svakest.
HUS2 = dict(knus=dict(blokk=2.2e4, side=1.5e5, soyle=3.3e5), topp=.72, opp=.7, ned=40, mu=.95, soyle=.20, sdyp=.20, felt=1.6, plate=.22, rho=1500, spred=.25, svak=.85,
            knute=dict(punkt=1, fs=1.1e5, fc=3.0e4, arm=.14, umax=.022, smax=.03, k=1.6e8, my=.6), i_soyle=dict(punkt=1, fs=1.7e5, fc=6e4, arm=.15, umax=.03, smax=.03, k=1.6e8, my=.7),
            i_plate=dict(punkt=1, fs=3.2e5, fc=5e5, arm=.17, umax=.10, smax=.1, k=2e8, my=.7), i_overl=dict(punkt=1, fs=2.5e4, fc=2.0e4, arm=.1, umax=.03, smax=.03, k=6e7, my=.5),
            mot_soyle=None, mot_plate=None, fuge=dict(ft=.02, c=.05, my=.6), stussfuge=dict(ft=.008, c=.02, my=.5))
# Hus 1: murvegger som er støpt fast i en ramme av armert betong. Jernet går gjennom hjørnene.
HUS1 = dict(side=12., drager=True, i_drager=dict(ft=5., c=10., my=.7), knus=dict(), soyle=.30, sdyp=.16, felt=1.5, plate=.16, rho=1700, spred=.2, svak=1.,
            knute=dict(punkt=1, fs=2.6e5, fc=1.2e5, arm=.22, umax=.09, smax=.08, k=1.6e8, my=.7), i_soyle=dict(punkt=1, fs=2.9e5, fc=1.5e5, arm=.22, umax=.09, smax=.08, k=1.6e8, my=.7),
            i_plate=dict(punkt=1, fs=3.5e5, fc=6e5, arm=.12, umax=.12, smax=.1, k=2e8, my=.7), i_overl=dict(punkt=1, fs=1e5, fc=8e4, arm=.1, umax=.06, smax=.06, k=1e8, my=.6),
            mot_soyle=dict(ft=1.2, c=2.4, my=.7), mot_plate=dict(ft=1.2, c=2.4, my=.7), fuge=dict(ft=.28, c=.80, my=.6), stussfuge=dict(ft=.28, c=.50, my=.5))
SLAG = ['bord', 'soyle', 'plate', 'blokk', 'overligger', 'side', 'drager']
def pakk(navn, hode, *tall):
    """Fil: lengden på teksten (4 byte), teksten, fyll til 4 byte, og så tallrekkene. Alt er gzippet."""
    t = json.dumps(hode, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); b = gzip.compress(len(t).to_bytes(4, 'little') + t + b''.join(a.tobytes() for a in tall), 9, mtime=0)
    os.makedirs(f'{ROT}/data', exist_ok=True); open(f'{ROT}/data/{navn}', 'wb').write(b); print(navn, len(b) // 1024, 'kB')
def hus(frø=20, T=13., dt=1e-4, fps=30, fra=1.0, til=12.7):
    d, v, a = rystelse(T, dt, .4, frø); hode = dict(fps=fps, slag=SLAG, hus=[]); tall = []; s = 60 // fps; f0 = int(fra * 60)
    for navn, H in (('1', HUS1), ('2', HUS2)):
        h = Hus(navn, **H); h.bygg(); h.bind(); R, tid, tilst, opn, stot, los = h.rist(d, v, dt); K = h.K; Q = R[f0:int(til * 60):s].copy(); n = len(Q); bord = Q[:, 0, 0].copy(); Q[:, 1:, 0] -= bord[:, None]
        q = np.round(Q * [1000, 1000, 800]).astype(np.int32); q0 = q[0].copy(); r = np.diff(np.diff(q, axis=0, prepend=q[:1]), axis=0, prepend=np.zeros_like(q[:1])); z = ((r << 1) ^ (r >> 31)).transpose(2, 1, 0); assert z.max() < 65536
        tall += [(z & 255).astype('u1'), (z >> 8).astype('u1')]; fuger = []; start = R[f0 - 1]
        for b, F in enumerate(h.F):
            o = opn[:, b]; stor = o[f0:].max()
            if tid[b].min() > 1e8 or stor < .0008: continue
            t = max(tid[b].min(), np.argmax(o[f0:] > min(.0015, stor * .6)) / 60 + fra + .02)  # sprekken vises når den er blitt synlig
            i, j = F['i'], F['j']; A, B = K[i], K[j]; ned = lambda x: round(float(x), 3); borte = np.argmax(o > .035) / 60 if (o > .035).any() else 99
            # Hele fugen, fra hjørne til hjørne, i den første kroppens eget system.
            p1, p2 = np.array(F['ai']); m = (p1 + p2) / 2; u = (p2 - p1) / np.linalg.norm(p2 - p1); L = F['L'] / 2; fuger.append([i, j, *map(ned, m - u * L), *map(ned, m + u * L), ned(max(0, t - fra)), ned(borte - fra), int(min(99, stor * 1000)), F['slag']])
        st = sorted(stot.tolist()); bunker = {}
        for t, x, y, kraft, fart in st:
            if t < fra: continue
            k = (round(t / .07), round(x / .6), round(y / .5)); e = bunker.setdefault(k, [0., 0., 0., 0.]); e[0] += t * kraft; e[1] += x * kraft; e[2] += y * kraft; e[3] += kraft
        stod = sorted(([round(e[0] / e[3] - fra, 2), round(e[1] / e[3] - float(np.interp(e[0] / e[3], np.arange(len(R)) / 60, R[:, 0, 0])), 2), round(e[2] / e[3], 2), round(e[3])] for e in bunker.values()), key=lambda e: -e[3])[:170]
        hode['hus'].append(dict(navn=navn, n=n, start=q0.ravel().tolist(), kropper=[[SLAG.index(k['slag']), k.get('et', -1), k.get('nr', -1), k.get('seg', -1), round(k['hx'], 4), round(k['hy'], 4), k['tykk']] for k in K], fuger=fuger, los=[round(float(t) - fra, 2) if t < 1e8 else -1 for t in los], faller=[int(los[i] < 1e8 and (i * 7919) % 100 < H.get('ned', 50)) for i in range(len(K))], stot=sorted(stod), mal=dict(plate=H['plate'], soyle=H['soyle'], sdyp=H['sdyp'])))
        print(navn, n, 'bilder', len(fuger), 'sprekker', len(stod), 'støt')
    pakk('haiti-chile-hus.bin', hode, *tall)
# ── Kart ────────────────────────────────────────────────────────────────────
# Alle kartene er satellittbilder (Sentinel-2 cloudless 2016) med skygge fra høydedata (Terrain Tiles), og havbunn farget etter dybde.
# Hvert land har sitt eget plan med kilometer fra et midtpunkt (asimutal ekvidistant projeksjon), så målestokken er helt lik på de to kartene.
MIDT = dict(haiti=(-72.6, 18.6), chile=(-72.7, -36.1))
# navn: (land, x0, x1, y0, y1 i km, piksler på tvers, webp-kvalitet, overhøyning)
K = dict(haiti=('haiti', -330, 330, -330, 330, 1280, 76, 5), chile=('chile', -330, 330, -330, 330, 1280, 74, 3.2), sor=('haiti', -218, 92, -86, 54, 2000, 72, 2.6), conce=('chile', -128, 74, -150, 50, 1200, 70, 2.4))
DYP = [(-9000, '#04152a'), (-5500, '#07223e'), (-4200, '#0a2f53'), (-3000, '#0e3d66'), (-1800, '#15507b'), (-700, '#20668f'), (-180, '#2f7ba0'), (-40, '#438fae'), (0, '#62a5ba')]
EOX = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
def geo(land, X, Y):
    """Kilometer øst og nord for midtpunktet -> lengde og bredde."""
    lo, la = np.radians(MIDT[land]); r = np.hypot(X, Y) + 1e-9; c = r / 6371
    return np.degrees(lo + np.arctan2(X * np.sin(c), r * np.cos(la) * np.cos(c) - Y * np.sin(la) * np.sin(c))), np.degrees(np.arcsin(np.cos(c) * np.sin(la) + Y * np.sin(c) * np.cos(la) / r))
def fliser(navn, x0, y0, x1, y1, z):
    """Alle flisene i et utsnitt (normalisert Web Mercator) satt sammen, og hvor bildet begynner i piksler."""
    import io; from concurrent.futures import ThreadPoolExecutor; from PIL import Image; from terreng import RAA, S, flis
    n = 2 ** z * 256; a, b, c, d = int(x0 * n) // 256, max(0, int(y0 * n) // 256), int(x1 * n) // 256, min(2 ** z - 1, int(y1 * n) // 256)
    def hent(t):
        if navn == 'dem': return flis(z, *t)
        f = f'{RAA}/s2/{z}/{t[0] % 2 ** z}-{t[1]}.jpg'
        if not os.path.exists(f):
            r = S.get(EOX.format(z=z, x=t[0] % 2 ** z, y=t[1]), timeout=60); r.raise_for_status(); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(r.content)
        return np.asarray(Image.open(f).convert('RGB'), 'f4') / 255
    T = [(x, y) for y in range(b, d + 1) for x in range(a, c + 1)]; A = np.zeros(((d - b + 1) * 256, (c - a + 1) * 256) + (() if navn == 'dem' else (3,)), 'f4')
    with ThreadPoolExecutor(12) as e:
        for (x, y), i in zip(T, e.map(hent, T)): A[(y - b) * 256:(y - b + 1) * 256, (x - a) * 256:(x - a + 1) * 256] = i
    return A, a * 256, b * 256, n
def prov(navn, lo, la, m, ekstra=0):
    """Høyder eller satellittfarger for et rutenett av lengder og bredder. m = meter per piksel."""
    from scipy.ndimage import gaussian_filter, map_coordinates
    x = (lo + 180) / 360; y = (1 - np.arcsinh(np.tan(np.radians(np.clip(la, -85, 85)))) / np.pi) / 2; z = int(min(13, max(3, np.ceil(np.log2(40075016 * np.cos(np.radians(la.mean())) / 256 / m) - .3) + ekstra)))
    A, a, b, n = fliser(navn, x.min(), y.min(), x.max(), y.max(), z); s = m / (40075016 * np.cos(np.radians(la.mean())) / n); q = [y * n - b - .5, x * n - a - .5]
    if s > 1.2: A = gaussian_filter(A, (s * .42, s * .42, 0)[:A.ndim])
    return map_coordinates(A, q, order=1, mode='nearest') if A.ndim == 2 else np.stack([map_coordinates(A[..., k], q, order=1, mode='nearest') for k in range(3)], -1)
def farg(H, T, m, over, hav=None, styrke=None, dyp=None, glatt=1.3, oy=3):
    """H høyde, T satellittbilde, m meter per piksel. Lyset kommer fra nordvest. hav: ferdig tegnet hav fra det grove kartet."""
    from scipy.ndimage import gaussian_filter, label; from relieff import himmel, lys, ramme, skygge
    P = (np.maximum(H, -30) * over / m).astype('f4'); sk = himmel(P, 14, 90); L = .7 * lys(P, 315, 42) + .3 * lys(gaussian_filter(P, 4), 315, 40); S0 = skygge(P, 315, 38, 260)
    lyst = .34 * sk[..., None] ** 1.3 * np.array([.92, .98, 1.1]) + .8 * (L * (.35 + .65 * S0))[..., None] * np.array([1.06, 1., .9]); land = (H > .5) & ~((H < 45) & (T[..., 2] > T[..., 0] * 1.5) & (T.mean(-1) < .30))  # lavt «land» som er mørkeblått på satellittbildet, er grunt vann
    L1, _ = label(land); land &= np.bincount(L1.ravel())[L1] > oy * 1e6 / m ** 2
    L2, _ = label(~land); land |= np.bincount(L2.ravel())[L2] < 400 * 1e6 / m ** 2  # små hull i høydene er ikke hav
    G = T ** 2.2; styrke = styrke or (.15 / max(1e-3, float(np.exp(np.log(G.mean(-1)[land] + 2e-3).mean())))) ** .9; B = (1 - np.exp(-G * styrke * lyst * 1.7)) * np.array([1.01, .97, .95]); b = B.mean(-1, keepdims=True); B = b + (B - b) * .92
    if hav is None:
        vekt = gaussian_filter((~land).astype('f4'), glatt) + 1e-3; D0 = np.minimum(gaussian_filter(np.where(land, 0, np.minimum(H if dyp is None else dyp, 0)), glatt) / vekt, 0); hav = ramme(D0, DYP) * (.5 + .5 * np.clip(.35 + .65 * lys((D0 * over * .6 / m).astype('f4'), 315, 45), .2, 1.5))[..., None] * 1.06
    kyst = np.clip((gaussian_filter(land.astype('f4'), .7) - .5) * 3 + .5, 0, 1)[..., None]; return hav * (1 - kyst) + B * kyst, hav, styrke
def skriv_bilde(navn, B, kval, alfa=None):
    from PIL import Image
    f = f'{ROT}/bilder/haiti-chile-{navn}.webp'; os.makedirs(os.path.dirname(f), exist_ok=True); A = (np.clip(B, 0, 1) ** (1 / 2.2) * 255).astype('u1')
    if alfa is not None: A = np.dstack([A, (alfa * 255).astype('u1')])
    Image.fromarray(A).save(f, quality=kval, method=6, alpha_quality=60); print(navn, A.shape, os.path.getsize(f) // 1024, 'kB', flush=True)
def kart():
    from PIL import Image
    grovt = {}
    for navn in sys.argv[2:] or ['haiti', 'chile', 'sor', 'conce', 'klode']:
        if navn == 'klode': klode(); continue
        land, x0, x1, y0, y1, w, kval, over = K[navn]; h = round(w * (y1 - y0) / (x1 - x0)); m = (x1 - x0) * 1000 / w; X, Y = np.meshgrid(x0 + (np.arange(w) + .5) / w * (x1 - x0), y1 - (np.arange(h) + .5) / h * (y1 - y0)); lo, la = geo(land, X, Y)
        H = prov('dem', lo, la, m); T = prov('s2', lo, la, m); f = f"{os.environ.get('RAA', 'raa')}/hav-{land}.npz"
        if navn == land: B, hav, styrke = farg(H, T, m, over, dyp=prov('dem', lo, la, 2600));  # de fine flisene har feil havdyp langs kysten
        if navn == land: np.savez(f, hav=hav.astype('f4'), styrke=styrke); skriv_bilde(navn, B, kval); continue
        # Det skarpe kartet arver havet og lysstyrken fra det grove, og toner ut i kantene, så skjøten ikke synes.
        from scipy.ndimage import map_coordinates
        g = np.load(f); a0, a1, b0, b1, W = *K[land][1:5], K[land][5]; q = [(b1 - Y) / (b1 - b0) * W - .5, (X - a0) / (a1 - a0) * W - .5]; hav = np.stack([map_coordinates(g['hav'][..., k], q, order=1, mode='nearest') for k in range(3)], -1); B = farg(H, T, m, over, hav, float(g['styrke']))[0]
        kant = np.minimum(np.minimum(X - x0, x1 - X), np.minimum(Y - y0, y1 - Y)); skriv_bilde(navn, B, kval, np.clip(kant / 7, 0, 1) ** 1.2)
def verden(lo, la):
    """Fargene på landjorda på kloden: NASA Blue Marble, slik bildet ligger i assets/geography/global-circulation."""
    from PIL import Image; from scipy.ndimage import gaussian_filter, map_coordinates
    A = gaussian_filter(np.asarray(Image.open(os.path.join(ROT, '../global-circulation/data/earth.webp')).convert('RGB'), 'f4') / 255, (.5, .5, 0)); h, w = A.shape[:2]; q = [(90 - la) / 180 * h - .5, (lo + 180) / 360 * w - .5]
    return np.stack([map_coordinates(A[..., k], q, order=1, mode='grid-wrap') for k in range(3)], -1)
def klode(R=640, lo0=-72.5, la0=-9.):
    """Jorda sett rett fra siden (ortografisk), med begge skjelvene på nesten samme lengdegrad. Bildet er 2R + 4 piksler bredt."""
    from scipy.ndimage import gaussian_filter
    n = 2 * R + 4; v = (np.arange(n) + .5 - n / 2) / R; x, y = np.meshgrid(v, -v); r2 = x * x + y * y; z = np.sqrt(np.maximum(0, 1 - np.minimum(r2, 1))); a, b = np.radians([la0, lo0]); la = np.arcsin(np.clip(y * np.cos(a) + z * np.sin(a), -1, 1)); lo = b + np.arctan2(x, z * np.cos(a) - y * np.sin(a)); m = 6371000 / R
    H = prov('dem', np.degrees(lo), np.degrees(la), m, 1); T = verden(np.degrees(lo), np.degrees(la)); B = farg(H, T, m, 13, glatt=1.1, oy=900)[0]
    lys = np.clip(x * -.42 + y * .40 + z * .82, 0, 1); B = B * (.22 + .95 * lys ** .8)[..., None] * 1.12; rand = np.clip((np.sqrt(r2) - .86) / .14, 0, 1)[..., None] ** 3; B = B * (1 - rand * .55) + np.array([.20, .42, .78]) * rand * .55 * (.25 + lys[..., None])
    skriv_bilde('klode', B, 78, np.clip((1 - np.sqrt(r2)) * R + .5, 0, 1))
# ── Hvor folk bor ───────────────────────────────────────────────────────────
FOLK = '/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/hrsl-cogs/hrsl_general/hrsl_general-latest.vrt'
def km(land, lo, la):
    """Lengde og bredde -> kilometer øst og nord for midtpunktet."""
    a, b = np.radians(MIDT[land]); lo, la = np.radians(lo) - a, np.radians(la); c = np.arccos(np.clip(np.sin(b) * np.sin(la) + np.cos(b) * np.cos(la) * np.cos(lo), -1, 1)); k = 6371 * np.where(c < 1e-9, 1, c / np.maximum(np.sin(c), 1e-9))
    return k * np.cos(la) * np.sin(lo), k * (np.cos(b) * np.sin(la) - np.sin(b) * np.cos(la) * np.cos(lo))
def folk(prikk=2000, n=36):
    """Én prikk per `prikk` mennesker, lagt tilfeldig i kilometerruta der de bor (High Resolution Settlement Layer)."""
    import rasterio; from rasterio.windows import Window, from_bounds
    f = os.environ.get('RAA', 'raa') + '/folk.npz'
    if not os.path.exists(f):
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open(FOLK) as d:
            w = from_bounds(-74.9, 17.4, -71.2, 20.2, d.transform).round_offsets().round_lengths(); W, H = int(w.width) // n * n, int(w.height) // n * n; A = np.zeros((H // n, W // n)); T = d.window_transform(w)
            for y in range(0, H, n * 10): h = min(n * 10, H - y); a = d.read(1, window=Window(w.col_off, w.row_off + y, W, h)).astype('f8'); A[y // n:(y + h) // n] = np.where(np.isfinite(a) & (a > 0), a, 0).reshape(h // n, n, W // n, n).sum((1, 3))
        np.savez(f, a=A, x0=T.c, y0=T.f, s=T.a * n)
    g = np.load(f); A = g['a']; j, i = np.mgrid[:A.shape[0], :A.shape[1]]; z = np.zeros(A.shape, 'i8')
    for b in range(10): z |= ((i >> b) & 1) << (2 * b) | ((j >> b) & 1) << (2 * b + 1)  # naboruter etter hverandre, så ingen prikk havner langt fra dem den står for
    o = np.argsort(z.ravel()); S = np.cumsum(A.ravel()[o]); q = o[np.searchsorted(S, np.arange(prikk / 2, S[-1], prikk))]; r = np.random.default_rng(4).random((2, len(q)))
    return km('haiti', g['x0'] + (i.ravel()[q] + r[0]) * g['s'], g['y0'] - (j.ravel()[q] + r[1]) * g['s']), A.sum()
def data():
    import base64
    (x, y), alle = folk(); f = f'{ROT}/data/haiti-chile-kart.json'; json.dump(dict(folk=base64.b64encode(np.round(np.stack([x, y]) * 50).astype('<i2').tobytes()).decode()), open(f, 'w'), separators=(',', ':'))
    print('prikker', len(x), 'folk', round(alle), os.path.getsize(f) // 1024, 'kB')
if __name__ == '__main__':
    for k in sys.argv[1:2] or ['hus']: dict(hus=hus, kart=kart, data=data)[k]()
