import {renderAntenna, bindAntenna} from './antenna.js?v=20261202-radiobolger';
import {renderElectronField, bindElectronField} from './electron-field.js?v=20261210-elektronboks';
import {rangeMarkup, bindRange} from './range.js?v=20261210-wifi-bluetooth';
import {binaryQuestion, wifiQuestion, wallQuestion, linkQuestion, streamQuestion} from './communication-questions.js?v=20261210-oppgaver';
import {binaryExerciseHtml, mountBinaryExercise} from './binart.js?v=20261210-binaer-dialog';

const fmt = (x, digits = 2) => x.toLocaleString('nb-NO', {maximumFractionDigits: digits});
const line = (points) => points.map((p,i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');
const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const sharedStyle = `<style>
.ema-spectrum-svg,.ema-atom-svg,.ema-com-svg{display:block;width:100%;height:auto;overflow:visible}
.ema-region-buttons{margin:7px 0!important;gap:5px!important}.ema-region-buttons button{font-size:11px!important;padding:5px 8px!important}
.ema-values{margin:7px 0!important;gap:6px!important}.ema-values>div{padding:7px 10px!important;border-radius:7px!important}.ema-values small{font-size:10px!important;margin-bottom:2px!important}.ema-values strong{font-size:14px!important}
.ema-spectrum-callout{padding:8px 11px!important;font-size:11px!important;line-height:1.55!important}
.ema-spectrum-model>p{font-size:11px;margin:0 0 6px}.ema-spectrum-model .controls{padding:6px 0;margin:6px 0}.ema-spectrum-model .ema-spectrum-svg{max-height:210px}
.ema-model-details{margin:7px 0 0!important;font-size:10px!important;color:var(--muted,#526a72)}.ema-model-details>p{margin:6px 0 0;font-size:11px;line-height:1.55}
.ema-atom-readout{font-size:11px!important;gap:8px 16px!important;margin:6px 0!important}.ema-atom-readout strong{font-size:13px}
.ema-rgb-layout{gap:14px!important}.ema-rgb-controls label{font-size:11px!important;margin:11px 0!important}.ema-rgb-controls>p{font-size:11px;margin:7px 0 0}.ema-rgb-screen{max-height:210px}.ema-process{margin:10px 0!important}.ema-process>div{padding:9px!important;font-size:11px!important}.ema-process strong{font-size:12px!important;margin-bottom:3px!important}
.ema-communication-heading{margin-top:24px!important;margin-bottom:10px!important}
.ema-three-list{grid-template-columns:1fr!important;gap:7px!important}.ema-three-list .concept{display:grid;grid-template-columns:150px 1fr;gap:14px;align-items:baseline;padding:9px 13px!important}.ema-three-list .concept h3,.ema-three-list .concept p{margin:0!important}
@media(max-width:600px){.ema-three-list .concept{grid-template-columns:1fr;gap:3px}.ema-spectrum-model .ema-spectrum-svg{max-height:185px}}
.ema-dark{fill:#112e3c}.ema-svg-text{fill:var(--ink,#183b40);font:13px system-ui,sans-serif}.ema-muted-text{fill:var(--muted,#526a72);font:12px system-ui,sans-serif}.ema-light-text{fill:#d6e7e8;font:13px system-ui,sans-serif}
.ema-gridline{stroke:var(--line,#d8e3de);stroke-width:1}.ema-region-buttons{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}.ema-region-buttons button{font-size:12px;padding:7px 11px;border:1px solid var(--line,#d8e3de);border-radius:8px;background:var(--surface,#fff);color:var(--ink,#183b40);cursor:pointer}.ema-region-buttons button[aria-pressed=true]{background:#1b6360;color:#fff;border-color:#1b6360}
.ema-values{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}.ema-values>div{padding:12px;border:1px solid var(--line,#d8e3de);border-radius:10px}.ema-values small{display:block;font-size:11px;color:var(--muted,#526a72);margin-bottom:4px}.ema-values strong{font-size:17px;font-variant-numeric:tabular-nums}.ema-values sup{font-size:.7em}.ema-rgb-layout{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:center}.ema-rgb-controls label{display:grid;grid-template-columns:42px 1fr 34px;align-items:center;gap:10px;margin:16px 0;font-size:13px}.ema-rgb-controls input{width:100%;min-width:0}.ema-rgb-controls output{font-variant-numeric:tabular-nums;text-align:right}.ema-rgb-screen{width:100%;aspect-ratio:1.8;border-radius:12px;display:grid;place-items:center;border:1px solid #48636c;color:white;position:relative;overflow:hidden}.ema-rgb-screen>svg{position:absolute;inset:0;width:100%;height:100%}.ema-rgb-screen output{position:absolute;bottom:12px;font:12px ui-monospace,monospace;padding:4px 7px;border-radius:5px;background:#102b3a;color:white}.ema-atom-readout{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:8px}.ema-photon-swatch{width:13px;height:13px;border-radius:50%;display:inline-block;margin-right:5px}.ema-spectrum-callout{padding:12px 15px;border-left:3px solid #4b9993;background:var(--sidebar,#eef4f1);font-size:14px;line-height:1.6}.ema-process{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:16px 0}.ema-process>div{padding:12px;background:var(--sidebar,#f0f5f0);border:1px solid var(--line,#d8e3de);border-radius:9px;font-size:12px}.ema-process strong{display:block;margin-bottom:5px;font-size:13px}.ema-spectrum-hint{font-size:12px;color:var(--muted,#526a72)}
@media(max-width:600px){.ema-rgb-layout{grid-template-columns:1fr}.ema-values{grid-template-columns:1fr}.ema-values>div{display:flex;align-items:center;justify-content:space-between;gap:10px}.ema-values small{margin:0}.ema-process{grid-template-columns:1fr 1fr}.ema-controls{gap:12px}.ema-atom-readout{font-size:13px}}

.ema-scientific{display:block;margin-top:3px;font-size:11px;font-weight:400;color:var(--muted)}
.ema-formula-box{padding:18px 20px!important}.ema-formula-grid{display:grid;grid-template-columns:.9fr 1.3fr;gap:26px}.ema-formula-box h3{font-size:16px!important;margin-bottom:10px!important}.ema-formula-box .calc-lines{font-size:17px}.ema-formula-box p{font-size:12px;line-height:1.65;margin:12px 0 0}.ema-formula-box .calc-rhs{white-space:normal}
.ema-rgb-screen{aspect-ratio:auto!important;height:auto!important;max-height:none!important;overflow:visible!important;background:#000}.ema-rgb-screen>svg{position:static!important;inset:auto!important;width:100%!important;height:auto!important;max-height:none!important;display:block;aspect-ratio:360/210}.ema-rgb-screen output{position:static!important;display:block;text-align:center;margin:0;padding:5px 8px;border-radius:0 0 10px 10px;font-size:11px}
.ema-flow-buttons{display:flex;gap:6px;flex-wrap:wrap}.ema-flow-readout{display:block;font-size:12px;line-height:1.6;padding:9px 12px;background:var(--sidebar);border-radius:8px}.ema-flow-readout strong{color:var(--green)}.ema-network-readout>div+div{margin-top:5px}.ema-network-svg,.ema-flow-svg{width:100%;height:auto;display:block}
.ema-flow-model .controls{margin:0 0 10px;padding-top:0;border-top:0}
.ema-flow-card-grid{--ema-flow-gap:clamp(12px,3vw,34px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:19px var(--ema-flow-gap);margin-bottom:10px}
.ema-flow-card-grid .ema-flow-card{position:relative;display:grid;place-items:center;align-content:center;gap:3px;min-width:0;min-height:78px;padding:4px 1px;color:var(--ink);background:var(--sidebar);border:1px solid var(--line);border-radius:8px;text-align:center;font-size:clamp(10px,1.35vw,13px);line-height:1.25}
.ema-flow-card-grid .ema-flow-card[aria-pressed=true]{color:var(--ink);background:var(--green-soft);border-color:var(--green);box-shadow:inset 0 0 0 1px var(--green)}
.ema-flow-card-grid .ema-flow-card:focus-visible{outline:2px solid var(--green);outline-offset:2px}
.ema-flow-card-grid .ema-flow-card svg{display:block;width:min(104px,100%);height:42px;margin:0;overflow:visible}
.ema-flow-card-grid .ema-flow-card:nth-child(4){grid-area:2/3}.ema-flow-card-grid .ema-flow-card:nth-child(5){grid-area:2/2}.ema-flow-card-grid .ema-flow-card:nth-child(6){grid-area:2/1}
.ema-flow-card-grid .ema-flow-card::after{position:absolute;color:var(--muted);font:13px/1 system-ui,sans-serif;pointer-events:none;text-align:center}
.ema-flow-card-grid .ema-flow-card:nth-child(-n+2)::after{content:'→';width:var(--ema-flow-gap);left:100%;top:calc(50% - 6px)}
.ema-flow-card-grid .ema-flow-card:nth-child(3)::after{content:'↓';width:100%;left:0;top:calc(100% + 3px)}
.ema-flow-card-grid .ema-flow-card:nth-child(4)::after,.ema-flow-card-grid .ema-flow-card:nth-child(5)::after{content:'←';width:var(--ema-flow-gap);right:100%;top:calc(50% - 6px)}
@media(max-width:650px){.ema-formula-grid{grid-template-columns:1fr;gap:18px}.ema-formula-box .calc-lines{font-size:15px}.ema-formula-box{padding:14px!important}.ema-rgb-screen{max-width:400px;margin-inline:auto}}

.ema-wave-types{margin:0 0 14px;display:grid;gap:0}.ema-wave-types>div{display:grid;grid-template-columns:190px 1fr;gap:16px;padding:10px 0;border-bottom:1px solid var(--line)}.ema-wave-types dt{font-weight:650;color:var(--green);font-size:13px}.ema-wave-types dd{margin:0;font-size:12px;line-height:1.65}
.ema-spectrum-model{display:block!important}.ema-spectrum-band{width:100%;grid-column:1/-1}.ema-spectrum-band-svg{display:block;width:100%;height:auto!important;max-height:none!important}.ema-spectrum-lower{display:grid;grid-template-columns:minmax(0,2fr) minmax(230px,1fr);gap:24px;align-items:start}.ema-spectrum-wave-svg{display:block;width:100%;height:auto!important;max-height:100px!important}.ema-spectrum-figure{min-width:0}.ema-spectrum-controls{padding-top:6px}.ema-spectrum-controls .controls{margin:0 0 10px!important;border-top:0;padding-top:0!important}.ema-spectrum-controls .control{max-width:none!important;width:100%}.ema-spectrum-controls .ema-region-buttons{display:grid;grid-template-columns:1fr 1fr;gap:6px!important}.ema-spectrum-controls .ema-region-buttons button{margin:0;min-width:0}.ema-spectrum-figure .ema-values{grid-template-columns:1fr;margin:8px 0 0!important}.ema-spectrum-figure .ema-values>div{display:grid;grid-template-columns:125px minmax(0,1fr);gap:10px;align-items:baseline;padding:6px 10px!important}.ema-spectrum-figure .ema-values strong{font-size:14px!important}.ema-spectrum-figure .ema-scientific{display:inline;margin-left:6px;font-size:11px}
.ema-rgb-layout{display:grid!important;grid-template-columns:minmax(0,1.5fr) minmax(230px,.9fr)!important;max-width:900px!important;gap:20px!important;padding:12px 16px!important;align-items:center}.ema-rgb-layout .ema-rgb-screen{aspect-ratio:auto!important;max-height:none!important;height:auto!important;min-height:0}.ema-rgb-layout .ema-rgb-screen>svg{aspect-ratio:600/230!important;max-height:230px!important}.ema-rgb-layout .ema-rgb-screen output{font-size:10px;padding:3px 6px}.ema-rgb-layout .ema-rgb-controls label{margin:10px 0!important;gap:8px;font-size:11px!important;grid-template-columns:38px minmax(0,1fr) 28px}.ema-rgb-layout .ema-rgb-controls .ema-region-buttons{gap:5px!important}.ema-rgb-layout .ema-rgb-caption{font-size:11px}
@media(max-width:650px){.ema-wave-types>div{grid-template-columns:1fr;gap:4px}.ema-spectrum-lower{grid-template-columns:1fr;gap:12px}.ema-spectrum-controls .ema-region-buttons{grid-template-columns:repeat(3,minmax(0,1fr))}.ema-spectrum-band-svg text{font-size:16px!important}.ema-spectrum-figure .ema-values>div{grid-template-columns:100px 1fr}.ema-rgb-layout{grid-template-columns:1fr!important;gap:12px!important;max-width:550px!important}.ema-rgb-layout .ema-rgb-screen>svg{max-height:210px!important}}

/* This custom model spans the content column and owns its two-column lower layout. */
.topic-page .model.ema-spectrum-model{display:block!important;max-width:none!important;width:100%!important;margin:12px 0!important;padding:12px 16px!important}
.topic-page .ema-spectrum-model .ema-spectrum-band{display:block;width:100%;min-width:0;max-width:none}
.topic-page .ema-spectrum-model .ema-spectrum-band-svg{width:100%!important;height:auto!important;max-width:none!important;max-height:none!important;margin:0}
.topic-page .ema-spectrum-model .ema-spectrum-lower{display:grid!important;grid-template-columns:minmax(0,1fr) 220px!important;gap:20px!important;align-items:start}
.topic-page .ema-spectrum-model .ema-spectrum-figure{display:block!important;width:100%;min-width:0;max-width:none}
.topic-page .ema-spectrum-model .ema-spectrum-wave-svg{width:100%!important;height:auto!important;max-height:80px!important;margin:0}
.topic-page .ema-spectrum-model .ema-values{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;margin:6px 0 0!important;min-width:0}
.topic-page .ema-spectrum-model .ema-values>div{display:block!important;grid-template-columns:none!important;min-width:0!important;max-width:none!important;padding:7px 9px!important;text-align:left;overflow:visible}
.topic-page .ema-spectrum-model .ema-values small{display:block!important;width:auto!important;min-width:0;font-size:11px!important;line-height:1.3;margin:0 0 3px!important;word-break:normal!important;overflow-wrap:normal!important}
.topic-page .ema-spectrum-model .ema-values strong{display:block!important;width:auto!important;min-width:0;font-size:15px!important;font-weight:650;line-height:1.45;word-break:normal!important;overflow-wrap:normal!important;white-space:normal}
.topic-page .ema-spectrum-model .ema-values .ema-scientific{display:block!important;margin:1px 0 0!important;font-size:11px!important;font-weight:400;line-height:1.35;white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important}
@media(max-width:650px){.topic-page .ema-spectrum-model .ema-spectrum-lower{grid-template-columns:1fr!important;gap:10px!important}.topic-page .ema-spectrum-model .ema-values{grid-template-columns:1fr!important}.topic-page .ema-spectrum-model .ema-values>div{padding:6px 9px!important}.topic-page .ema-spectrum-model .ema-values strong{font-size:14px!important}}
.ema-formula-box .ema-word-relation{font-size:13px;font-weight:650;line-height:1.5;margin:10px 0 5px}.ema-formula-box .ema-formula-grid>div>p:not(.ema-word-relation){font-size:11px;line-height:1.55;margin:8px 0}

.ema-binary-launch{display:inline-flex;align-items:center;gap:8px;margin-top:4px;padding:6px 10px;color:var(--green);background:var(--surface)}
.ema-binary-launch:hover,.ema-binary-launch:focus-visible{border-color:var(--green);outline-offset:3px}
.ema-link-bits{padding:5px 6px;border:1px solid var(--line);border-radius:5px;color:var(--green);background:var(--green-soft);font:650 .78rem/1 ui-monospace,monospace}
.ema-binary-dialog{width:calc(100% - 18px);max-width:680px;max-height:calc(100dvh - 18px);padding:clamp(10px,2.2vw,20px)}
.ema-binary-dialog .dialog-heading{position:sticky;top:0;z-index:1;margin:0 0 6px;background:var(--surface)}
.ema-binary-dialog .dialog-heading h2{font-size:clamp(18px,2.5vw,21px);line-height:1.25}
.topic-page .model.ema-byte-model{display:block;max-width:none}
.ema-byte-control{display:flex;align-items:end;gap:12px;flex-wrap:wrap;margin:0 0 9px}
.ema-byte-control label{display:grid;gap:4px;width:min(210px,100%);font-size:.81rem;font-weight:650}
.ema-byte-control input{width:100%;font:inherit;font-size:16px;min-height:39px;padding:6px 9px;border:1px solid var(--line);border-radius:7px;background:var(--surface);color:var(--ink)}
.ema-byte-control button{min-height:38px}
.ema-byte-count{color:var(--muted);font-size:.81rem}
.ema-byte-strip{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 16px}
.ema-byte-strip:empty{display:none}
.ema-byte-card{min-width:97px;padding:6px 9px;border:1px solid var(--line);border-radius:7px;background:var(--sidebar)}
.ema-byte-card[data-state="active"]{border-color:var(--green);outline:1px solid var(--green);background:var(--green-soft)}
.ema-byte-card[data-state="sent"]{background:var(--green-soft)}
.ema-byte-card span{display:block;color:var(--muted);font-size:.74rem;line-height:1.25;margin-bottom:3px}
.ema-byte-card code{font:650 .88rem/1.2 ui-monospace,monospace;letter-spacing:.04em;color:var(--ink)}
.ema-modulation{border:0;padding:0;margin:0;min-width:0}.ema-modulation legend{font-size:.87rem;font-weight:700;padding:0}
.ema-modulation-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:6px 0}
.ema-modulation-options button{min-height:42px;text-align:left;padding:7px 11px;border:1px solid var(--line);border-radius:7px;background:var(--surface);color:var(--ink);font-size:.87rem}
.ema-modulation-options button[aria-pressed="true"]{background:var(--green-soft);border-color:var(--green);color:var(--ink);outline:1px solid var(--green)}
.ema-mode-explanation{font-size:.79rem;margin:5px 0;color:var(--muted)}
.ema-byte-model .animation-surface{display:grid}
.topic-page .ema-byte-model .animation-surface>.animation-toolbar{position:static;grid-row:1;justify-self:end}
.ema-byte-model #ema-signal-plot{margin:5px 0 8px}
.ema-signal-characters{display:flex;flex-wrap:wrap;gap:4px}
.ema-signal-character{flex:var(--ema-signal-bytes) 1 var(--ema-signal-basis);min-width:min(100%,var(--ema-signal-basis));border:1px solid var(--line);border-radius:5px;overflow:hidden}
.ema-signal-character[data-ema-wave-state="active"]{border-color:var(--green)}
.ema-signal-letter{display:block;background:var(--sidebar);color:var(--ink);text-align:center;font-weight:700;font-size:12px;line-height:1.55}
.ema-signal-bits{display:grid;grid-template-columns:repeat(var(--ema-signal-bits),minmax(0,1fr));text-align:center;font:600 9px/1.35 ui-monospace,monospace;color:var(--muted)}
.ema-byte-model .ema-signal-character svg{display:block;width:100%;height:42px;max-height:none;margin:0}
.ema-wave-sent,.ema-wave-active{fill:var(--green-soft)}.ema-wave-sent{opacity:.62}
.ema-wave-indicator{stroke:var(--green);stroke-width:1.2;vector-effect:non-scaling-stroke}
.ema-signal-axis{display:block;text-align:right;color:var(--muted);font-size:11px;line-height:1.45}
.ema-coded-wave{fill:none;stroke:var(--muted);stroke-width:1.05;vector-effect:non-scaling-stroke}
.ema-coded-wave[data-bit="1"]{stroke:var(--green);stroke-width:1.4}
.ema-byte-result{padding:9px 11px;border-left:3px solid var(--green);background:var(--sidebar);font-size:.85rem;overflow-wrap:anywhere}
@media(max-width:435px){
 .ema-byte-card{min-width:0;padding:5px 6px}.ema-byte-card code{font-size:.79rem}
 .ema-byte-control label{width:min(164px,100%)}.ema-byte-control{gap:7px}
 .ema-modulation-options button{padding:6px 7px;font-size:.79rem}
}
</style>`;

const byteString = value => value.toString(2).padStart(8, '0');
const bitSeconds = .24;
const bitWidth = 32;

function characterWave(character, encoded, frequencyMode) {
  const bits = Array.from(encoded,byteString).join('');
  const width = bits.length * bitWidth;
  const parts = [...bits].map((bit, index) => {
    const x = index * bitWidth;
    const cycles = frequencyMode ? (bit === '1' ? 3 : 1) : 2;
    const amplitude = frequencyMode ? 12 : (bit === '1' ? 15 : 5);
    const points = Array.from({length:49}, (_, i) => [x+i/48*bitWidth,20-amplitude*Math.sin(i/48*cycles*2*Math.PI)]);
    return `<path d="M${x} 0V40" class="ema-gridline" stroke-dasharray="2 3"/><path d="${line(points)}" class="ema-coded-wave" data-bit="${bit}"/>`;
  });
  return `<div class="ema-signal-character" data-ema-wave-character style="--ema-signal-bytes:${encoded.length};--ema-signal-basis:${72*encoded.length}px;--ema-signal-bits:${bits.length}">
    <bdi class="ema-signal-letter">${escape(character === ' ' ? '␠' : character)}</bdi>
    <div class="ema-signal-bits">${[...bits].map(bit=>`<span>${bit}</span>`).join('')}</div>
    <svg viewBox="0 0 ${width} 40" preserveAspectRatio="none" aria-hidden="true">
      <rect class="ema-wave-sent" width="0" height="40"/>
      <rect class="ema-wave-active" width="${bitWidth}" height="40" visibility="hidden"/>
      <path d="M0 20H${width}" class="ema-gridline"/>
      ${parts.join('')}
      <path class="ema-wave-indicator" d="M0 0V40" visibility="hidden"/>
    </svg>
  </div>`;
}

function bindByteTransmission(root, api) {
  const q = selector => root.querySelector(selector);
  const input = q('#ema-message'), plot = q('#ema-signal-plot'), strip = q('#ema-message-bytes');
  const count = q('#ema-byte-count'), status = q('#ema-received'), explanation = q('#ema-mode-explanation');
  const restart = q('#ema-message-restart'), modes = [...root.querySelectorAll('[data-ema-mode]')];
  const encoder = new TextEncoder();
  let bytes = new Uint8Array(), characters = [], markers = [], waveSegments = [], mode = 'ask', origin = 0;
  let displayedSent = -1, displayedCount = -1;

  function drawWave(){
    const shape = mode === 'fsk' ? 'ulike frekvenser' : 'ulik amplitude';
    plot.setAttribute('aria-label', bytes.length ? `Hele meldingen som radiobølge. 0 og 1 har ${shape}.` : 'Ingen melding');
    plot.innerHTML = bytes.length
      ? `<div class="ema-signal-characters">${characters.map(([character,encoded])=>characterWave(character,encoded,mode==='fsk')).join('')}</div><span class="ema-signal-axis" aria-hidden="true">Tid →</span>`
      : '<p>Skriv en melding for å se bølgen.</p>';
    let bitOffset = 0;
    waveSegments = Array.from(plot.querySelectorAll('[data-ema-wave-character]'), (element,index)=>{
      const bitCount = characters[index][1].length*8;
      const segment = {element,bitOffset,bitCount,sent:element.querySelector('.ema-wave-sent'),active:element.querySelector('.ema-wave-active'),indicator:element.querySelector('.ema-wave-indicator')};
      bitOffset += bitCount;
      return segment;
    });
  }

  function showProgress(sent){
    for(const segment of waveSegments){
      const {element,bitOffset,bitCount,active,indicator} = segment;
      const progress = Math.min(bitCount,Math.max(0,sent-bitOffset));
      const x = progress*bitWidth;
      const sending = sent>=bitOffset && sent<bitOffset+bitCount;
      segment.sent.setAttribute('width',x);
      active.setAttribute('x',x);
      active.setAttribute('visibility',sending ? 'visible' : 'hidden');
      indicator.setAttribute('transform',`translate(${x} 0)`);
      indicator.setAttribute('visibility',sending ? 'visible' : 'hidden');
      element.setAttribute('data-ema-wave-state',sending ? 'active' : progress===bitCount ? 'sent' : 'waiting');
    }
  }

  function render(time) {
    if (!bytes.length) return;
    const bitCount = bytes.length * 8;
    const elapsed = Math.max(0, time - origin) % (bitCount * bitSeconds + 1.1);
    const sent = Math.min(bitCount, Math.floor(elapsed / bitSeconds));
    const done = sent === bitCount;
    const activeByte = Math.min(bytes.length - 1, Math.floor(sent / 8));
    const received = Math.floor(sent / 8);
    if (sent !== displayedSent) {
      showProgress(sent);
      displayedSent = sent;
    }
    if (received !== displayedCount) {
      markers.forEach((marker, index) => marker.setAttribute('data-state',
        index < received ? 'sent' : index === activeByte ? 'active' : 'waiting'));
      const decoded = new TextDecoder().decode(bytes.slice(0, received), {stream: !done});
      status.textContent = `Mottatt tekst: ${decoded || '–'} · ${received} av ${bytes.length} ${bytes.length === 1 ? 'byte' : 'byter'}`;
      displayedCount = received;
    }
  }

  function rewind(play) {
    origin = api.now(plot);
    displayedSent = displayedCount = -1;
    if (play) api.play(plot);
    api.repaint(plot);
  }

  function updateMessage() {
    bytes = encoder.encode(input.value);
    characters = Array.from(input.value,character=>[character,encoder.encode(character)]);
    let index = 0;
    strip.innerHTML = characters.map(([character,encoded])=>{
      const label = character === ' ' ? 'Mellomrom' : character;
      return Array.from(encoded, (byte, part) => `<div class="ema-byte-card" data-ema-byte="${index++}" data-state="waiting">
        <span>${escape(label)}${encoded.length > 1 ? ` · ${part+1}/${encoded.length}` : ''}</span><code>${byteString(byte)}</code>
      </div>`).join('');
    }).join('');
    markers = [...strip.querySelectorAll('[data-ema-byte]')];
    count.textContent = `${bytes.length} ${bytes.length === 1 ? 'byte' : 'byter'} · ${bytes.length * 8} biter`;
    restart.disabled = !bytes.length;
    if (!bytes.length) {
      status.textContent = 'Ingen data å sende ennå.';
    }
    drawWave();
    rewind(false);
  }

  modes.forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.emaMode;
    modes.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    explanation.textContent = mode === 'fsk'
      ? '0 gir lav frekvens, 1 gir høy frekvens. Amplituden er den samme.'
      : '0 gir lav amplitude, 1 gir høy amplitude. Frekvensen er den samme.';
    drawWave();
    rewind(false);
  }));
  input.addEventListener('input', updateMessage);
  restart.addEventListener('click', () => rewind(true));
  api.onFrame(render, plot);
  updateMessage();
}

function mountCommunication(root,api){
  bindByteTransmission(root,api);
  mountCommunicationFlow(root,api);
  mountBinaryDialog(root);
  mountMobileNetwork(root,api);
  bindRange(root);
  const stopAntenna = bindAntenna(root,api);
  const stopElectronField = bindElectronField(root,api);
  return () => {
    stopAntenna?.();
    stopElectronField?.();
  };
}

const binaryStyles = new URL('./binart.css?v=20261210-binaer-dialog',import.meta.url).href;
const binaryDialog = `<link rel="stylesheet" href="${binaryStyles}">
  <button id="digital-koding" class="ema-binary-launch" type="button" aria-haspopup="dialog" aria-controls="ema-binary-dialog" aria-expanded="false">
    <span class="ema-link-bits" aria-hidden="true">0101</span> Prøv binærspråket
  </button>
  <dialog id="ema-binary-dialog" class="ema-binary-dialog" aria-labelledby="ema-binary-title">
    <div class="dialog-heading"><h2 id="ema-binary-title">Binære tall og tekst</h2><button id="ema-binary-close" class="icon-button" type="button" aria-label="Lukk" autofocus>×</button></div>
    ${binaryExerciseHtml}
  </dialog>`;

function mountBinaryDialog(root){
  const launch = root.querySelector('#digital-koding');
  const dialog = root.querySelector('#ema-binary-dialog');
  const close = dialog.querySelector('#ema-binary-close');
  let ready = false;

  launch.addEventListener('click',()=>{
    if (!ready) {
      mountBinaryExercise(dialog);
      ready = true;
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    launch.setAttribute('aria-expanded','true');
    close.focus({preventScroll:true});
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{
    launch.setAttribute('aria-expanded','false');
    launch.focus({preventScroll:true});
  });
  dialog.addEventListener('click',event=>{
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close();
  });
}

const flowPhone = '<rect x="44" y="2" width="32" height="48" rx="5" fill="var(--surface)" stroke="var(--green)" stroke-width="1.5"/><rect x="48" y="9" width="24" height="29" rx="2" fill="var(--green-soft)"/><text data-ema-flow-message x="60" y="27" text-anchor="middle" fill="var(--ink)" font-size="9">HEI</text><circle cx="60" cy="44" r="2" fill="var(--green)"/>';
const flowStages = [
  ['Melding','En melding begynner som tekst, lyd eller bilde i en enhet.',flowPhone],
  ['Biter','Teksten kodes som biter. Her vises den første byten. Ett tegn kan bruke flere byter i UTF-8.','<text id="ema-flow-bits" x="60" y="31" text-anchor="middle" fill="var(--ink)" font-size="17" font-family="ui-monospace,monospace">01001000</text>'],
  ['Bærebølge','Senderen lar bitene styre en egenskap ved bærebølgen, for eksempel amplitude eller frekvens.','<path id="ema-flow-wave" fill="none" stroke="var(--blue)" stroke-width="2.4"/>'],
  ['Antenne','Vekslende elektriske strømmer i antennen gir elektromagnetiske bølger som brer seg ut.','<path d="M60 6v40m-14 0L60 6l14 40m-22-15h16" fill="none" stroke="var(--green)" stroke-width="2"/><path d="M38 10q-13 15 0 30m44-30q13 15 0 30" fill="none" stroke="var(--blue)" stroke-width="2"/>'],
  ['Basestasjon','Basestasjonen tar imot radiosignalet og kobler informasjonen videre gjennom mobilnettet.','<path d="M54 5v42m-17 0L54 5l17 42m-31-10h28m-24-10h20m-20 10 20-10" fill="none" stroke="var(--green)" stroke-width="2"/><path d="M31 8q-13 15 0 28m46-28q13 15 0 28" fill="none" stroke="var(--blue)" stroke-width="2"/><rect x="76" y="34" width="19" height="13" rx="2" fill="var(--green)"/>'],
  ['Mottaker','Mottakerens antenne registrerer et signal. Bitene dekodes, og meldingen kan vises eller spilles av.',flowPhone]
];

const communicationFlow = `<div class="model ema-flow-model" data-model-layout="custom" data-no-animation-controls>
  <div class="controls"><label class="control" for="ema-flow-stage">Følg informasjonsveien
    <select id="ema-flow-stage"><option value="auto">Hele signalveien</option>${flowStages.map(([name],i)=>`<option value="${i}">${i+1}. ${name}</option>`).join('')}</select>
  </label></div>
  <div id="ema-flow-plot" class="ema-flow-card-grid" role="group" aria-label="Seks ledd fra melding til mottaker">
    ${flowStages.map(([name,,icon],i)=>`<button class="ema-flow-card" type="button" data-ema-flow-stage="${i}" aria-pressed="${i===0}" aria-controls="ema-flow-readout"><svg viewBox="0 0 120 52" aria-hidden="true">${icon}</svg><span>${i+1}. ${name}</span></button>`).join('')}
  </div>
  <div id="ema-flow-readout" class="ema-flow-readout"></div>
</div>`;

function mountCommunicationFlow(root,api){
  const q = selector => root.querySelector(selector);
  const choice = q('#ema-flow-stage'), input = q('#ema-message');
  const plot = q('#ema-flow-plot'), wave = q('#ema-flow-wave'), readout = q('#ema-flow-readout');
  const cards = Array.from(plot.querySelectorAll('[data-ema-flow-stage]'));
  const phones = plot.querySelectorAll('[data-ema-flow-message]'), displayedBits = q('#ema-flow-bits');
  const encoder = new TextEncoder();
  const stageSeconds = 4;
  let selected = -1, firstStage = 0, startedAt = 0;

  function showStage(index){
    if (index === selected) return;
    selected = index;
    cards.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    const [name,description] = flowStages[index];
    readout.innerHTML = `<strong>${name}</strong> ${description}`;
  }

  function animate(time){
    showStage((firstStage + Math.floor((time-startedAt)/stageSeconds)) % flowStages.length);
    const points = Array.from({length:61},(_,i)=>[8+i*104/60,26-12*Math.sin(i/60*6*Math.PI-time*2)]);
    wave.setAttribute('d',line(points));
  }

  let stopAnimation = api.onFrame(animate,plot);
  function select(value){
    choice.value = value;
    if (value === 'auto') {
      readout.removeAttribute('aria-live');
      if (!stopAnimation) {
        firstStage = selected;
        startedAt = api.now(plot);
        stopAnimation = api.onFrame(animate,plot);
      }
      api.play(plot);
    } else {
      stopAnimation?.();
      stopAnimation = null;
      readout.setAttribute('aria-live','polite');
      showStage(Number(value));
    }
  }

  function updateMessage(){
    const preview = Array.from(input.value).slice(0,3).join('') || '–';
    phones.forEach(phone=>phone.textContent=preview);
    const [firstByte] = encoder.encode(input.value);
    displayedBits.textContent = firstByte === undefined ? '–' : byteString(firstByte);
  }

  choice.addEventListener('change',()=>select(choice.value));
  cards.forEach((button,i)=>button.addEventListener('click',()=>select(String(i))));
  input.addEventListener('input',updateMessage);
  updateMessage();
}

const relayLegs=[
  {from:[46,148],to:[166,44]},
  {from:[196,44],to:[308,113]},
  {from:[322,116],to:[431,149]}
].map(({from,to})=>{
  const dx=to[0]-from[0],dy=to[1]-from[1];
  return {from,to,dx,dy,length:Math.hypot(dx,dy),angle:Math.atan2(dy,dx)*180/Math.PI};
});

const networkModel=`<style>
.ema-network-model{--relay-sky:color-mix(in srgb,var(--surface) 85%,#7cb9c9);--relay-far:color-mix(in srgb,var(--surface) 66%,#5c877e);--relay-rock:color-mix(in srgb,var(--surface) 35%,#64887f);--relay-shadow:color-mix(in srgb,var(--surface) 16%,#4e7166);--relay-ground:color-mix(in srgb,var(--surface) 70%,#739681);--relay-pulse:#be5815;container-type:inline-size}
body.dark .ema-network-model{--relay-pulse:#ffbd72}
.topic-page .ema-network-model #ema-network-plot{display:block;width:100%;height:auto;max-height:none;margin:0;border-radius:9px;background:var(--relay-sky)}
.ema-network-label{font:650 13px system-ui,sans-serif;fill:var(--ink)}
.ema-network-link{fill:none;stroke:var(--blue);stroke-width:2;stroke-linecap:round}
.ema-network-model .ema-network-caption{margin:12px 0 0;color:var(--ink);font-size:13px;line-height:1.55}
@container(max-width:480px){.ema-network-label{font-size:18px}}
@container(max-width:320px){.ema-network-label{font-size:20px}}
</style>
<p>Fjellet sperrer den direkte signalveien fra mobil A til basestasjonen. Mobil A har satellittforbindelse og kan sende meldingen over fjellet.</p>
<div class="model ema-network-model" data-model-layout="custom">
<svg id="ema-network-plot" viewBox="0 0 474 210" role="img" aria-labelledby="ema-relay-title ema-relay-desc">
  <title id="ema-relay-title">Signalveien fra mobil A via satellitt og basestasjon til mobil B</title>
  <desc id="ema-relay-desc">Et fjell ligger mellom A og basestasjonen. Tre piler viser sendingene i rekkefølge. A sender opp til satellitten, satellitten sender ned til basestasjonen, og basestasjonen sender direkte til B.</desc>
  <defs>
    <marker id="ema-relay-arrow" viewBox="0 0 10 10" markerWidth="5" markerHeight="5" refX="5" refY="5" orient="auto"><path d="M1 1 9 5 1 9Z" fill="var(--blue)"/></marker>
    <g id="ema-relay-phone" stroke="var(--ink)" stroke-width="1.6"><rect x="-8" y="-14" width="16" height="29" rx="3.5" fill="var(--surface)"/><rect x="-5.4" y="-10.7" width="10.8" height="18.4" rx="1.5" fill="var(--relay-far)" stroke="none"/><path d="M-2 11h4" stroke-linecap="round"/></g>
  </defs>
  <path d="M0 157 50 148 80 142 108 122 124 125 152 95 167 101 181 90 199 108 217 102 243 132 263 129 290 148 329 145 354 154 391 146 415 151 453 142 474 149V173H0Z" fill="var(--relay-far)"/>
  <path d="M45 149 315 114" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="3 5"/>
  <path d="M33 170 79 151 108 129 127 119 146 94 154 96 172 72 190 91 197 89 221 117 231 115 257 138 289 158 309 170Z" fill="var(--relay-rock)"/>
  <path d="M172 72 164 105 171 103 155 128 142 134 129 151 160 136 183 113 192 108 213 125 209 116 221 117 197 89 190 91Z" fill="var(--relay-shadow)"/>
  <path d="m155 93 17-21 18 19 7-2 6 8-10-3-4 3-13-12-6 8-1-5-9 10Z" fill="color-mix(in srgb,var(--surface) 72%,#b8c9c6)"/>
  <path d="M0 160Q52 169 80 164T143 162Q195 151 233 161T303 161Q345 153 376 158T438 160L474 154V210H0Z" fill="var(--relay-ground)"/>
  ${relayLegs.map(({from,to,dx,dy})=>`<path class="ema-network-link" d="M${from} l${dx/2} ${dy/2} L${to}" marker-mid="url(#ema-relay-arrow)"/>`).join('')}
  <g transform="translate(181 40) rotate(-16)" stroke="var(--ink)" stroke-linejoin="round">
    <path d="M-26 0H26" stroke-width="3"/><g fill="var(--blue)" stroke-width="1.2"><rect x="-30" y="-6" width="17" height="12" rx="1"/><rect x="13" y="-6" width="17" height="12" rx="1"/></g>
    <path d="M-24-5V5m5-10V5M19-5V5m5-10V5" fill="none" stroke="var(--surface)" stroke-width=".8"/>
    <rect x="-8" y="-7" width="16" height="14" rx="2" fill="var(--surface)" stroke-width="1.8"/><path d="M-8 9Q-1 17 7 8ZM-1 11l2 6" fill="var(--relay-rock)" stroke-width="1.4"/>
  </g>
  <g fill="none" stroke="var(--ink)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M315 108V98m-15 65 15-53 15 53m-25-15h20l-17-12h14l-11-9h8m-19 36h30m-6-15-21 13"/><path d="M309 111a9 9 0 0 1 0-13m12 0a9 9 0 0 1 0 13" stroke="var(--blue)"/><circle cx="315" cy="104" r="3" fill="var(--blue)" stroke="none"/></g>
  <use href="#ema-relay-phone" transform="translate(39 152)"/><use href="#ema-relay-phone" transform="translate(438 152)"/>
  <text class="ema-network-label" x="222" y="30">Satellitt</text><g class="ema-network-label" text-anchor="middle"><text x="40" y="192">Mobil A</text><text x="315" y="192">Basestasjon</text><text x="434" y="192">Mobil B</text></g>
  <g id="ema-relay-pulse" fill="none" stroke="var(--relay-pulse)" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M-3-4Q0 0-3 4M1-6Q6 0 1 6"/></g>
</svg>
<p id="ema-network-readout" class="ema-network-caption">Satellitten fungerer som et <strong>relé</strong>. Den mottar radiosignalet og bruker sin egen sender til å sende meldingen videre til basestasjonen. Ved refleksjon kastes en bølge tilbake fra en overflate. Basestasjonen har fri sikt til B og sender direkte dit.</p>
</div>`;

function mountMobileNetwork(root,api){
  const plot=root.querySelector('#ema-network-plot'),pulse=root.querySelector('#ema-relay-pulse');
  const speed=82,pause=.42*speed;
  const cycle=relayLegs.reduce((sum,leg)=>sum+leg.length+pause,0);
  api.onFrame(time=>{
    let travelled=time*speed%cycle;
    for(const leg of relayLegs){
      if(travelled<=leg.length){
        const fraction=travelled/leg.length;
        const x=leg.from[0]+fraction*leg.dx,y=leg.from[1]+fraction*leg.dy;
        pulse.setAttribute('visibility','visible');
        pulse.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${leg.angle.toFixed(1)})`);
        return;
      }
      travelled-=leg.length+pause;
      if(travelled<0)break;
    }
    pulse.setAttribute('visibility','hidden');
  },plot);
}

function byteTransmissionLesson() {
  return `<p>En <strong>bit</strong> er enten 0 eller 1. En <strong>byte</strong> er åtte biter. Med tekstkodingen UTF-8 er bokstavene i HEI én byte hver, så hele ordet bruker 24 biter. Bokstaver som æ, ø og å bruker to byter hver.</p>
    <div class="model ema-byte-model" data-model-layout="custom">
      <div class="ema-byte-control">
        <label for="ema-message">Din korte melding
          <input id="ema-message" type="text" maxlength="8" value="HEI" autocomplete="off" spellcheck="false">
        </label>
        <button id="ema-message-restart" type="button" class="secondary">Send fra start</button>
        <span id="ema-byte-count" class="ema-byte-count"></span>
      </div>
      <div id="ema-message-bytes" class="ema-byte-strip" aria-label="Hele meldingen kodet som byter"></div>
      <p>Det finnes flere måter å sende bitene på. I den ene betyr lav og høy <strong>amplitude</strong> 0 og 1. I den andre bruker vi to ulike <strong>frekvenser</strong>. Prøv begge og se hva som endrer seg i bølgen.</p>
      <fieldset class="ema-modulation">
        <legend>Koding av 0 og 1</legend>
        <div class="ema-modulation-options">
          <button type="button" data-ema-mode="ask" aria-pressed="true">Amplitude (ASK)</button>
          <button type="button" data-ema-mode="fsk" aria-pressed="false">Frekvens (FSK)</button>
        </div>
      </fieldset>
      <p id="ema-mode-explanation" class="ema-mode-explanation">0 gir lav amplitude, 1 gir høy amplitude. Frekvensen er den samme.</p>
      <div id="ema-signal-plot" role="img"></div>
      <div id="ema-received" class="ema-byte-result" role="status"></div>
      <details class="ema-model-details"><summary>Om modellen</summary><p>Hvert felt viser bølgen for ett tegn. Markøren viser biten som sendes. Bytene sendes i rekkefølge, og mottakeren setter dem sammen til tekst igjen. Modellen er uten støy. Tiden og radiofrekvensene er skjematiske. Wi-Fi og mobilnett bruker mer avansert modulasjon og koding.</p></details>
    </div>`;
}

export const topics = [
  {
    id:'kommunikasjon',title:'Trådløs kommunikasjon',kicker:'Fra melding til radiobølge',
    summary:'Informasjon kodes i elektromagnetiske bølger. Følg en byte gjennom sender, bærebølge og mottaker.',
    sections:[
      {title:'Fra melding til mottaker',anchor:'digital-koding',body:sharedStyle+`<p>En antenne sender ut elektromagnetiske bølger. Ved å endre bølgen på en kontrollert måte kan vi overføre lyd, bilder og data. Denne endringen kalles <strong>modulasjon</strong>.</p>`+communicationFlow+`<div class="key"><strong>Digital informasjon</strong> er bygd av biter, 0 og 1. De kan kodes med ulike amplituder, frekvenser eller faser. «Digital» betyr ikke at selve radiobølgen er firkantet.</div>`+binaryDialog},
      {title:'Slik sendes bytene i en melding',body:byteTransmissionLesson()+`<h3 class="ema-communication-heading">Hvordan lager antennen radiobølgen?</h3>`+renderAntenna()+renderElectronField()},
      {title:'Fra A til B via satellitt',body:networkModel},
      {title:'Hvilken forbindelse passer hvor?',anchor:'signalrekkevidde',body:rangeMarkup()+`<h3 class="ema-communication-heading">Hvorfor forsvinner dekningen?</h3><div class="concept-grid ema-three-list"><article class="concept"><h3>Svekkelse og hindringer</h3><p>Avstand, vegger og absorpsjon svekker signalet. Bøyning og refleksjon kan la noe av signalet nå fram selv om senderen ikke er synlig.</p></article><article class="concept"><h3>Flere veier og forstyrrelser</h3><p>Reflekterte bølger kan komme fram med ulike forsinkelser og interferere. Mottakeren må skille ønsket informasjon fra støy og andre sendere.</p></article><article class="concept"><h3>Mobilen tilpasser seg</h3><p>Ved dårlig dekning kan mobilen bruke mer energi på sending og søking etter nett. Batteribruk avhenger også av hvordan telefonen brukes.</p></article></div><p><strong>Frekvens alene avgjør ikke rekkevidde eller datahastighet.</strong> Senderstyrke, båndbredde, antenner, terreng og kodingen spiller også inn.</p>`}
    ],
    terms:[
      {term:'Bit',definition:'En binær informasjonsenhet som kan ha verdien 0 eller 1.'},
      {term:'Byte',definition:'En gruppe på åtte biter. I UTF-8 bruker et tegn én eller flere byter.'},
      {term:'Bærebølge',definition:'En bølge som endres på en kontrollert måte for å bære informasjon.'},
      {term:'Modulasjon',definition:'Å variere en egenskap ved bærebølgen, for eksempel amplitude, frekvens eller fase.'},
      {term:'Antenne',definition:'En innretning som sender eller mottar elektromagnetiske bølger.'},
      {term:'Basestasjon',definition:'Radioutstyr som forbinder mobiltelefoner i et område med resten av mobilnettet.'},
      {term:'ASK og FSK',definition:'Enkle former for digital modulasjon: biter kodes med ulike amplituder (ASK) eller frekvenser (FSK).'},
      {term:'Støy',definition:'Uønskede signaler og tilfeldige variasjoner som kan gjøre informasjon vanskeligere å lese.'}
    ],
    questions:[
      {id:'com-01',type:'mcq',level:'Start',prompt:'Hva overfører informasjonen fra en mobil til en basestasjon?',choices:['Lydbølger i lufta','Elektromagnetiske bølger','Elektroner som flyr hele veien fra mobilen','Bare infrarødt lys'],correct:1,answer:'Mobiltelefonen kommuniserer med basestasjonen ved hjelp av <strong>elektromagnetiske radiobølger</strong>.'},
      {id:'com-02',type:'open',level:'Start',prompt:'Forklar kjeden melding → sender → bølge → mottaker med et konkret eksempel.',answer:'For eksempel: En tekstmelding blir kodet som digitale data. Senderen endrer en bærebølge etter dataene, antennen sender bølgen ut, og mottakeren registrerer og dekoder signalet til informasjon igjen.'},
      {id:'com-03',type:'mcq',level:'Start',prompt:'Hva betyr modulasjon?',choices:['At alle bølger fjernes fra signalet','At informasjon kodes ved å endre en egenskap ved bølgen','At signalet alltid forsterkes','At bølgens fart endres i vakuum'],correct:1,answer:'Modulasjon betyr at for eksempel <strong>amplitude, frekvens eller fase</strong> endres slik at bølgen bærer informasjon.'},
      {id:'com-04',type:'number',level:'Bruk',prompt:'En melding består av 5 byter. Hvor mange biter er det, uten ekstra data for kontroll og adressering?',value:40,tolerance:0,unit:'biter',hint:'Én byte er åtte biter.',answer:'5 · 8 = <strong>40 biter</strong>.'},
      binaryQuestion,
      {id:'com-06',type:'mcq',level:'Bruk',prompt:'Hvilket utsagn om mobiltelefoner og radio er riktig?',choices:['En mobil mottar bare, akkurat som en vanlig radiomottaker','En mobil både sender til og mottar fra mobilnettet','En basestasjon sender lyd gjennom lufta til øret','Mobilen må se basestasjonen direkte for å ha dekning'],correct:1,answer:'En mobil har <strong>toveiskommunikasjon</strong>. En vanlig kringkastingsradio mottar fra en sender uten selv å sende en tilsvarende melding tilbake.'},
      wifiQuestion,
      wallQuestion,
      linkQuestion,
      streamQuestion,
      {id:'com-11',type:'open',level:'Utfordring',prompt:'«En høyere radiofrekvens gir alltid bedre dekning og raskere internett.» Vurder påstanden.',answer:'Påstanden er for enkel. <strong>Datahastigheten</strong> påvirkes blant annet av båndbredde, koding og signal/støy. <strong>Dekningen</strong> påvirkes av antenner, senderstyrke, terreng, absorpsjon og bøyning. Frekvens er én av flere faktorer.'},
      {id:'com-12',type:'open',level:'Bruk',prompt:'Hvorfor kan dårlig mobildekning føre til at batteriet går fortere tomt?',answer:'Telefonen kan måtte bruke <strong>mer sendeeffekt</strong>, forsøke overføringer på nytt og søke etter nett. Dermed kan energibruken øke, men batteribruken avhenger også av annen aktivitet på telefonen.'}
    ],
    resources:[
      {label:'NASA: Spekteret og kommunikasjon',url:'https://www.nasa.gov/directorates/somd/space-communications-navigation-program/spectrum-overview/'},
      {label:'PhET: Radiobølger og elektromagnetiske felt',url:'https://phet.colorado.edu/en/simulations/radio-waves'}
    ],mount:mountCommunication
  }
];
