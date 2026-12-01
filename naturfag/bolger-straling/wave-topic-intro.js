const introductions = {
  bolger: {
    question:'Hva er det som beveger seg når en bølge går?',
    text:'Havbølger kan bre seg langt. Se hvordan vannet beveger seg når en bølge passerer, og hvordan bølgelengde, frekvens og fart henger sammen.',
    image:'intro-havbolger.webp',
    alt:'Lange bølgefronter på turkist hav foran en klippekyst.',
    position:'50% 49%'
  },
  fenomener: {
    question:'Hvordan kommer bølgene inn bak moloen?',
    text:'Bølgene sprer seg på den andre siden av åpningen. Utforsk hvordan bølger endrer retning, sprer seg rundt hindringer og virker sammen når de møtes.',
    image:'intro-bolgefenomener.webp',
    alt:'Illustrasjon sett ovenfra av bølger som sprer seg fra åpningen i en molo.',
    position:'50% 57%'
  },
  em: {
    question:'Hva har en regnbue og et radiosignal til felles?',
    text:'Regnbuen viser bølgelengdene vi ser som farger. Radiobølger, infrarød stråling og UV er også deler av det elektromagnetiske spekteret. Bølgelengden er med på å bestemme hvordan strålingen kan brukes.',
    image:'intro-em-spekter.webp',
    alt:'En regnbue over en fjord med bratte fjell i bakgrunnen.',
    position:'50% 6%'
  },
  atomer: {
    question:'Hvorfor gir ulike gasser ulike spektrallinjer?',
    text:'Når en gass får energi, kan den sende ut lys. Lyset fra hydrogen gir et mønster av lyse linjer. Utforsk hva som skjer i atomene når lyset sendes ut.',
    image:'intro-atomstraaling.webp',
    alt:'Glassrør med hydrogengass som gløder rosa og fiolett.',
    position:'50% 48%'
  }
};

const styles = `<style>
.wave-topic-intro{margin:0 0 clamp(16px,2.1vw,26px);container-type:inline-size}
.wti-layout{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);overflow:hidden;border:1px solid var(--line);border-radius:15px;background:var(--surface);box-shadow:var(--shadow)}
.wti-copy{min-width:0;display:grid;align-content:center;gap:7px;padding:clamp(12px,1.6cqw,21px) clamp(12px,2.5cqw,29px)}
.wave-topic-intro .wti-copy h2{margin:0;color:var(--ink);font-size:clamp(19px,2.45cqw,28px);font-weight:750;line-height:1.15;letter-spacing:-.025em;text-wrap:balance}
.wti-copy p{margin:0;max-width:64ch;color:var(--muted);font-size:clamp(13px,1.6cqw,15px);line-height:1.48}
.wti-visual{position:relative;min-width:0;min-height:clamp(132px,16.5cqw,186px);margin:0;background:#12262d}
.wti-visual img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;object-position:var(--wti-position,center)}
.wti-hydrogen-spectrum{position:absolute;inset:21% 5% 20% 53%;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:8px;min-width:0;color:#e9e1ed;text-align:center}
.wti-spectrum-lines{position:relative;min-height:0;border-bottom:1px solid #93869b66}
.wti-spectrum-line{position:absolute;inset-block:0;left:var(--wti-line-position);width:clamp(2px,.4cqw,3px);transform:translateX(-50%);border-radius:2px 2px 0 0;background:var(--wti-line-color);box-shadow:0 0 6px var(--wti-line-color);opacity:var(--wti-line-opacity)}
.wti-spectrum-label{font-size:clamp(10px,1.5cqw,12px);font-weight:650;line-height:1.2}
@container (max-width:620px){
 .wti-layout{grid-template-columns:1fr}
 .wti-copy{gap:5px;padding:11px 12px}
 .wti-visual{min-height:0;height:clamp(80px,26cqw,128px)}
 .wti-hydrogen-spectrum{inset-block:13%;gap:4px}
 [data-wave-intro=fenomener] .wti-visual img{object-position:50% 48%}
 [data-wave-intro=atomer] .wti-visual img{object-position:50% 42%}
}
</style>`;

function hydrogenSpectrum(lines) {
  const last = lines.at(-1);
  const wavelengths = lines.slice(0,-1).map(({wavelength})=>Math.round(wavelength)).join(', ');
  return `<div class="wti-hydrogen-spectrum" data-wti-hydrogen-spectrum role="img" aria-label="Fire synlige spektrallinjer fra hydrogen ved omtrent ${wavelengths} og ${Math.round(last.wavelength)} nanometer.">
    <div class="wti-spectrum-lines" aria-hidden="true">${lines.map(({wavelength,color,intensity})=>`<span class="wti-spectrum-line" data-wti-wavelength="${wavelength}" style="--wti-line-position:${(wavelength-380)/4}%;--wti-line-color:${color};--wti-line-opacity:${.64+.36*intensity}"></span>`).join('')}</div>
    <span class="wti-spectrum-label" aria-hidden="true">Spektrallinjer fra hydrogen</span>
  </div>`;
}

export function waveTopicIntro(topic, {spectrum = []} = {}) {
  const {question,text,image,alt,position} = introductions[topic];
  const url = new URL(image,import.meta.url).href;
  return `${styles}<header class="wave-topic-intro" data-wave-intro="${topic}" aria-labelledby="wave-topic-intro-${topic}">
    <div class="wti-layout">
      <div class="wti-copy"><h2 id="wave-topic-intro-${topic}">${question}</h2><p>${text}</p></div>
      <figure class="wti-visual" style="--wti-position:${position}"><img src="${url}" width="1080" height="720" alt="${alt}" decoding="async">${spectrum.length ? hydrogenSpectrum(spectrum) : ''}</figure>
    </div>
  </header>`;
}
