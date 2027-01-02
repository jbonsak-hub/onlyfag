// Forstørrelsesglasset i «Hvor startet jordskjelvet?»: stedet der de tre sirklene nesten møtes, med elevens punkt og punktet forskerne regnet ut.
import { bl, klem } from './figur.js?v=1';
import { km, mot, mx, my, skala } from './episenter-kart.js?v=1';
import { BLEKK } from './episenter-rulle.js?v=1';

const RADIUS = 20; // km fra midten til kanten av glasset. Det rommer mer hvis eleven traff lenger unna.
const RETNINGER = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
export function blink(c, x, y, k) { c.save(); for (const [r, f] of [[13, '#fff'], [11, '#d3131f'], [6.6, '#fff'], [3.4, '#d3131f']]) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r * k, 0, 7); c.fill(); } c.restore(); }

/* f: figuren, u: 0–1 hvor langt glasset har vokst, sirkler: [[sted, radius, farge], …], dem: forskernes punkt, deg: elevens punkt eller null.
   Glasset vokser ut fra stedet og legger seg over det åpne havet til høyre. */
export function glass(f, c, B, H, u, sirkler, dem, deg) {
  const liten = f.liten, R = liten ? 55 : klem(B * .135, 68, 185), fri = H - f.rulleH(H) - 14, sammen = !deg || km(deg, dem) < 1.5, midt = sammen ? dem : [(dem[0] + deg[0]) / 2, (dem[1] + deg[1]) / 2], radius = Math.max(RADIUS, sammen ? 0 : km(deg, dem) * .5 + 8);
  const [x0, y0] = f.punkt(midt), r0 = radius * f.pxPerKm(midt[0]), X = bl(x0, B - R - 14, u), Y = bl(y0, liten ? fri - R - 6 : Math.max(R + 12, Math.min(y0 * .82, fri - R - 6)), u), r = bl(r0, R, u), ppk = r / radius;
  const kam = { x: mx(midt[1]), y: my(midt[0]), s: skala(ppk, midt[0]) }, pkt = ([la, lo]) => [(mx(lo) - kam.x) * kam.s + X, (my(la) - kam.y) * kam.s + Y];
  c.save(); c.lineCap = 'round';
  // To linjer fra stedet på kartet til glasset.
  const d = Math.hypot(X - x0, Y - y0), v = Math.atan2(Y - y0, X - x0), q = Math.acos(klem((r0 - r) / Math.max(d, 1), -1, 1));
  if (d > r) for (const s of [-1, 1]) { const w = v + s * q; c.beginPath(); c.moveTo(x0 + r0 * Math.cos(w), y0 + r0 * Math.sin(w)); c.lineTo(X + r * Math.cos(w), Y + r * Math.sin(w)); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke(); }
  c.beginPath(); c.arc(x0, y0, r0, 0, 7); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.stroke();
  c.save(); c.shadowColor = 'rgba(0,8,16,.6)'; c.shadowBlur = 20; c.shadowOffsetY = 5; c.fillStyle = '#1b5c86'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(X, Y, r, 0, 7); c.clip(); c.translate(X - r, Y - r); f.kart.lagene(c, 2 * r, 2 * r, kam, true); c.translate(r - X, r - Y);
  const streker = [];
  for (const [b, hvit] of [[6.4 * f.str, true], [3.6 * f.str, false]]) for (const [m, rad, farge] of sirkler) {
    c.beginPath(); for (let g = 0; g <= 360; g += .75) { const [x, y] = pkt(mot(m, rad, g)), ute = Math.hypot(x - X, y - Y) > r * 1.5; ute ? c.moveTo(x, y) : c.lineTo(x, y); if (hvit && !ute) streker.push([x, y]); } c.strokeStyle = hvit ? 'rgba(255,255,255,.9)' : farge; c.lineWidth = b; c.stroke();
  }
  const px = f.px(14, 12.5), str = f.str, dp = pkt(dem), du = sammen ? null : pkt(deg); c.globalAlpha = klem(u * 3 - 2, 0, 1);
  if (du) { c.fillStyle = '#22a35a'; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(...du, 7.5 * str, 0, 7); c.fill(); c.stroke(); } c.globalAlpha = 1; blink(c, ...dp, .85 * str * Math.min(1, .3 + u));
  c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(X, Y, r, 0, 7); c.stroke(); c.strokeStyle = BLEKK; c.lineWidth = 1.4; c.beginPath(); c.arc(X, Y, r + 2.4, 0, 7); c.stroke();
  // Navnene legger seg der de dekker færrest sirkler, aldri over et punkt eller et annet navn. De kan stikke litt utenfor glasset. Plassen regnes ut for det ferdige glasset, så de ikke flytter seg mens det vokser.
  const stor = ([x, y]) => [X + (x - X) * R / r, Y + (y - Y) * R / r], linjer = streker.map(stor), punkter = [dp, ...du ? [du] : []].map(p => [...stor(p), 9 * str]);
  const navn = (tekst, p, farge, tatt = []) => {
    c.font = `700 ${px}px Inter, system-ui, sans-serif`; const b = c.measureText(tekst).width + px, h = px * 1.6, [x, y] = stor(p), luft = 12 * str; let best, minst = Infinity;
    RETNINGER.forEach(([dx, dy], i) => {
      const q = x + dx * (b / 2 + (dy ? 0 : luft)), w = y + dy * (h / 2 + luft), dekket = l => l.filter(([a, d, e = 2]) => Math.abs(a - q) < b / 2 + e && Math.abs(d - w) < h / 2 + e).length;
      const utenfor = Math.max(0, ...[-1, 1].map(k => Math.hypot(q + k * b / 2 - X, Math.abs(w - Y) + h / 2) - R + 3)), pris = i * .2 + dekket(linjer) + .4 * utenfor + 300 * (dekket(punkter) + dekket(tatt) + (q + b / 2 > B - 5) + (w + h / 2 > fri) + (w - h / 2 < 4)); if (pris < minst) { minst = pris; best = [q, w]; }
    });
    f.lapp(c, tekst, p[0] + best[0] - x, p[1] + best[1] - y, farge, px); return [-.5, -.25, 0, .25, .5].map(k => [best[0] + k * b, best[1], h / 2 + 2]);
  };
  c.globalAlpha = klem(u * 3 - 2, 0, 1); const tatt = navn('Forskerne', dp, '#d3131f'); if (du) navn('Du', du, '#1b8a50', tatt); c.restore();
}
