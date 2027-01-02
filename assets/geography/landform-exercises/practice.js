import { Terrengkart } from '../kartoppgaver/kart.js?v=k9';
import { Tegning } from '../kartoppgaver/tegning.js?v=k9';
import { renderResponse, tynn } from '../kartoppgaver/svar.js?v=k9';

function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

function mapFrame(map) {
  const url = new URL(map.path, location.href);
  const surface = element('div', { class: 'land-practice-map' });
  const frame = element('iframe', { title: map.title });
  let visible = false;
  const observer = new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    if (visible && !surface.contains(frame)) {
      frame.src = url.href;
      surface.append(frame);
    }
    sendTheme();
  });
  observer.observe(surface);

  function sendTheme() {
    frame.contentWindow?.postMessage({
      type: 'geo-exercise-map-host',
      dark: document.body.classList.contains('dark-mode') ||
        document.documentElement.dataset.theme === 'dark',
      visible,
    }, url.origin);
  }

  frame.addEventListener('load', sendTheme);
  return { surface, sendTheme, dispose: () => observer.disconnect() };
}

function reconstructionFigure(options) {
  const surface = element('div', { class: 'land-practice-figure' },
    element('p', { class: 'land-reconstruction-status', role: 'status' }, 'Laster tidskartet…'));
  import('./pangea-reconstruction.js?v=20261208-4').then(({ renderPangea }) => {
    if (surface.isConnected) surface.replaceWith(renderPangea(options));
  }).catch(() => {
    surface.firstChild.textContent = 'Tidskartet kunne ikke lastes. Prøv å åpne deloppgaven på nytt.';
  });
  return surface;
}

// Hvert sted introduseres én gang: hvor det er og hvorfor det er interessant. Eleven zoomer inn selv, og så kommer spørsmålet.
const introdusert = new Set();

export function renderPracticeQuestion(question, parts, states, sectionId, choosePart) {
  const prompt = element('p', { class: 'land-practice-prompt', tabindex: '-1' });
  const heading = element('div', { class: 'land-practice-heading' },
    element('h3', { tabindex: '-1' }, question.title));
  const partTitle = element('h4', { class: 'land-practice-part-title', 'aria-live': 'polite' });
  const partButtons = parts.length > 1 ? parts.map((part, index) => {
    const letter = String.fromCharCode(97 + index);
    const button = element('button', {
      type: 'button',
      class: 'land-action land-practice-part',
      'aria-label': letter + ') ' + part.label,
      title: part.label,
    }, letter);
    button.addEventListener('click', () => choosePart(index));
    return button;
  }) : [];
  if (partButtons.length) {
    heading.append(element('div', { class: 'land-practice-parts', role: 'group', 'aria-label': 'Deloppgaver' },
      element('span', {}, 'Deloppgave'), ...partButtons), partTitle);
  }
  heading.append(prompt);

  const work = element('div', { class: 'land-practice-work' });
  const media = element('div', { class: 'land-practice-media' });
  const layout = element('div', { class: 'land-practice-layout' }, heading, media, work);
  let currentMedia;
  let map;

  function selectPart(index) {
    const part = parts[index];
    partButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    partTitle.textContent = part.label ?? '';
    prompt.textContent = tynn(part.prompt);
    const partMedia = part.kart || part.map || part.figure || part.reconstruction ? part : question;
    const source = partMedia.kart ?? partMedia.map ?? partMedia.figure ?? partMedia.reconstruction ?? null;
    if (source !== currentMedia) {
      map?.dispose();
      currentMedia = source;
      map = partMedia.kart ? new (source.klasse ?? (source.tegning ? Tegning : Terrengkart))(source) : partMedia.map ? mapFrame(partMedia.map) : null;
      const visual = map?.surface ?? (partMedia.reconstruction ? reconstructionFigure(source) : source && renderFigure(source));
      media.replaceChildren(...(visual ? [visual] : []));
      media.hidden = !source;
      layout.classList.toggle('has-media', Boolean(source));
    }
    const kart = partMedia.kart ? map : null;
    kart?.rydd(); kart?.deloppgave?.(part, states[index]); // figurer med flere scener stiller seg inn etter deloppgaven
    work.replaceChildren(...renderResponse(part, states[index], sectionId, kart, renderFigure));
    layout.classList.remove('introduserer', 'introdusert'); prompt.style.minHeight = '';
    if (kart?.introtekst && !introdusert.has(kart.introtekst)) introduser(kart, prompt.textContent);
  }

  // Kartet står stille på siden mens introduksjonen byttes ut med spørsmålet.
  function introduser(kart, sporsmal) {
    const inn = element('button', { type: 'button', class: 'land-action land-primary' }, 'Zoom inn på firkanten');
    const boks = element('div', { class: 'land-practice-intro' }, inn);
    inn.addEventListener('click', () => { inn.setAttribute('aria-disabled', 'true'); kart.inn(); });
    let venter = true;
    layout.classList.add('introduserer'); work.prepend(boks);
    const hoyder = [sporsmal, tynn(kart.introtekst)].map(tekst => { prompt.textContent = tekst; return prompt.offsetHeight; });
    // På smale skjermer står kartet under teksten, så høyden må være den samme før og etter.
    if (!getComputedStyle(layout).gridTemplateColumns.includes(' ')) prompt.style.minHeight = Math.max(...hoyder) + 'px';
    const maate = kart.introduser(() => {
      if (!venter || !boks.isConnected) return;
      venter = false; introdusert.add(kart.introtekst);
      const fokus = boks.contains(document.activeElement);
      boks.remove(); prompt.textContent = sporsmal;
      layout.classList.replace('introduserer', 'introdusert');
      if (fokus) prompt.focus({ preventScroll: true });
    });
    if (maate === 'uten zoom') inn.textContent = 'Vis oppgaven';
  }

  return { layout, get map() { return map; }, selectPart };
}

export function renderFigure({ src, fallbackSrc, alt, credit, pointer, filter }) {
  const image = element('img', { alt, decoding: 'async' });
  if (filter) image.style.filter = filter;
  const figure = element('figure', { class: 'land-practice-figure' });
  if (pointer) {
    const arrow = element('span', { class: 'land-photo-pointer', 'aria-hidden': 'true', title: pointer.label });
    arrow.style.left = pointer.x + '%';
    arrow.style.top = pointer.y + '%';
    figure.append(element('div', { class: 'land-pointed-image' }, image, arrow));
  } else figure.append(image);
  if (credit) {
    const link = element('a', { href: credit.href, target: '_blank', rel: 'noopener' }, credit.label);
    figure.append(element('figcaption', {}, link));
  }
  if (fallbackSrc) image.addEventListener('error', () => {
    image.src = fallbackSrc;
    if (credit && fallbackSrc.endsWith('.svg') && !src.endsWith('.svg')) {
      figure.querySelector('figcaption').querySelector('a').textContent = 'Se originalbildet';
    }
  }, { once: true });
  image.src = src;
  return figure;
}
