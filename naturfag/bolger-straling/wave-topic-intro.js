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
  }
};

const styles = `<style>
.wave-topic-intro{margin:0 0 clamp(24px,4vw,38px);container-type:inline-size}
.wti-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);overflow:hidden;border:1px solid var(--line);border-radius:15px;background:var(--surface);box-shadow:var(--shadow)}
.wti-copy{min-width:0;display:grid;align-content:center;gap:12px;padding:clamp(16px,3.1cqw,34px)}
.wave-topic-intro .wti-copy h2{margin:0;color:var(--ink);font-size:clamp(21px,3.1cqw,33px);font-weight:750;line-height:1.15;letter-spacing:-.025em;text-wrap:balance}
.wti-copy p{margin:0;max-width:48ch;color:var(--muted);font-size:clamp(13px,1.6cqw,15px);line-height:1.55}
.wti-visual{position:relative;min-width:0;min-height:clamp(206px,25cqw,280px);margin:0;background:#12262d}
.wti-visual img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;object-position:var(--wti-position,center)}
@container (max-width:620px){
 .wti-layout{grid-template-columns:1fr}
 .wti-copy{gap:8px}
 .wti-visual{min-height:0;aspect-ratio:1.93;max-height:230px}
}
</style>`;

export function waveTopicIntro(topic) {
  const {question,text,image,alt,position} = introductions[topic];
  const url = new URL(image,import.meta.url).href;
  return `${styles}<header class="wave-topic-intro" data-wave-intro="${topic}" aria-labelledby="wave-topic-intro-${topic}">
    <div class="wti-layout">
      <div class="wti-copy"><h2 id="wave-topic-intro-${topic}">${question}</h2><p>${text}</p></div>
      <figure class="wti-visual" style="--wti-position:${position}"><img src="${url}" width="1080" height="720" alt="${alt}" decoding="async"></figure>
    </div>
  </header>`;
}
