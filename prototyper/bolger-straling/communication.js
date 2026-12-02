import {renderAntenna, bindAntenna} from './antenna.js?v=20261202-radiobolger';
import {rangeMarkup, bindRange} from './range.js?v=20261202-radiobolger';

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

.ema-binary-link{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;padding:11px 14px;margin:10px 0 0;border:1px solid var(--line);border-radius:10px;color:var(--ink);background:var(--surface);text-decoration:none}
.ema-binary-link:hover,.ema-binary-link:focus-visible{border-color:var(--green);outline-offset:3px}
.ema-binary-link b{display:block;color:var(--green);font-size:.98rem}.ema-binary-link small{display:block;color:var(--muted);font-size:.8rem;margin-top:2px}
.ema-link-bits{padding:7px 8px;border:1px solid var(--line);border-radius:6px;color:var(--green);background:var(--green-soft);font:650 .82rem/1 ui-monospace,monospace}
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
.ema-byte-model #ema-signal-plot{display:block;width:100%;height:auto;max-height:225px;margin:4px 0}
.ema-bit-highlight{fill:var(--green-soft,#e0efe8)}
.ema-encoded-bit{fill:var(--ink);font:650 23px ui-monospace,monospace}
.ema-signal-axis{fill:var(--muted);font:19px system-ui,sans-serif}
.ema-coded-wave{fill:none;stroke:var(--muted);stroke-width:2.4;vector-effect:non-scaling-stroke}
.ema-coded-wave[data-bit="1"]{stroke:var(--green);stroke-width:2.8}
.ema-byte-result{padding:9px 11px;border-left:3px solid var(--green);background:var(--sidebar);font-size:.85rem;overflow-wrap:anywhere}
@media(max-width:435px){
 .ema-binary-link{gap:7px;padding:9px}.ema-link-bits{padding:5px}.ema-binary-link small{line-height:1.3}
 .ema-byte-card{min-width:0;padding:5px 6px}.ema-byte-card code{font-size:.79rem}
 .ema-byte-control label{width:min(164px,100%)}.ema-byte-control{gap:7px}
 .ema-modulation-options button{padding:6px 7px;font-size:.79rem}
 .ema-encoded-bit{font-size:34px}.ema-signal-axis{font-size:29px}
}
</style>`;

const byteString = value => value.toString(2).padStart(8, '0');
const bitSeconds = .24;
const bitWidth = 90;
const plotInset = 20;

function byteWave(bits, frequencyMode) {
  const parts = [...bits].map((bit, index) => {
    const x = plotInset + index * bitWidth;
    const cycles = frequencyMode ? (bit === '1' ? 4 : 2) : 3;
    const amplitude = frequencyMode ? 29 : (bit === '1' ? 41 : 11);
    const points = Array.from({length:73}, (_, i) => [x + i / 72 * bitWidth, 92 - amplitude * Math.sin(i / 72 * cycles * 2 * Math.PI)]);
    return `<line x1="${x}" x2="${x}" y1="42" y2="140" class="ema-gridline" stroke-dasharray="3 4"/>
      <text x="${x + bitWidth / 2}" y="29" text-anchor="middle" class="ema-encoded-bit">${bit}</text>
      <path d="${line(points)}" class="ema-coded-wave" data-bit="${bit}"/>`;
  });
  return `<title>Åtte biter i en modulert radiobølge</title>
    <desc>${bits.split('').join(' ')}. Bitene har ${frequencyMode ? 'lik amplitude og to ulike frekvenser' : 'lik frekvens og to ulike amplituder'}.</desc>
    <rect id="ema-bit-highlight" x="${plotInset}" y="3" width="${bitWidth}" height="138" rx="7" class="ema-bit-highlight"/>
    <line x1="${plotInset}" x2="${plotInset + 8 * bitWidth}" y1="92" y2="92" class="ema-gridline"/>
    ${parts.join('')}
    <text x="740" y="160" text-anchor="end" class="ema-signal-axis">Tid →</text>`;
}

function bindByteTransmission(root, api) {
  const q = selector => root.querySelector(selector);
  const input = q('#ema-message'), plot = q('#ema-signal-plot'), strip = q('#ema-message-bytes');
  const count = q('#ema-byte-count'), status = q('#ema-received'), explanation = q('#ema-mode-explanation');
  const restart = q('#ema-message-restart'), modes = [...root.querySelectorAll('[data-ema-mode]')];
  const encoder = new TextEncoder();
  let bytes = new Uint8Array(), markers = [], mode = 'ask', origin = 0;
  let displayedByte = -1, displayedBit = -1, displayedCount = -1;

  function render(time) {
    if (!bytes.length) return;
    const bitCount = bytes.length * 8;
    const elapsed = Math.max(0, time - origin) % (bitCount * bitSeconds + 1.1);
    const sent = Math.min(bitCount, Math.floor(elapsed / bitSeconds));
    const done = sent === bitCount;
    const activeByte = Math.min(bytes.length - 1, Math.floor(sent / 8));
    const activeBit = done ? 8 : sent % 8;
    const received = Math.floor(sent / 8);
    if (activeByte !== displayedByte) {
      plot.innerHTML = byteWave(byteString(bytes[activeByte]), mode === 'fsk');
      displayedByte = activeByte;
      displayedBit = -1;
    }
    if (activeBit !== displayedBit) {
      const highlight = q('#ema-bit-highlight');
      highlight.setAttribute('x', plotInset + Math.min(activeBit, 7) * bitWidth);
      highlight.setAttribute('opacity', done ? '0' : '1');
      displayedBit = activeBit;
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
    displayedByte = displayedBit = displayedCount = -1;
    if (play) api.play(plot);
    api.repaint(plot);
  }

  function updateMessage() {
    bytes = encoder.encode(input.value);
    let index = 0;
    strip.innerHTML = Array.from(input.value, character => {
      const encoded = encoder.encode(character);
      const label = character === ' ' ? 'Mellomrom' : character;
      return Array.from(encoded, (byte, part) => `<div class="ema-byte-card" data-ema-byte="${index++}" data-state="waiting">
        <span>${escape(label)}${encoded.length > 1 ? ` · ${part+1}/${encoded.length}` : ''}</span><code>${byteString(byte)}</code>
      </div>`).join('');
    }).join('');
    markers = [...strip.querySelectorAll('[data-ema-byte]')];
    count.textContent = `${bytes.length} ${bytes.length === 1 ? 'byte' : 'byter'} · ${bytes.length * 8} biter`;
    restart.disabled = !bytes.length;
    if (!bytes.length) {
      plot.innerHTML = '<title>Ingen melding</title><text x="380" y="90" text-anchor="middle" class="ema-signal-axis">Skriv en melding for å se bølgen.</text>';
      status.textContent = 'Ingen data å sende ennå.';
    }
    rewind(false);
  }

  modes.forEach(button => button.addEventListener('click', () => {
    mode = button.dataset.emaMode;
    modes.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    explanation.textContent = mode === 'fsk'
      ? '0 gir lav frekvens, 1 gir høy frekvens. Amplituden er den samme.'
      : '0 gir lav amplitude, 1 gir høy amplitude. Frekvensen er den samme.';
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
  mountMobileNetwork(root,api);
  bindRange(root);
  return bindAntenna(root,api);
}

function mountCommunicationFlow(root,api){
  const q=s=>root.querySelector(s),choice=q('#ema-flow-stage'),input=q('#ema-message');
  const plot=q('#ema-flow-plot'),encoder=new TextEncoder();
  const names=['Melding','Biter','Bærebølge','Antenne','Basestasjon','Mottaker'];
  const explanations=[
    'En melding begynner som tekst, lyd eller bilde i en enhet.',
    'Teksten kodes som biter. Den første byten er markert; ett tegn kan bruke flere byter i UTF-8.',
    'Senderen lar bitene styre en egenskap ved bærebølgen, for eksempel amplitude eller frekvens.',
    'Vekslende elektriske strømmer i antennen gir elektromagnetiske bølger som brer seg ut.',
    'Basestasjonen tar imot radiosignalet og kobler informasjonen videre gjennom mobilnettet.',
    'Mottakerens antenne registrerer et signal. Bitene dekodes, og meldingen kan vises eller spilles av.'
  ];
  function render(t){
    const message=Array.from(input.value).slice(0,3).join('') || '–';
    const bytes=encoder.encode(input.value),bits=bytes.length?byteString(bytes[0]):'–';
    const selected=choice.value==='auto'?Math.floor(t*.65)%6:Number(choice.value),positions=[[108,75],[380,75],[650,75],[650,204],[380,204],[108,204]];
    let graphic='<title>Fra melding til radiobølge og tilbake til melding</title><desc>Seks ledd viser hvordan en digital melding kodes i en bærebølge, sendes med en antenne via en basestasjon og dekodes hos mottakeren.</desc><defs><marker id="ema-flow-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0 7 3.5 0 7Z" fill="#7c9f95"/></marker></defs>';
    const connections=['M185 75H292','M466 75H562','M650 111V160','M563 204H468','M294 204H186'];
    graphic+=connections.map(d=>`<path d="${d}" fill="none" stroke="#9ab2a7" stroke-width="2" marker-end="url(#ema-flow-arrow)"/>`).join('');
    positions.forEach(([x,y],i)=>{
      graphic+=`<rect x="${x-82}" y="${y-38}" width="164" height="76" rx="10" fill="${selected===i?'var(--green-soft,#e7f3e9)':'var(--sidebar,#eff4ef)'}" stroke="${selected===i?'#377b63':'var(--line,#d8e3de)'}" stroke-width="${selected===i?2:1}"/><text x="${x}" y="${i<3?25:258}" text-anchor="middle" class="ema-svg-text">${i+1}. ${names[i]}</text>`;
      if(i===0||i===5)graphic+=`<rect x="${x-18}" y="${y-26}" width="36" height="52" rx="5" fill="var(--surface,#fff)" stroke="#4b877b" stroke-width="1.5"/><rect x="${x-13}" y="${y-19}" width="26" height="32" rx="2" fill="#d5ece2"/><text x="${x}" y="${y+2}" text-anchor="middle" fill="#275f4e" font-size="10">${escape(message)}</text><circle cx="${x}" cy="${y+20}" r="2" fill="#4b877b"/>`;
      if(i===1)graphic+=`<text x="${x}" y="${y+5}" text-anchor="middle" fill="var(--ink,#20352e)" font-size="19" font-family="ui-monospace,monospace">${bits}</text>`;
      if(i===2){const pts=Array.from({length:101},(_,n)=>[x-65+n*1.3,y-18*Math.sin(n/100*6*Math.PI-t*3)]);graphic+=`<path d="${line(pts)}" fill="none" stroke="#287d89" stroke-width="2.3"/>`;}
      if(i===3)graphic+=`<path d="M${x} ${y-22}v44m-16 0 16-44 16 44m-25-15h18" fill="none" stroke="#448170" stroke-width="2"/><path d="M${x-24} ${y-20}q-13 15 0 30m48-30q13 15 0 30" fill="none" stroke="#489ead" stroke-width="2"/>`;
      if(i===4)graphic+=`<path d="M${x} ${y-23}v45m-18 0 18-45 18 45m-26-17h16" fill="none" stroke="#448170" stroke-width="2"/><path d="M${x-28} ${y-19}q-14 14 0 28m56-28q14 14 0 28" fill="none" stroke="#489ead" stroke-width="2"/><rect x="${x+30}" y="${y+7}" width="20" height="15" rx="2" fill="#8baaa0"/>`;
    });
    plot.innerHTML=graphic;
    q('#ema-flow-readout').innerHTML=`<div><strong>${names[selected]}:</strong> ${explanations[selected]}</div>`;
  }
  choice.addEventListener('change',()=>api.repaint(plot));
  input.addEventListener('input',()=>api.repaint(plot));
  api.onFrame(render,plot);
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
      <svg id="ema-signal-plot" viewBox="0 0 760 169" role="img"></svg>
      <div id="ema-received" class="ema-byte-result" role="status"></div>
      <details class="ema-model-details"><summary>Om modellen</summary><p>Det opplyste feltet viser biten som sendes. Bytene sendes i rekkefølge, og mottakeren setter dem sammen til tekst igjen. Modellen er uten støy. Tiden og radiofrekvensene er skjematiske. Wi-Fi og mobilnett bruker mer avansert modulasjon og koding.</p></details>
    </div>`;
}

export const topics = [
  {
    id:'kommunikasjon',title:'Trådløs kommunikasjon',kicker:'Fra melding til radiobølge',
    summary:'Informasjon kodes i elektromagnetiske bølger. Følg en byte gjennom sender, bærebølge og mottaker.',
    sections:[
      {title:'Fra melding til mottaker',anchor:'digital-koding',body:sharedStyle+`<p>En antenne sender ut elektromagnetiske bølger. Ved å endre bølgen på en kontrollert måte kan vi overføre lyd, bilder og data. Denne endringen kalles <strong>modulasjon</strong>.</p><div class="model ema-flow-model"><div class="controls"><label class="control" for="ema-flow-stage">Følg informasjonsveien<select id="ema-flow-stage"><option value="auto">Hele signalveien</option><option value="0">1. Melding</option><option value="1">2. Biter</option><option value="2">3. Bærebølge</option><option value="3">4. Antenne</option><option value="4">5. Basestasjon</option><option value="5">6. Mottaker</option></select></label></div><svg id="ema-flow-plot" class="ema-flow-svg" viewBox="0 0 760 280" role="img" aria-label="Seks ledd fra melding via bits og radiobølger til mottaker"></svg><div id="ema-flow-readout" class="ema-flow-readout" aria-live="polite"></div></div><div class="key"><strong>Digital informasjon</strong> er bygd av biter, 0 og 1. De kan kodes med ulike amplituder, frekvenser eller faser. «Digital» betyr ikke at selve radiobølgen er firkantet.</div><a id="digital-koding" class="ema-binary-link" href="/prototyper/bolger-straling/binart.html">
        <span class="ema-link-bits" aria-hidden="true">0101</span>
        <span><b>Prøv binærspråket</b><small>Skriv tall, bokstaver og ord med 0 og 1.</small></span>
        <span aria-hidden="true">→</span>
      </a>`},
      {title:'Slik sendes bytene i en melding',body:byteTransmissionLesson()+`<h3 class="ema-communication-heading">Hvordan lager antennen radiobølgen?</h3>`+renderAntenna()},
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
      {id:'com-05',type:'open',level:'Bruk',prompt:'Se for deg at en bølge bruker høy amplitude for 1 og lav amplitude for 0. Hvilken egenskap endres, og hva er uendret i denne enkle ASK-modellen?',answer:'<strong>Amplituden</strong> endres med bitene. Bærefrekvensen kan være uendret. Dette er ASK, amplitudeskiftmodulasjon.'},
      {id:'com-06',type:'mcq',level:'Bruk',prompt:'Hvilket utsagn om mobiltelefoner og radio er riktig?',choices:['En mobil mottar bare, akkurat som en vanlig radiomottaker','En mobil både sender til og mottar fra mobilnettet','En basestasjon sender lyd gjennom lufta til øret','Mobilen må se basestasjonen direkte for å ha dekning'],correct:1,answer:'En mobil har <strong>toveiskommunikasjon</strong>. En vanlig kringkastingsradio mottar fra en sender uten selv å sende en tilsvarende melding tilbake.'},
      {id:'com-07',type:'open',level:'Bruk',prompt:'Hvorfor kan en telefon ha Wi-Fi-forbindelse uten tilgang til internett?',answer:'<strong>Wi-Fi er den lokale radioforbindelsen</strong> til et nettverk. Nettverket eller ruteren må også ha en fungerende forbindelse videre til internett.'},
      {id:'com-08',type:'open',level:'Bruk',prompt:'Nevn to bølgefenomener som kan påvirke en trådløs forbindelse inne i et hus, og forklar kort.',answer:'<strong>Absorpsjon</strong> i vegger svekker signalet. <strong>Refleksjon</strong> lar signalet følge flere veier. <strong>Interferens</strong> mellom disse veiene kan forsterke eller svekke signalet. <strong>Bøyning</strong> kan spre bølgen forbi en kant eller åpning.'},
      {id:'com-09',type:'mcq',level:'Start',prompt:'Hvilken teknologi er laget for forbindelser på svært kort avstand, som kontaktløs betaling?',choices:['NFC','Satellitt-TV','Kringkastingsradio','Alle radiosamband har samme rekkevidde'],correct:0,answer:'<strong>NFC</strong> virker på svært kort avstand ved elektromagnetisk kobling nær antennen.'},
      {id:'com-10',type:'number',level:'Bruk',prompt:'Et radiosignal går 36 000 km fra en satellitt til en mottaker. Bruk c = 300 000 km/s. Finn minste reisetid én vei.',value:.12,tolerance:.002,unit:'s',hint:'Tid = avstand/fart.',answer:'t = s/c = 36 000 / 300 000 s = <strong>0,12 s</strong>. Andre deler av forbindelsen kan gi ekstra forsinkelse.'},
      {id:'com-11',type:'open',level:'Utfordring',prompt:'«En høyere radiofrekvens gir alltid bedre dekning og raskere internett.» Vurder påstanden.',answer:'Påstanden er for enkel. <strong>Datahastigheten</strong> påvirkes blant annet av båndbredde, koding og signal/støy. <strong>Dekningen</strong> påvirkes av antenner, senderstyrke, terreng, absorpsjon og bøyning. Frekvens er én av flere faktorer.'},
      {id:'com-12',type:'open',level:'Bruk',prompt:'Hvorfor kan dårlig mobildekning føre til at batteriet går fortere tomt?',answer:'Telefonen kan måtte bruke <strong>mer sendeeffekt</strong>, forsøke overføringer på nytt og søke etter nett. Dermed kan energibruken øke, men batteribruken avhenger også av annen aktivitet på telefonen.'}
    ],
    resources:[
      {label:'NASA: Spekteret og kommunikasjon',url:'https://www.nasa.gov/directorates/somd/space-communications-navigation-program/spectrum-overview/'},
      {label:'PhET: Radiobølger og elektromagnetiske felt',url:'https://phet.colorado.edu/en/simulations/radio-waves'}
    ],mount:mountCommunication
  }
];
