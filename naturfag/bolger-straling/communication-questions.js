import {house, mast, satellite} from './range.js?v=20261210-wifi-bluetooth';

const ink='var(--ink,#20352e)', muted='var(--muted,#52685f)';
const surface='var(--surface,#fff)', background='var(--bg,#edf1eb)';
const blue='var(--blue,#2677a0)', green='var(--green,#236448)';

function figure(id,title,description,content,height=142,width=360){
  return `<svg data-communication-figure="${id}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-title ${id}-desc">
    <title id="${id}-title">${title}</title><desc id="${id}-desc">${description}</desc>
    <rect width="${width}" height="${height}" rx="9" fill="${background}"/>
    <g fill="${ink}" font-family="system-ui,sans-serif" font-size="16" text-anchor="middle">${content}</g>
  </svg>`;
}

const text=(x,y,value)=>`<text x="${x}" y="${y}">${value}</text>`;
const arrow=(left,right,y,color)=>`<path d="M${left} ${y}H${right}m-7-4 7 4-7 4" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

function phone(x,y){
  return `<g transform="translate(${x} ${y})" fill="${surface}" stroke="${ink}" stroke-width="2">
    <rect x="-12" y="-22" width="24" height="43" rx="4"/>
    <rect x="-8" y="-17" width="16" height="28" rx="1" fill="${background}"/>
    <path d="M-3 16h6" stroke-linecap="round"/>
  </g>`;
}

function router(x,y){
  return `<g transform="translate(${x} ${y})" fill="${surface}" stroke="${ink}" stroke-width="2">
    <rect x="-18" y="-5" width="36" height="14" rx="3"/>
    <path d="M-12-5v-13M12-5v-13" stroke-linecap="round"/>
    <circle cx="11" cy="2" r="1.5" fill="${green}" stroke="none"/>
  </g>`;
}

const bitsFigure=figure('com-05','Bitrekke, sender og mottaker',
  'Bitrekken 1, 0, 1, 1 går inn i senderen. Et spørsmålstegn står mellom sender og mottaker.',
  `<g fill="${surface}" stroke="${muted}" stroke-width="1.5">
    <rect x="17" y="38" width="96" height="35" rx="5"/>
    <rect x="135" y="38" width="72" height="35" rx="5"/>
    <rect x="248" y="38" width="95" height="35" rx="5"/>
  </g>
  <text x="65" y="61" font-family="ui-monospace,monospace" font-weight="700">1 0 1 1</text>
  ${text(171,61,'Sender')}${text(295,61,'Mottaker')}
  ${arrow(117,130,55,muted)}${arrow(212,243,55,blue)}
  <text x="226" y="37" fill="${blue}" font-size="21" font-weight="700">?</text>`,107);

const networksFigure=figure('com-07','Mobil, ruter og internett',
  'Mobilen har en Wi-Fi-forbindelse til ruteren. Et spørsmålstegn markerer forbindelsen mellom ruteren og internett.',
  `<path d="M65 51H143" stroke="${green}" stroke-width="2.5" stroke-dasharray="5 4"/>
  <path d="M193 51H270" stroke="${muted}" stroke-width="2.5" stroke-dasharray="5 4"/>
  <path d="M280 63c-12 0-12-17 0-18 1-9 12-13 17-5 9-3 17 2 18 9 12 0 13 14 1 14Z" fill="${surface}" stroke="${ink}" stroke-width="2"/>
  ${phone(45,51)}${router(169,51)}
  ${text(105,37,'Wi-Fi')}${text(231,39,'?')}
  ${text(45,96,'Mobil')}${text(169,96,'Ruter')}${text(302,96,'Internett')}`,117);

const wallsFigure=figure('com-08','To signalveier fra en ruter til en mobil',
  'Pilene går fra ruteren til mobilen. Den ene går rett fram, krysser en innervegg og er svakere på den andre siden. Den andre treffer ytterveggen og skifter retning mot mobilen.',
  `<path d="M25 25h310M173 68v75" fill="none" stroke="${muted}" stroke-width="8" stroke-linecap="round"/>
  <path d="M75 92 175 30 282 86M75 92h94" fill="none" stroke="${blue}" stroke-width="2.5"/>
  ${arrow(178,284,92,muted)}
  <path d="m278 78 4 8-9 1" fill="none" stroke="${blue}" stroke-width="2.5" stroke-linejoin="round"/>
  ${router(54,92)}${phone(306,92)}
  ${text(54,135,'Ruter')}${text(306,135,'Mobil')}
  <text x="187" y="132" text-anchor="start">Innervegg</text>`,166);

const radioPaths=[
  ['A','M86 60 337 79',213,68],
  ['B','M61 120Q206 80 335 162',185,111],
  ['C','M245 169Q285 155 335 162',282,162]
];

const houseFigure=figure('com-09','Tre forbindelser ved huset',
  'A går mellom satellitten og terminalen på taket. B går mellom mobilmasta og mobilen i huset. C går mellom ruteren i naborommet og den samme mobilen.',
  `<rect width="406" height="211" rx="9" fill="#c6dce0"/>
  <path d="M0 177Q65 153 115 173T227 175T406 152V211H0Z" fill="#90a89a"/>
  <path d="M0 198Q98 183 194 199T406 191V211H0Z" fill="#859b77"/>
  ${satellite(67,46,.77)}${mast(61,198,1.02)}${house(206,198,.83)}
  ${radioPaths.map(([label,path,x,y])=>`<g>
    <path d="${path}" fill="none" stroke="#fff5da" stroke-width="5"/>
    <path d="${path}" fill="none" stroke="#105963" stroke-width="2" stroke-dasharray="5 3"/>
    <circle cx="${x}" cy="${y}" r="12" fill="#fff5da" stroke="#105963" stroke-width="2"/>
    <text x="${x}" y="${y+5.5}" fill="#073c42" font-weight="750">${label}</text>
  </g>`).join('')}`,211,406);

const lectureFigure=figure('com-10','To veier fra foreleseren til eleven',
  'Fra foreleseren framme i salen går lyden gjennom lufta til eleven bakerst. Det samme foredraget går via mikrofon og nett til PC-en og hodetelefonene.',
  `<g fill="${surface}" stroke="${ink}" stroke-width="2" stroke-linejoin="round">
    <circle cx="48" cy="53" r="8"/><path d="M35 79V75a13 13 0 0 1 26 0v4M33 80h30l-3 14H36zM40 94v17m16-17v17" stroke-linecap="round"/>
    <rect x="287" y="64" width="35" height="23" rx="3"/><path d="M287 87h35l5 6h-45z"/>
    <path d="M329 62v-5a8 8 0 0 1 16 0v5m-16 0h4v8h-4zm12 0h4v8h-4z"/>
  </g>
  ${arrow(78,269,53,green)}${arrow(78,269,101,blue)}
  ${text(173,38,'Direkte lyd')}${text(173,87,'Via direktesending')}
  ${text(48,134,'Foreleser')}${text(310,134,'Eleven')}`,152);

export const binaryQuestion={
  id:'com-05',type:'open',level:'Bruk',
  prompt:'Vi bruker det binære tallsystemet, som består av 1-tall og 0-er, når vi sender digitale signaler. Hvordan kan vi bruke elektromagnetiske bølger til å «snakke» med dette språket?',
  figure:bitsFigure,
  answer:'Senderen kan for eksempel bruke <strong>høy amplitude for 1 og lav amplitude for 0</strong>, eller to ulike frekvenser. Mottakeren følger endringene i bølgen og leser bitene i samme rekkefølge. Å endre bølgen slik kalles modulasjon.'
};

export const wifiQuestion={
  id:'com-07',type:'open',level:'Bruk',
  prompt:'Telefonen viser at den er koblet til Wi-Fi. Likevel kommer du ikke på internett. Se på forbindelsene i figuren. Hvordan er det mulig?',
  figure:networksFigure,
  answer:'<strong>Wi-Fi er den lokale radioforbindelsen</strong> mellom mobilen og ruteren. Ruteren trenger også en fungerende forbindelse videre til internett. Hvis den forbindelsen faller ut, kan mobilen fortsatt være koblet til ruteren.'
};

export const wallQuestion={
  id:'com-08',type:'open',level:'Bruk',
  prompt:'Figuren viser to veier som signalet fra ruteren kan følge til mobilen. Hva skjer med signalet ved de to veggene, og hvordan kan det påvirke mottaket?',
  figure:wallsFigure,
  answer:'Noe av signalet går gjennom innerveggen og blir svakere, blant annet fordi veggen <strong>absorberer</strong> noe av energien. En annen del <strong>reflekteres</strong> fra ytterveggen. Når bølgene møtes ved mobilen, kan de forsterke eller svekke hverandre. Det kalles interferens.'
};

export const linkQuestion={
  id:'com-09',type:'matrix',level:'Bruk',
  prompt:'Hvilket radiosamband passer til hver av forbindelsene A, B og C? Velg ett svar per rad.',
  figure:houseFigure,
  columns:['Wi-Fi','Satellitt','Mobilnett'],
  rows:[
    {label:'A',correct:1},
    {label:'B',correct:2},
    {label:'C',correct:0}
  ],
  answer:'<strong>A:</strong> Satellitten kommuniserer med takterminalen via satellittsamband. <strong>B:</strong> Masta og mobilen bruker mobilnettet, for eksempel 4G eller 5G. <strong>C:</strong> Ruteren og mobilen i huset bruker Wi-Fi. Alle tre forbindelsene bruker radiobølger.'
};

export const streamQuestion={
  id:'com-10',type:'mcq',level:'Bruk',
  prompt:'Du sitter bakerst i en forelesningssal og følger direktesendingen på PC med hodetelefoner. I dette eksemplet hører du hvert ord i hodetelefonene <strong>1 sekund</strong> etter at foreleseren sier det. Lyden går med omtrent <strong>340 m/s</strong> gjennom lufta. Se bort fra høyttalere i salen. Hvilken avstand fra foreleseren må du passere for at lyden fra PC-en kommer først?',
  figure:lectureFigure,
  choices:['34 m','170 m','340 m','680 m'],
  correct:2,
  answer:'På ett sekund går stemmen <strong>340 m</strong> gjennom lufta. Ved omtrent 340 m når begge lydene fram samtidig. Du må sitte lenger unna for å høre PC-en først. En vanlig forelesningssal er mye kortere. Forsinkelsen varierer fra sending til sending, blant annet fordi lyd og bilde behandles og mellomlagres. Med lengre forsinkelse må du sitte enda lenger unna.'
};
