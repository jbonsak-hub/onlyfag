const styles = `<style>
.ne-energy {
  --ne-proton:#ed955f;--ne-neutron:#7fc2f4;--ne-ray:#f8cc6f;
  --ne-scene:#111d30;--ne-edge:#334761;--ne-path:#a7bbd6;
  display:grid;gap:12px;
}
.topic-page .ne-energy .ne-model {margin:0;max-width:none}
.ne-model h3 {margin:0 0 6px}
.ne-model p {margin:6px 0}
.ne-flow {
  list-style:none;padding:0;margin:10px 0 8px;
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;
}
.ne-flow li {min-width:0;margin:0;text-align:center;font-size:.83rem;font-weight:700}
.ne-flow .ne-panel {border-radius:8px;border:1px solid var(--ne-edge);background:var(--ne-scene)}
.topic-page .ne-flow .ne-panel svg {max-height:152px;min-height:0}
.ne-flow li[data-ne-active] .ne-panel {outline:2px solid var(--ne-ray);outline-offset:-2px}
.ne-stage-name {display:block;margin-top:5px;overflow-wrap:anywhere}
.ne-stage-name::before {content:'→';color:var(--green);margin-inline-end:.3em}
.ne-flow li:first-child .ne-stage-name::before {display:none}
.ne-bead {stroke:#132035;stroke-width:.8}
.ne-p {fill:var(--ne-proton)}
.ne-n {fill:var(--ne-neutron)}
.ne-track {fill:none;stroke:var(--ne-path);stroke-width:1.8;stroke-dasharray:3 4}
.ne-arrow {fill:none;stroke:var(--ne-path);stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
.ne-changes {fill:none;stroke:var(--ne-ray);stroke-width:2.25;stroke-linecap:round}
.ne-controls {display:flex;flex-wrap:wrap;align-items:center;gap:5px 14px}
.ne-button {min-height:36px;border:1px solid var(--line);border-radius:7px;background:var(--green-soft);color:var(--green);padding:5px 10px;font:inherit;font-size:.85rem;font-weight:700;cursor:pointer}
.ne-button:focus-visible {outline:2px solid var(--green);outline-offset:2px}
.ne-legend {display:flex;gap:6px 11px;flex-wrap:wrap;color:var(--muted);font-size:.78rem}
.ne-legend span {display:inline-flex;align-items:center;gap:4px}
.ne-legend i {width:10px;height:10px;border-radius:50%;display:inline-block;border:1px solid #1a2d4b52}
.ne-legend i.ne-p {background:var(--ne-proton)}
.ne-legend i.ne-n {background:var(--ne-neutron)}
.ne-legend i.ne-ray {background:var(--ne-ray)}
@media(max-width:475px){
  .ne-flow {gap:5px}
  .ne-flow li {font-size:.75rem;line-height:1.25}
  .ne-stage-name::before {display:none}
}
</style>`;

const bead = (x, y, type, radius = 7) => `<circle cx="${x}" cy="${y}" r="${radius}" class="ne-bead ne-${type}"/>`;
const group = (x, y, layout) => layout.map(([dx, dy, type]) => bead(x + dx, y + dy, type)).join('');
const heavy = [[-22,-14,'n'],[-12,-11,'p'],[0,-15,'n'],[12,-18,'p'],[13,-7,'p'],[-16,1,'n'],[-4,-2,'p'],[8,0,'n'],[19,4,'n'],[-12,13,'p'],[0,10,'n'],[12,12,'p'],[24,16,'n'],[1,21,'n']];
const fragment = [[-8,-4,'p'],[4,-7,'n'],[12,-10,'n'],[10,2,'p'],[-6,8,'n'],[4,9,'p']];
const helium = [[-6,-6,'p'],[6,-6,'n'],[-6,6,'n'],[6,6,'p']];
const movable = (dx, dy, markup) => `<g data-ne-motion="${dx} ${dy}">${markup}</g>`;
const svg = graphics => `<div class="ne-panel"><svg viewBox="0 0 148 102" aria-hidden="true">${graphics}</svg></div>`;

const fission = [
  {
    name:'Nøytron treffer',
    graphics:'<path class="ne-track" d="M24 50h52"/><path class="ne-arrow" d="m70 45 6 5-6 5"/>' + group(101, 50, heavy) + movable(-41, 0, bead(72, 50, 'n', 6))
  },
  {
    name:'Urankjernen spaltes',
    graphics:'<path class="ne-changes" d="m67 45 6-9 3 8 7-3m-13 15 5 5-1-8 8 3"/>' +
      movable(25, 13, group(38, 31, fragment)) + movable(-4, -19, group(59, 71, fragment)) +
      movable(-37, 17, bead(111, 27, 'n', 5)) + movable(-53, -3, bead(132, 50, 'n', 5)) + movable(-46, -24, bead(117, 73, 'n', 5))
  },
  {
    name:'En ny kjerne spaltes',
    graphics:'<path class="ne-track" d="M14 56h53"/><path class="ne-arrow" d="m63 51 6 5-6 5"/><path class="ne-changes" d="m112 46 5-8 4 7 5-4"/>' +
      movable(-40, 0, bead(62, 56, 'n', 6)) + movable(4, 12, group(91, 30, fragment)) + movable(-7, -12, group(107, 72, fragment)) +
      movable(-32, 7, bead(132, 43, 'n', 5)) + movable(-28, -8, bead(133, 61, 'n', 5)) + movable(-32, 21, bead(128, 24, 'n', 5))
  }
];

const fusion = [
  {
    name:'Fire hydrogenkjerner',
    graphics:group(74, 51, [[-23,-17,'p'],[23,-17,'p'],[-23,17,'p'],[23,17,'p']])
  },
  {
    name:'Flere reaksjoner',
    graphics:'<path class="ne-arrow" d="M18 51h87m-12-10 12 10-12 10"/>' +
      '<path class="ne-changes" d="m53 32 5-6 4 6m22 34 5 6 4-6"/>' +
      movable(-24, -15, bead(58, 41, 'p')) + movable(-24, 15, bead(58, 62, 'p')) +
      movable(25, -13, bead(89, 41, 'p')) + movable(25, 13, bead(89, 62, 'p'))
  },
  {
    name:'En heliumkjerne',
    graphics:group(70, 51, helium) + movable(-20, 6, '<path class="ne-changes" d="m97 43 8-5 6 5 7-5 7 5 9-5m-36 19 9 5 6-5 7 5 8-5"/>')
  }
];

const legend = `<div class="ne-legend"><span><i class="ne-p" aria-hidden="true"></i> Proton</span><span><i class="ne-n" aria-hidden="true"></i> Nøytron</span><span><i class="ne-ray" aria-hidden="true"></i> Frigjort energi</span></div>`;

function sequence({kind, title, description, stages, playLabel, caption}) {
  return `<div class="model ne-model" data-model-layout="custom" data-no-animation-controls data-ne-model="${kind}">
    <h3>${title}</h3>
    <p id="ne-${kind}-description">${description}</p>
    <ol class="ne-flow" aria-describedby="ne-${kind}-description">${stages.map(({name,graphics}) => `<li>${svg(graphics)}<span class="ne-stage-name">${name}</span></li>`).join('')}</ol>
    <div class="ne-controls"><button class="ne-button" type="button">${playLabel}</button>${legend}</div>
    <p>${caption}</p>
  </div>`;
}

export const nuclearEnergyHtml = `${styles}<div class="ne-energy">
  ${sequence({
    kind:'fission', title:'Fisjon i et kjernekraftverk', stages:fission, playLabel:'Vis spaltingen',
    description:'Et nøytron kan få en uran-235-kjerne til å spaltes i to mindre kjerner. Det frigjør energi og flere nøytroner. Ett av nøytronene kan spalte en ny kjerne, slik at <strong>kjedereaksjonen</strong> fortsetter.',
    caption:'I en reaktor fanger kontrollstaver opp noen av nøytronene, slik at kjedereaksjonen kan gi jevn varme. Varmen brukes til å lage damp som driver en turbin. I en atombombe frigjøres energien svært raskt.'
  })}
  ${sequence({
    kind:'fusion', title:'Fusjon i sola', stages:fusion, playLabel:'Vis fusjonen',
    description:'I den varme, tette kjernen til sola går hydrogenkjerner gjennom en serie reaksjoner. Fire hydrogenkjerner gir til sammen én helium-4-kjerne. To av protonene blir til nøytroner underveis.',
    caption:'Noe av energien som frigjøres i solkjernen, stråler etter hvert ut fra overflaten som lys.'
  })}
  <p>I begge prosessene har produktene litt mindre samlet hvilemasse enn partiklene før reaksjonen. Masseforskjellen tilsvarer energien som frigjøres.</p>
</div>`;

export function mountNuclearEnergy(root, api) {
  const cleanups = [];
  for (const model of root.querySelectorAll('[data-ne-model]')) {
    const button = model.querySelector('.ne-button');
    const stages = [...model.querySelectorAll('.ne-flow li')];
    const clock = stages[0].querySelector('svg');
    const particles = stages.map(stage => [...stage.querySelectorAll('[data-ne-motion]')].map(element => {
      const [x, y] = element.dataset.neMotion.split(' ').map(Number);
      return {element, x, y};
    }));
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let stop;

    function draw(progress) {
      const phase = progress * stages.length;
      for (const [index, stage] of stages.entries()) {
        const part = Math.max(0, Math.min(1, phase - index));
        const remaining = (1 - part) ** 2;
        stage.toggleAttribute('data-ne-active', index === Math.min(stages.length - 1, Math.floor(phase)));
        for (const {element, x, y} of particles[index]) {
          element.setAttribute('transform', `translate(${(x * remaining).toFixed(2)} ${(y * remaining).toFixed(2)})`);
        }
      }
    }

    button.addEventListener('click', () => {
      stop?.();
      if (reducedMotion.matches) {
        draw(1);
        return;
      }
      const entered = api.now(clock);
      stop = api.onFrame(now => {
        const progress = Math.min(1, (now - entered) / 3.3);
        draw(progress);
        if (progress === 1) {stop?.(); stop = undefined;}
      }, clock);
      api.play(clock);
    });
    cleanups.push(() => stop?.());
  }
  return () => cleanups.forEach(cleanup => cleanup());
}
