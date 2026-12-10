// Downlink examples for this particular house, in decimal megabytes per second.
const radios = {
  satellite: {label:'Satellitt', band:'12 GHz'},
  '3g': {label:'3G', band:'2,1 GHz'},
  '4g': {label:'4G', band:'800 MHz'},
  '5g': {label:'5G', band:'3,5 GHz'},
  wifi24: {label:'Wi-Fi', band:'2,4 GHz', showRate:true},
  wifi5: {label:'Wi-Fi', band:'5 GHz', showRate:true},
  bluetooth: {label:'Bluetooth', band:'2,4 GHz'}
};

const places = [
  {id:'satellite', label:'Satellitt', distance:'ca. 800 km', usual:'satellite', equipment:'Satellitten bruker et eget radiosamband til en satellittterminal.', links:{
    satellite:[12,'Takterminalen har fri sikt til satellitten i lav jordbane. Ruteren gir mobilen tilgang til forbindelsen.']}},
  {id:'far', label:'Fjern mast', distance:'6 km', usual:'4g', equipment:'Basestasjonen har antenner for 4G og 5G.', links:{
    '4g':[2.5,'4G på 800 MHz når huset over åsen. Den lange avstanden og terrenget gir svakere signal og lavere datafart.'],
    '5g':[0,'Åsen skjermer huset. Her er 5G-signalet på 3,5 GHz fra den fjerne masten for svakt til at mobilen får forbindelse.']}},
  {id:'street', label:'Mast ved gata', distance:'350 m', usual:'5g', equipment:'Basestasjonen sender mobilradio på 3G, 4G og 5G i modellen.', links:{
    '3g':[0.75,'I dette historiske eksemplet gir 3G dekning ved huset. 3G-nettene i Norge er nå avviklet.'],
    '4g':[10,'Den korte avstanden gir gode forhold for 4G. Mobilen får mer data per sekund enn fra 4G-masten bak åsen.'],
    '5g':[55,'Huset ligger nær 5G-masten og har nesten fri sikt. Et bredt frekvensbånd gir plass til mye data per sekund.']}},
  {id:'router', label:'Naborommet', distance:'7 m · én vegg', usual:'wifi24', equipment:'Ruteren i naborommet er en Wi-Fi-sender.', links:{
    wifi24:[12], wifi5:[7]}},
  {id:'laptop', label:'Samme rom', distance:'2 m', usual:'bluetooth', equipment:'Den bærbare PC-en kan sende lokalt med Wi-Fi og Bluetooth.', links:{
    wifi24:[16], wifi5:[40],
    bluetooth:[0.12,'PC-en kan overføre en fil direkte til mobilen med Bluetooth. På kort avstand holder det med liten sendeeffekt.']}}
];
const number = new Intl.NumberFormat('nb-NO', {maximumFractionDigits:2});
const dataRate = (source,tech) => number.format(source.links[tech]?.[0]??0);
const bluetoothSymbol = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 7l12 10-6 5V2l6 5L6 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function tree(x,y,s,fill) {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><path d="M-2 0h4v-9h-4z"/><path d="m0-29-6 11h3l-6 9h4l-5 7H10l-5-7h4l-6-9h3z"/></g>`;
}

export function mast(x,y,s) {
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke-linecap="round" stroke-linejoin="round"><path d="m-12 0 10-76 3 0 11 76m-21-11 16-13-13-12 9-11-7-10m-1 20 13 13-18 13m4-14 13 14m-13-25 10-12m-7-11 3-8" fill="none" stroke="#294857" stroke-width="2.1"/><path d="M0-75v-9m-8 7h16M-8-65H8" stroke="#315360" stroke-width="2.4"/><g fill="#eaf1ef" stroke="#3c5965" stroke-width="1.5"><rect x="-11" y="-82" width="5.5" height="18" rx="1.8"/><rect x="5" y="-82" width="5.5" height="18" rx="1.8"/></g><path d="M-14 0h28" stroke="#435f62" stroke-width="3"/></g>`;
}

export function satellite(x,y,s) {
  return `<g transform="translate(${x} ${y}) scale(${s}) rotate(22)" stroke-linejoin="round"><path d="M-24 0h48" stroke="#cfddd9" stroke-width="3"/><g fill="#446a9c" stroke="#abc8d8" stroke-width="1.5"><path d="M-40-9h25v18h-25zM15-9h25v18H15z"/></g><path d="M-32-9V9m8-18V9m47-18V9m8-18V9m-71-9h25m30 0h25" fill="none" stroke="#9bbbd0" stroke-width=".9"/><path d="m-9-8 5-4H7l5 5v14L6 12H-7l-3-5z" fill="#d8ad65" stroke="#e9d6ab" stroke-width="1.2"/><path d="m-7-8 4-3H7l4 4-4 2H-4z" fill="#f5d58f"/><path d="m5 9 7 8" stroke="#e5d7b6" stroke-width="2"/><path d="M5 16q6 10 15 2l-7-7z" fill="#e6e6d7" stroke="#8298a0"/><path d="m13 17 6 9" stroke="#f3e7cb" stroke-width="1.8"/></g>`;
}

export function house(x,y,s) {
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke-linejoin="round">
  <path d="M0-91h221v91H0z" fill="#f8e8c7" stroke="#665242" stroke-width="2"/>
  <path d="M4-87h99v82H4z" fill="#f0e5c9"/><path d="M109-87h108v82H109z" fill="#ffeac8"/>
  <path d="M0-93l108-55 116 55z" fill="#b45a46" stroke="#71483d" stroke-width="2.6"/><path d="m-8-92 116-60 121 60" fill="none" stroke="#653d38" stroke-width="7"/><path d="m12-92 96-48 102 48z" fill="#e7ac75"/><path d="M37-98h140m-108-16h76" stroke="#cc8d60" stroke-width="2"/>
  <path d="M0-92h222v5H0zM0-4h222v6H0zM102-88h6v86h-6z" fill="#846b54"/>
  <g fill="#a6cad0" stroke="#937b60" stroke-width="2"><path d="M12-76h34v28H12zM118-76h29v28h-29z"/></g><path d="M29-75v26m104-26v26M13-62h32m74 0h27" stroke="#f5e8d4" stroke-width="2"/>
  <path d="M22-32h51v4H22zm4 4h3v24h-3zm39 0h3v24h-3z" fill="#8e6a51"/><path d="M39-36v-9m16 9v-9" stroke="#203d49" stroke-width="2.3" stroke-linecap="round"/><rect x="36" y="-37" width="22" height="6" rx="2" fill="#294b54"/><circle cx="52" cy="-34" r="1" fill="#92e6d1"/>
  <path d="M113-25h31v4h-31zm3 4h2v17h-2zm23 0h2v17h-2z" fill="#98765a"/><path d="m119-39 17 1 1 13h-16z" fill="#294454"/><path d="m121-37 13 1 1 8h-12z" fill="#90bfca"/><path d="M119-25h21l-3 2h-17z" fill="#48636e"/>
  <path d="M171-25h24v5h-24zm19-16h5v17h-5z" fill="#64877c"/><path d="M174-21v17m16-17v17" stroke="#765647" stroke-width="3"/>
  <path d="m177-29-15 2-3 20h5l4-14h15q5 0 5-7z" fill="#36566d"/><path d="m163-8-4 5h-8q-1-3 4-4z" fill="#3b423d"/>
  <path d="M178-59q9-2 11 5l-2 26q-6 4-14-1l2-22z" fill="#417b6d"/><path d="m175-49-4 11-10-4-2 4 13 6q4 0 6-6l4-9" fill="#d49a72"/>
  <path d="m177-59 1-6 7-2 1 9-5 3z" fill="#ca8d69"/><ellipse cx="180" cy="-68" rx="7" ry="8" fill="#dfa881"/><path d="M173-69q-2-10 7-10 11 1 8 11l-4 1-1-5-8-1z" fill="#4c413e"/>
  <rect x="155" y="-50" width="6" height="12" rx="1.2" transform="rotate(-15 158 -44)" fill="#233942"/><path d="m157-48 2 6" stroke="#92d8da"/>
  <path d="M158-126v-13m-5 12h10" stroke="#606d67" stroke-width="2.3"/><path d="M147-145q9 16 20 3z" fill="#d8e3e2" stroke="#4f656d" stroke-width="1.7"/><path d="m160-142-6-10" stroke="#748a8b" stroke-width="1.8"/>
  </g>`;
}

function scene(narrow,source,tech) {
  const w=narrow?470:820, h=narrow?256:282, hx=narrow?259:555, hy=narrow?225:243, hs=narrow?.88:1.1;
  const sx=narrow?53:83, sy=narrow?48:44, fx=narrow?104:201, fy=narrow?169:174, fs=narrow?.61:.81;
  const nx=narrow?204:425, ny=narrow?220:232, ns=narrow?.75:.99;
  const coords = [[sx+9,sy+15],[fx,fy-76*fs],[nx,ny-76*ns],[hx+47*hs,hy-39*hs],[hx+128*hs,hy-36*hs]];
  const marker = [[sx-29,sy+17],[fx-17,fy-83*fs-5],[nx-17,ny-82*ns-7],[hx+49*hs,hy-61*hs],[hx+134*hs,hy-66*hs]];
  const idx=places.indexOf(source), from=coords[idx], to=source.id==='satellite'?[hx+157*hs,hy-146*hs]:[hx+158*hs,hy-46*hs];
  const val=source.links[tech]?.[0]||0;
  const summitY=narrow?137:120;
  const overRidge=`M${from} Q${w*.335} ${summitY-8} ${w*.385} ${summitY-3} T${to}`;
  const route=source.id==='far' && tech==='4g'?overRidge:`M${from} L${to}`;
  const p=narrow?'wr-n':'wr-w', terrain=(points)=>points.map(([x,y],i)=>`${i?'L':'M'}${(w*x).toFixed(1)} ${y}`).join(' ');
  const hills=terrain([[0,157],[.09,136],[.19,144],[.29,113],[.34,120],[.45,141],[.57,125],[.69,137],[.81,107],[.88,116],[1,99]]);
  const ridge=terrain([[0,174],[.11,163],[.205,159],[.25,164],[.32,152],[.385,summitY],[.43,145],[.5,165],[.61,176],[.73,161],[.85,156],[1,164]]);
  const trees = [[.012,176,.69],[.043,174,.88],[.069,175,.67],[.23,165,.4],[.283,159,.53],[.304,157,.48],[.32,152,.52],[.349,(152+summitY)/2,.46],[.377,summitY+3,.49],[.396,summitY+2,.6],[.414,(summitY+145)/2,.55],[.435,149,.4],[.479,161,.57],[.51,169,.62],[.535,172,.54],[.57,173,.53],[.61,178,.58],[.665,171,.53],[.7,167,.43],[.85,163,.5],[.95,158,.7]].map(([x,y,s])=>tree(w*x,y,s,'#4c7471')).join('');
  const foreground = [[.004,239,1.23],[.038,234,1.36],[.066,235,.99],[.10,235,.81],[.136,234,.76]].map(([x,y,s])=>tree(w*x,y-(narrow?15:0),s,'#42665e')).join('');
  const signal=val>0||source.links[tech] ? `<g aria-hidden="true" fill="none" stroke-linecap="round">${val>0?`<path d="${route}" stroke="#ffffe4" opacity=".8" stroke-width="5"/><path d="${route}" stroke="#096e6a" stroke-width="2.2" stroke-dasharray="5 4"/><circle cx="${to[0]}" cy="${to[1]}" r="4" fill="#0d7772" stroke="#fff" stroke-width="1.4"/>`:`<path d="M${from} L${w*.385} ${summitY}" stroke="#fff4db" stroke-width="4"/><path d="M${from} L${w*.385} ${summitY}" stroke="#a44a2a" stroke-dasharray="5 4" stroke-width="2"/><path d="m${w*.385-3} ${summitY-3} 6 6m0-6-6 6" stroke="#a44a2a" stroke-width="2"/>`}</g>`:'';
  return `<svg class="wr-scene wr-${narrow?'narrow':'wide'}" viewBox="0 0 ${w} ${h}" aria-label="Satellitt over en ås med en fjern mobilmast, en mast ved gata og et hus med en ruter i naborommet til mobilbrukeren." role="group">
  <defs><linearGradient id="${p}-sky" x1="0" y1="0" x2=".76" y2=".58" gradientUnits="objectBoundingBox"><stop stop-color="#182d50"/><stop offset=".23" stop-color="#426789"/><stop offset=".51" stop-color="#acccce"/><stop offset="1" stop-color="#eddcbd"/></linearGradient><linearGradient id="${p}-ground" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#9daf85"/><stop offset="1" stop-color="#748d70"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#${p}-sky)"/>
  <g fill="#dce5dc" opacity=".68">${[[.02,14],[.05,25],[.1,11],[.145,18],[.18,31],[.235,10],[.022,53],[.22,40],[.27,20]].map(([x,y],i)=>`<circle cx="${w*x}" cy="${y}" r="${i%3===0?1.1:.68}"/>`).join('')}</g>
  <path d="${hills}V${h}H0Z" fill="#9bafb0"/><path d="${ridge}V${h}H0Z" fill="#78968c"/>${trees}
  <path d="M0 196Q${w*.18} 152 ${w*.29} 176T${w*.55} 189T${w} 177V${h}H0Z" fill="#98ad8a"/>
  <path d="M0 ${ny+4}Q${w*.27} ${ny-16} ${w*.54} ${ny-3}T${w} ${hy-9}V${h}H0Z" fill="url(#${p}-ground)"/>
  <path d="M${w*.15} ${fy+1}C${w*.45} ${fy+6} ${w*.23} ${ny-13} ${w*.43} ${ny-2}S${w*.66} ${hy+15} ${w} ${hy+3}" fill="none" stroke="#bcae95" stroke-width="5"/>
  <path d="M${w*.29} ${h}Q${w*.35} ${ny+3} ${w*.51} ${ny+6}T${w} ${hy+4}" fill="none" stroke="#c9bfaa" stroke-width="15"/>
  <path d="M${w*.29} ${h}Q${w*.35} ${ny+3} ${w*.51} ${ny+6}T${w} ${hy+4}" fill="none" stroke="#7d8580" stroke-width="11"/>
  <path d="M${w*.29} ${h}Q${w*.35} ${ny+3} ${w*.51} ${ny+6}T${w} ${hy+4}" fill="none" stroke="#d6cfae" stroke-width="1.3" stroke-dasharray="8 7"/>
  ${foreground}${mast(fx,fy,fs)}${mast(nx,ny,ns)}${house(hx,hy,hs)}${satellite(sx,sy,narrow?.66:.9)}${source.id==='satellite' && val>0 ? `<path d="M${to}v${hs*50}H${hx+54*hs}v${hs*53}" stroke="#4f7068" stroke-width="1.3" fill="none"/><path d="M${hx+47*hs} ${hy-39*hs}Q${hx+95*hs} ${hy-59*hs} ${hx+158*hs} ${hy-46*hs}" stroke="#096e6a" stroke-width="1.6" fill="none" stroke-dasharray="3 3"/>`:''}${signal}
  ${places.map((place,i)=>`<g class="wr-pin${idx===i?' selected':''}" data-range-place="${place.id}" transform="translate(${marker[i]})"><path d="M0 0l${coords[i][0]-marker[i][0]} ${coords[i][1]-marker[i][1]}" stroke="transparent" stroke-width="28"/><title>${place.label}</title><circle class="wr-pin-halo" r="13"/><circle class="wr-pin-dot" r="10.5"/><text y="4" text-anchor="middle" fill="#173b39" font-size="12" font-weight="750">${i+1}</text><circle r="21" fill="transparent"/></g>`).join('')}</svg>`;
}

function result(source,tech) {
  const radio=radios[tech], link=source.links[tech];
  const reason=radio.showRate?'':link?.[1]??`${source.equipment} Forbindelsen til mobilen støtter derfor ikke ${radio.label} fra denne senderen.`;
  return `<div class="wr-speed"><span>Datafart til mobilen</span><strong data-range-rate>${dataRate(source,tech)} <small>MB/s</small></strong></div>
    <div class="wr-description"><strong>${radio.label} · ${radio.band} · ${source.distance}</strong>${reason?`<p>${reason}</p>`:''}</div>`;
}

function radioChoice(id,radio,source,activeTech) {
  const label=radio.showRate?`${radio.label} ${radio.band}`:radio.label;
  const rate=radio.showRate?`<small data-range-band-rate="${id}">${dataRate(source,id)} MB/s</small>`:'';
  return `<button type="button" data-range-tech="${id}" aria-pressed="${id===activeTech}">${label}${rate}</button>`;
}

export function rangeMarkup() {
  const initial=places[2], tech=initial.usual;
  const choice=id=>radioChoice(id,radios[id],initial,tech);
  return `<link rel="stylesheet" href="${new URL('./range.css?v=20261210-wifi-bluetooth',import.meta.url).href}">
    <div class="model wr-model" id="wireless-range" data-model-layout="custom">
    <div class="wr-picture">${scene(false,initial,tech)}${scene(true,initial,tech)}</div>
    <div class="wr-picture-tools"><button type="button" class="wr-bluetooth" data-range-bluetooth aria-haspopup="dialog" aria-controls="wr-bluetooth-dialog" aria-label="Om Bluetooth-symbolet" title="Om Bluetooth-symbolet">${bluetoothSymbol}</button></div>
    <dialog class="wr-bluetooth-dialog" id="wr-bluetooth-dialog" aria-labelledby="wr-bluetooth-title">
      <div class="wr-bluetooth-heading">${bluetoothSymbol}<h3 id="wr-bluetooth-title">Bluetooth-symbolet</h3></div>
      <p>Bluetooth er oppkalt etter kong Harald Blåtann. Symbolet setter sammen runene for H og B, initialene hans.</p>
      <form method="dialog"><button type="submit" class="secondary">Lukk</button></form>
    </dialog>
    <div class="wr-controls">
      <fieldset><legend>Velg sender</legend><div class="wr-choices">${places.map((place,i)=>`<button type="button" data-range-source="${place.id}" aria-pressed="${place===initial}"><span class="wr-index" aria-hidden="true">${i+1}</span>${place.label}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Velg radiosamband</legend><div class="wr-choices">
        ${['satellite','3g','4g','5g'].map(choice).join('')}
        <div class="wr-wifi-choices">${choice('wifi24')}${choice('wifi5')}</div>
        ${choice('bluetooth')}
      </div></fieldset>
    </div>
    <div class="wr-result" data-range-result aria-live="polite" aria-atomic="true">${result(initial,tech)}</div>
    <details class="wr-notes"><summary>Om datafarten i modellen</summary>
      <p>Datafarten er et eksempel på hvor mange megabyte mobilen mottar på ett sekund. 1 MB/s tilsvarer 8 Mbit/s. I et virkelig nett varierer farten med blant annet frekvensbånd, båndbredde, hindringer og antall brukere.</p>
      <p>Avstandene er komprimert, og strekene viser signalveien skjematisk. Her når 4G lenger enn 5G fordi mastene bruker ulike frekvensbånd. 5G på et lavere frekvensbånd kan også ha lang rekkevidde. 3G er med som historisk eksempel.</p>
    </details></div>`;
}

export function bindRange(root) {
  const model=root.querySelector('#wireless-range');
  if (!model) return;
  let source=places[2], tech=source.usual;
  const bluetoothDialog=model.querySelector('#wr-bluetooth-dialog');
  model.querySelector('[data-range-bluetooth]').addEventListener('click',()=>bluetoothDialog.showModal());
  model.addEventListener('click',event=>{
    const place=event.target.closest('[data-range-source],[data-range-place]');
    const radio=event.target.closest('[data-range-tech]');
    if (place) {
      const next=places.find(item=>item.id===(place.dataset.rangeSource??place.dataset.rangePlace));
      if (next===source) return;
      source=next;
      tech=source.usual;
    } else if (radio) {
      if (tech===radio.dataset.rangeTech) return;
      tech=radio.dataset.rangeTech;
    } else return;
    for (const button of model.querySelectorAll('[data-range-source]'))
      button.setAttribute('aria-pressed',String(button.dataset.rangeSource===source.id));
    for (const button of model.querySelectorAll('[data-range-tech]'))
      button.setAttribute('aria-pressed',String(button.dataset.rangeTech===tech));
    for (const rate of model.querySelectorAll('[data-range-band-rate]'))
      rate.textContent=`${dataRate(source,rate.dataset.rangeBandRate)} MB/s`;
    model.querySelector('.wr-picture').innerHTML=scene(false,source,tech)+scene(true,source,tech);
    model.querySelector('[data-range-result]').innerHTML=result(source,tech);
  });
}
