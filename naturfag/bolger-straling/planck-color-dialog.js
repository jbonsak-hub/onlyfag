import {chromaticityFigure,planckChromaticity,setChromaticityMarker} from './cie-chromaticity.js?v=20261209-varme-stjerner';

const styles = `<style>
.ce-bb-color-dialog{box-sizing:border-box;width:min(485px,calc(100% - 20px));max-height:calc(100dvh - 20px);overflow:auto;margin:auto;padding:clamp(12px,3vw,20px);border:1px solid var(--line);border-radius:15px;background:var(--surface);color:var(--ink);box-shadow:0 18px 60px #06151b55}
.ce-bb-color-dialog::backdrop{background:#0b1a2399}
.ce-bb-color-heading{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:7px;background:var(--surface)}
.ce-bb-color-heading h3{margin:0;color:var(--ink);font-size:clamp(17px,2.8vw,21px);letter-spacing:-.015em;line-height:1.2}
.ce-bb-color-heading button{flex:none;min-height:34px;padding:5px 10px;background:var(--surface);color:var(--green);border:1px solid var(--line);border-radius:7px;font:inherit;font-size:12px;font-weight:650}
.ce-bb-color-description{margin:0;color:var(--muted);font-size:13px;line-height:1.5;max-width:45ch}
.ce-bb-color-chart{margin:10px 0 9px;padding:5px 7px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}
.ce-blackbody-model .ce-bb-color-chart svg{max-width:360px;max-height:min(52dvh,378px);min-height:0;margin-inline:auto}
.ce-bb-color-controls{display:grid;grid-template-columns:1fr auto;gap:4px 9px;align-items:baseline;color:var(--ink);font-size:13px;font-weight:650}
.ce-bb-color-controls output{color:var(--green);font-variant-numeric:tabular-nums;white-space:nowrap}
.ce-bb-color-controls input[type=range]{grid-column:1/-1;min-width:0;min-height:26px;margin:0;accent-color:var(--green)}
.ce-bb-color-dark{margin:4px 0 0;color:var(--muted);font-size:12px;line-height:1.4}
.ce-bb-color-dialog button:focus-visible,.ce-bb-color-dialog input:focus-visible{outline:2px solid var(--green);outline-offset:2px}
</style>`;

export function planckColorDialogHtml({maximumPosition,initialPosition}) {
  return `${styles}<dialog class="ce-bb-color-dialog" id="ce-bb-color-dialog" aria-labelledby="ce-bb-color-title" aria-describedby="ce-bb-color-description">
    <div class="ce-bb-color-heading">
      <h3 id="ce-bb-color-title">Glødefarge og temperatur</h3>
      <button id="ce-bb-close-color" type="button" autofocus>Lukk</button>
    </div>
    <p class="ce-bb-color-description" id="ce-bb-color-description">Temperaturlinja viser hvilke farger et glødende legeme får når det varmes opp.</p>
    <div class="ce-bb-color-chart">
      ${chromaticityFigure({id:'ce-bb-temperature-colors',planck:true,markers:[{key:'planck',kind:'point',label:'Farge ved valgt temperatur'}]})}
    </div>
    <div class="ce-bb-color-controls">
      <label for="ce-bb-color-temperature">Temperatur <span class="ce-bb-temperature-scale-note">(logaritmisk skala)</span></label>
      <output id="ce-bb-color-temperature-value" for="ce-bb-color-temperature"></output>
      <input id="ce-bb-color-temperature" type="range" min="0" max="${maximumPosition}" value="${initialPosition}" step="1">
    </div>
    <p class="ce-bb-color-dark" data-ce-bb-color-dark hidden>Gjenstanden er for kald til å gløde synlig.</p>
  </dialog>`;
}

export function mountPlanckColorDialog(root,{read,setPosition}) {
  const openButton = root.querySelector('#ce-bb-open-color');
  const dialog = root.querySelector('#ce-bb-color-dialog');
  const closeButton = dialog.querySelector('#ce-bb-close-color');
  const slider = dialog.querySelector('#ce-bb-color-temperature');
  const display = dialog.querySelector('#ce-bb-color-temperature-value');
  const darkNote = dialog.querySelector('[data-ce-bb-color-dark]');

  function render() {
    const {temperature,position,label,glows} = read();
    slider.value = String(position);
    slider.setAttribute('aria-valuetext',glows?label:`${label}, ingen synlig glød`);
    display.textContent = label;
    darkNote.hidden = glows;
    setChromaticityMarker(dialog,'planck',glows?planckChromaticity(temperature):null);
  }

  function open() {
    if (dialog.open) return;
    render();
    dialog.showModal();
    dialog.scrollTop = 0;
    openButton.setAttribute('aria-expanded','true');
    closeButton.focus({preventScroll:true});
  }

  const close = () => dialog.close();
  const onClose = () => {
    openButton.setAttribute('aria-expanded','false');
    openButton.focus({preventScroll:true});
  };
  const change = () => setPosition(slider.value);
  const dismissBackdrop = event => {
    if (event.target!==dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) close();
  };

  openButton.addEventListener('click',open);
  closeButton.addEventListener('click',close);
  slider.addEventListener('input',change);
  dialog.addEventListener('close',onClose);
  dialog.addEventListener('click',dismissBackdrop);
  return {
    update() {if(dialog.open)render();},
    destroy() {
      openButton.removeEventListener('click',open);
      closeButton.removeEventListener('click',close);
      slider.removeEventListener('input',change);
      dialog.removeEventListener('close',onClose);
      dialog.removeEventListener('click',dismissBackdrop);
      if (dialog.open) close();
    }
  };
}
