const ink = 'var(--ink,#20352e)';
const surface = 'var(--surface,#fff)';
const line = 'var(--line,#cddbd1)';
const muted = 'var(--muted,#52685f)';
const radiation = 'var(--orange,#ad5320)';
const charge = 'var(--blue,#2677a0)';

const descriptions = [
  'Uten røyk danner strålingen fra Am-241 ladde partikler i lufta. Partiklene trekkes mot de to elektrodene. Det går en liten strøm, og alarmen er av.',
  'Med røyk fester mange av de ladde partiklene seg til røykpartiklene. Færre når elektrodene, strømmen synker og alarmen går.'
];

function ion(x,y,sign){
  return `<g transform="translate(${x} ${y})">
    <circle r="6" fill="${surface}" stroke="${charge}" stroke-width="1.6"/>
    <path d="M-2.5 0h5${sign==='+'?'M0-2.5v5':''}" stroke="${charge}" stroke-width="1.5" stroke-linecap="round"/>
  </g>`;
}

function drift(x,y,up){
  return `<path d="M${x} ${y}v${up?-18:18}m-3 ${up?4:-4} 3 ${up?-4:4} 3 ${up?4:-4}"
    fill="none" stroke="${charge}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const figure = `
  <style>
    [data-ra-smoke] {max-width:510px;margin-inline:auto}
    [data-ra-smoke] label {display:flex;align-items:center;gap:7px;width:fit-content;margin:1px 4px 5px;min-height:36px;font-size:13px;font-weight:650;cursor:pointer}
    [data-ra-smoke] input {accent-color:var(--green)}
    [data-smoke-status] {margin:5px 4px 2px;text-align:center;font-size:13px;font-weight:700}
    [data-ra-smoke]:has(input:checked) [data-smoke-status] {color:var(--red)}
  </style>
  <div data-ra-smoke>
    <label><input type="checkbox" data-smoke-toggle> Røyk i kammeret</label>
    <svg viewBox="0 0 320 226" role="img" aria-labelledby="ra-smoke-title ra-smoke-desc">
      <title id="ra-smoke-title">Ioniserende røykvarsler</title>
      <desc id="ra-smoke-desc">${descriptions[0]}</desc>
      <rect x="25" y="15" width="270" height="149" rx="9" fill="${surface}" stroke="${line}"/>
      <path d="M48 39H15v161h50m207-62h33v62h-50" fill="none" stroke="${muted}" stroke-width="2" stroke-linejoin="round"/>
      <g fill="${muted}">
        <rect x="43" y="35" width="234" height="8" rx="3"/>
        <rect x="43" y="134" width="234" height="8" rx="3"/>
      </g>
      <g fill="${ink}" font-family="system-ui,sans-serif" text-anchor="middle">
        <text x="61" y="30" font-size="15" font-weight="700">−</text>
        <text x="61" y="158" font-size="15" font-weight="700">+</text>
        <text x="169" y="29" font-size="13">Elektroder</text>
        <text x="160" y="158" font-size="15" font-weight="700">Am-241</text>
      </g>
      <g fill="none" stroke="${radiation}" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 4">
        <path d="M160 132 108 61m52 71V61m0 71 51-71"/>
      </g>
      <text x="43" y="104" fill="${ink}" font-family="system-ui,sans-serif" font-size="13">Stråling</text>
      <path d="M91 108 129 93" fill="none" stroke="${radiation}" stroke-width="1.2"/>
      <path d="M144 134h32l-4-7h-24z" fill="${radiation}"/>
      <g data-clear-air>
        ${ion(105,68,'+')}${drift(105,60,true)}
        ${ion(153,72,'+')}${drift(153,64,true)}
        ${ion(210,70,'+')}${drift(210,62,true)}
        ${ion(113,107,'−')}${drift(113,115,false)}
        ${ion(204,105,'−')}${drift(204,113,false)}
        ${ion(237,106,'−')}${drift(237,114,false)}
        <text x="255" y="83" fill="${ink}" font-family="system-ui,sans-serif" font-size="14">Ioner</text>
      </g>
      <g data-smoke-air style="display:none">
        <g fill="${muted}" fill-opacity=".25" stroke="${muted}" stroke-width="1.25">
          <path d="M110 63q9-10 17-1 9 1 9 10 2 10-8 12-8 7-15-1-12 1-14-8-1-8 11-12z"/>
          <path d="M177 88q9-10 17-1 9 1 9 10 2 10-8 12-8 7-15-1-12 1-14-8-1-8 11-12z"/>
          <path d="M219 64q6-7 12 0 9-4 15 3 5 6 0 13-4 8-13 5-4 3-10 0-10-1-9-10-2-6 5-11z"/>
        </g>
        ${ion(127,72,'+')}${ion(192,95,'−')}${ion(236,70,'+')}
        ${ion(142,107,'−')}${drift(142,115,false)}
        <text x="251" y="102" fill="${ink}" font-family="system-ui,sans-serif" font-size="14">Røyk</text>
      </g>
      <rect x="65" y="183" width="190" height="35" rx="7" fill="${surface}" stroke="${line}" stroke-width="1.5"/>
      <text x="160" y="205" fill="${ink}" font-family="system-ui,sans-serif" font-size="15" text-anchor="middle">Strømmåler og alarm</text>
    </svg>
    <p data-smoke-status role="status">Liten strøm · Alarm av</p>
  </div>`;

function mountSmokeDetector(root){
  const toggle = root.querySelector('[data-smoke-toggle]');
  const clearAir = root.querySelector('[data-clear-air]');
  const smokyAir = root.querySelector('[data-smoke-air]');
  const description = root.querySelector('#ra-smoke-desc');
  const status = root.querySelector('[data-smoke-status]');
  const render = () => {
    const smoke = toggle.checked;
    clearAir.style.display=smoke?'none':'';
    smokyAir.style.display=smoke?'':'none';
    description.textContent=descriptions[Number(smoke)];
    status.textContent=smoke?'Svakere strøm · Alarm på':'Liten strøm · Alarm av';
  };
  toggle.addEventListener('change',render);
  return () => toggle.removeEventListener('change',render);
}

export const smokeDetectorQuestion = {
  id:'ra-q26',type:'open',level:'Bruk',figure,mountFigure:mountSmokeDetector,
  prompt:`<p>En ioniserende røykvarsler bruker Am-241. Når en Am-241-kjerne med 95 protoner henfaller, dannes Np-237 med 93 protoner.</p>
    <p><strong>a)</strong> Hvilken type stråling sendes ut i henfallet? Begrunn svaret ved å sammenligne kjernene.</p>
    <p><strong>b)</strong> Finn halveringstiden til Am-241 i <a href="/data/fysikk2/nuklidekart.html?subject=naturfag" target="_blank" rel="noopener">nuklidekartet</a>. Finn også batteritiden for en røykvarsler du velger. Hva varer lengst av kilden og batteriet? Begrunn svaret med tallene du fant.</p>`,
  answer:`<p><strong>a)</strong> Kjernen mister fire nukleoner, der to er protoner og to er nøytroner. Dette er en heliumkjerne, så strålingen er <strong>alfa (α)</strong>. Alfapartiklene ioniserer lufta slik at det går en liten strøm mellom elektrodene. Røykpartikler fanger opp ioner, så færre ladde partikler når elektrodene. Når strømmen synker nok, går alarmen.</p>
    <p><strong>b)</strong> <strong>Am-241-kilden varer lengst.</strong> Halveringstiden er omtrent 433 år. Batteritiden avhenger av røykvarsleren og batteriet. Selv hvis batteriet varer ti år, er omtrent 98 % av Am-241 igjen når batteriet er tomt.</p>`
};
