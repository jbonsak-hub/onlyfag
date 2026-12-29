/* Sommersola og isen på samme tidsakse. */
import { fmt, css, farge, istidsCo2 } from './fysikk.js?v=1';
export class Graf {
  constructor(svg, H, vedTid) {
    this.svg = svg; this.H = H; this.t = -130; this.periode = 140;
    let drar = false; const les = e => { const r = svg.getBoundingClientRect(); vedTid(Math.min(0, Math.max(-this.periode, this.inv(e.clientX - r.left)))); };
    svg.addEventListener('pointerdown', e => { if (e.button) return; drar = true; svg.setPointerCapture(e.pointerId); les(e); });
    svg.addEventListener('pointermove', e => { if (drar) les(e); });
    for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => { drar = false; });
    // Perioder der isen minker raskt
    const r = H.rader; this.smelt = [];
    for (let i = 4; i < r.length - 4; i++) if (r[i - 4].is - r[i + 4].is > .30) { const s = this.smelt.at(-1); if (s && r[i].t - s[1] < 6) s[1] = r[i].t; else this.smelt.push([r[i].t, r[i].t]); }
    this.smelt = this.smelt.map(([a, b]) => [a - 2, b + 2]);
    new ResizeObserver(() => this.tegn()).observe(svg);
  }
  sett(periode) { this.periode = periode; this.tegn(); }
  tegn() {
    const W = this.svg.clientWidth, H = this.svg.clientHeight; if (!W || !H) return;
    const smal = W < 560, P = this.periode, v = 2, h = W - 8, x = t => v + (t + P) / P * (h - v), y0 = 22, y1 = Math.round(H * .46), z0 = y1 + 28, z1 = H - 24;
    this.x = x; this.inv = px => (px - v) / (h - v) * P - P;
    const r = this.H.rader.filter(d => d.t >= -P), qy = q => y1 - (q - 430) / 130 * (y1 - y0), iy = i => z1 - i * (z1 - z0); this.qy = qy; this.iy = iy;
    const linje = f => 'M' + r.map(d => x(d.t).toFixed(1) + ' ' + f(d).toFixed(1)).join('L'), hopp = P > 400 ? 4 : 1, stopp = r.filter((d, i) => i % hopp === 0).map(d => `<stop offset="${((d.t + P) / P * 100).toFixed(2)}%" stop-color="${css(farge(d.q, istidsCo2(d.is)))}"/>`).join('');
    const steg = P > 400 ? (smal ? 400 : 100) : (smal ? 50 : 20), ticks = []; for (let t = 0; t > -P; t -= steg) ticks.push(t);
    const smelt = this.smelt.filter(s => s[1] > -P);
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.svg.innerHTML = `<defs><linearGradient id="solfarge" gradientUnits="userSpaceOnUse" x1="${v}" x2="${h}" y1="0" y2="0">${stopp}</linearGradient></defs>
      ${smelt.map(([a, b]) => `<rect class="smelt" x="${x(Math.max(a, -P))}" width="${x(b) - x(Math.max(a, -P))}" y="${y0 - 4}" height="${z1 - y0 + 4}"/>`).join('')}
      <path class="rute" d="M${v} ${y1}H${h}M${v} ${z1}H${h}"/>
      <path class="sol" d="${linje(d => qy(d.q))}"/>
      <path class="isflate" d="${linje(d => iy(d.is))}L${x(0)} ${z1}L${v} ${z1}Z"/><path class="islinje" d="${linje(d => iy(d.is))}"/>
      <text class="navn" x="${v}" y="13">Sommersol i nord</text><text class="navn" x="${v}" y="${y1 + 18}">Is på land</text>
      ${smelt.length ? `<text class="smelt-t" x="${Math.min(h, x(smelt.at(-1)[1]))}" y="13" text-anchor="end">isen smelter fort</text>` : ''}
      ${ticks.map((t, i) => `<text x="${t === 0 ? h : x(t)}" y="${H - 4}" text-anchor="${t === 0 ? 'end' : 'middle'}">${t === 0 ? 'i dag' : fmt(-t * 1000)}${i === ticks.length - 1 && t ? '\u00a0år siden' : ''}</text>`).join('')}
      <path class="naa" d="M0 ${y0 - 6}V${z1}"/><circle class="dot" r="5.5"/><circle class="dot" r="5.5" style="fill:var(--is)"/><g class="grep"><circle r="10"/><path d="M-2.2-3.2L-5.4 0l3.2 3.2M2.2-3.2L5.4 0 2.2 3.2"/></g>`;
    this.naa = this.svg.querySelector('.naa'); this.dot = this.svg.querySelectorAll('.dot'); this.grep = this.svg.querySelector('.grep'); this.bunn = z1 + 1; this.flytt(this.t);
  }
  flytt(t) {
    this.t = t; if (!this.x) return; const x = Math.min(this.svg.clientWidth - 8, this.x(t)), q = this.H.sol(t);
    this.naa.setAttribute('transform', `translate(${x} 0)`); this.grep.setAttribute('transform', `translate(${Math.max(12, Math.min(this.svg.clientWidth - 12, x))} ${this.bunn})`); this.dot[0].setAttribute('cx', x); this.dot[0].setAttribute('cy', this.qy(q)); this.dot[0].style.fill = css(farge(q, istidsCo2(this.H.is(t)))); this.dot[1].setAttribute('cx', x); this.dot[1].setAttribute('cy', this.iy(this.H.is(t)));
  }
}
