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
  import('./pangea-reconstruction.js?v=20261208-3').then(({ renderPangea }) => {
    if (surface.isConnected) surface.replaceWith(renderPangea(options));
  }).catch(() => {
    surface.firstChild.textContent = 'Tidskartet kunne ikke lastes. Prøv å åpne deloppgaven på nytt.';
  });
  return surface;
}

export function renderPracticeQuestion(question, parts, states, sectionId, choosePart) {
  const prompt = element('p', { class: 'land-practice-prompt' });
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
    prompt.textContent = part.prompt;
    const partMedia = part.map || part.figure || part.reconstruction ? part : question;
    const source = partMedia.map ?? partMedia.figure ?? partMedia.reconstruction ?? null;
    if (source !== currentMedia) {
      map?.dispose();
      currentMedia = source;
      map = partMedia.map ? mapFrame(partMedia.map) : null;
      const visual = map?.surface ?? (partMedia.reconstruction ? reconstructionFigure(source) : source && renderFigure(source));
      media.replaceChildren(...(visual ? [visual] : []));
      media.hidden = !source;
      layout.classList.toggle('has-media', Boolean(source));
    }
    work.replaceChildren(...renderResponse(part, states[index], sectionId));
  }

  return { layout, get map() { return map; }, selectPart };
}

function renderResponse(question, state, sectionId) {
  const responseId = sectionId + '-response';
  const answerId = sectionId + '-fasit';
  const feedback = element('p', { class: 'land-practice-feedback', role: 'status' });
  const answer = element('div', { class: 'land-practice-answer', id: answerId });
  answer.append(element('strong', {}, 'Fasit'), element('p', {}, question.answer));

  const toggle = element('button', { type: 'button', class: 'land-action land-primary', 'aria-controls': answerId });
  const choices = new Map();
  const matches = [];
  const multi = Array.isArray(question.correct);
  const correctChoices = multi ? question.correct : [question.correct];
  const matching = question.matching;
  const isChoice = Boolean(question.choices);
  let response;
  if (matching) {
    state.matches ??= Array(matching.items.length).fill(null);
    const headers = matching.headers;
    const rows = headers ? element('tbody') : element('div', { class: 'land-practice-matches' });
    response = headers ? element('table', { class: 'land-practice-match-table' },
      element('thead', {}, element('tr', {}, ...headers.map(header => element('th', { scope: 'col' }, header)))),
      rows) : rows;
    matching.items.forEach((item, i) => {
      const name = typeof item === 'string' ? item : item.label;
      const select = element('select', { id: responseId + '-' + i },
        element('option', { value: '' }, matching.placeholder ?? 'Velg navn'));
      matching.options.forEach((option, n) => select.append(element('option', { value: String(n) }, option)));
      select.value = state.matches[i] === null ? '' : String(state.matches[i]);
      select.addEventListener('change', () => {
        state.matches[i] = select.value === '' ? null : Number(select.value);
        state.revealed = false;
        update();
      });
      const label = element('label', { for: select.id }, name);
      const tile = element(headers ? 'tr' : 'div', { class: 'land-practice-match' });
      if (headers) {
        tile.append(element('th', { scope: 'row' }, label), element('td', {}, select));
      } else {
        if (item.figure) tile.append(renderFigure(item.figure));
        tile.append(label, select);
      }
      rows.append(tile);
      matches.push(tile);
    });
  } else if (isChoice) {
    response = element('fieldset', { class: 'land-practice-choices' },
      element('legend', {}, multi ? 'Velg ' + correctChoices.length + ' svar' : 'Velg ett svar'));
    if (multi) state.selected ??= new Set();
    state.choiceOrder.forEach(index => {
      const field = element('input', { type: multi ? 'checkbox' : 'radio', name: responseId, value: String(index) });
      field.checked = multi ? state.selected.has(index) : state.choice === index;
      field.addEventListener('change', () => {
        if (multi) {
          if (field.checked) state.selected.add(index);
          else state.selected.delete(index);
        } else state.choice = index;
        state.revealed = false;
        update();
      });
      choices.set(index, field);
      const label = question.choices[index].replace(/(\d) (?=\d{3}\b)/g, '$1\u202f');
      response.append(element('label', {}, field, element('span', {}, label)));
    });
  } else {
    const input = element('textarea', { id: responseId, rows: '2' });
    input.value = state.draft ?? '';
    input.addEventListener('input', () => { state.draft = input.value; });
    response = element('div', { class: 'land-practice-writing' },
      element('label', { for: responseId }, 'Ditt svar (valgfritt)'), input);
  }

  function update() {
    const revealed = Boolean(state.revealed);
    answer.hidden = !revealed;
    toggle.disabled = matching ? state.matches.includes(null) :
      isChoice && (multi ? state.selected.size !== correctChoices.length : state.choice === undefined);
    toggle.setAttribute('aria-expanded', String(revealed));
    toggle.textContent = revealed ? 'Skjul fasit' : isChoice || matching ? 'Sjekk svar' : 'Vis fasit';
    feedback.textContent = '';
    if (matching) {
      const correctCount = state.matches.filter((n, i) => n === matching.correct[i]).length;
      if (revealed) feedback.textContent = correctCount + ' av ' + matches.length + ' riktige.';
      matches.forEach((tile, i) => {
        const correct = state.matches[i] === matching.correct[i];
        tile.classList.toggle('correct-choice', revealed && correct);
        tile.classList.toggle('incorrect-choice', revealed && !correct);
        const field = tile.querySelector('select');
        if (revealed && !correct) field.setAttribute('aria-invalid', 'true');
        else field.removeAttribute('aria-invalid');
      });
    } else if (isChoice && revealed) {
      const correct = multi ? correctChoices.every(i => state.selected.has(i)) : state.choice === question.correct;
      feedback.textContent = correct ? 'Riktig.' : 'Se fasiten og forklaringen under.';
    }
    choices.forEach((field, index) => {
      field.parentElement.classList.toggle('correct-choice', revealed && correctChoices.includes(index));
      field.parentElement.classList.toggle('incorrect-choice',
        revealed && field.checked && !correctChoices.includes(index));
    });
  }

  toggle.addEventListener('click', () => { state.revealed = !state.revealed; update(); });
  update();

  return [response, element('div', { class: 'land-practice-actions' }, toggle, feedback), answer];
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
