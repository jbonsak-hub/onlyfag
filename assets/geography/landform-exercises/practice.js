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
  const map = question.map ? mapFrame(question.map) : null;
  const figure = question.figure ? renderFigure(question.figure) : null;
  const media = map?.surface ?? figure;
  const layout = element('div', { class: 'land-practice-layout' + (media ? ' has-media' : '') }, heading);
  if (media) layout.append(media);
  layout.append(work);

  function selectPart(index) {
    const part = parts[index];
    partButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    partTitle.textContent = part.label ?? '';
    prompt.textContent = part.prompt;
    work.replaceChildren(...renderResponse(part, states[index], sectionId));
  }

  return { layout, map, selectPart };
}

function renderResponse(question, state, sectionId) {
  const responseId = sectionId + '-response';
  const answerId = sectionId + '-fasit';
  const feedback = element('p', { class: 'land-practice-feedback', role: 'status' });
  const answer = element('div', { class: 'land-practice-answer', id: answerId });
  answer.append(element('strong', {}, 'Fasit'), element('p', {}, question.answer));

  const toggle = element('button', { type: 'button', class: 'land-action land-primary', 'aria-controls': answerId });
  const choices = new Map();
  const isChoice = Boolean(question.choices);
  let response;
  if (isChoice) {
    response = element('fieldset', { class: 'land-practice-choices' }, element('legend', {}, 'Velg ett svar'));
    state.choiceOrder.forEach(index => {
      const field = element('input', { type: 'radio', name: responseId, value: String(index) });
      field.checked = state.choice === index;
      field.addEventListener('change', () => {
        state.choice = index;
        state.revealed = false;
        update();
      });
      choices.set(index, field);
      response.append(element('label', {}, field, element('span', {}, question.choices[index])));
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
    toggle.disabled = isChoice && state.choice === undefined;
    toggle.setAttribute('aria-expanded', String(revealed));
    toggle.textContent = revealed ? 'Skjul fasit' : isChoice ? 'Sjekk svar' : 'Vis fasit';
    feedback.textContent = isChoice && revealed
      ? (state.choice === question.correct ? 'Riktig.' : 'Se fasiten og forklaringen under.')
      : '';
    choices.forEach((field, index) => {
      field.parentElement.classList.toggle('correct-choice', revealed && index === question.correct);
      field.parentElement.classList.toggle('incorrect-choice',
        revealed && index === state.choice && index !== question.correct);
    });
  }

  toggle.addEventListener('click', () => { state.revealed = !state.revealed; update(); });
  update();

  return [response, element('div', { class: 'land-practice-actions' }, toggle, feedback), answer];
}

function renderFigure({ src, fallbackSrc, alt, credit }) {
  const image = element('img', { alt, decoding: 'async' });
  if (fallbackSrc) image.addEventListener('error', () => { image.src = fallbackSrc; }, { once: true });
  image.src = src;
  const figure = element('figure', { class: 'land-practice-figure' }, image);
  if (credit) {
    const link = element('a', { href: credit.href, target: '_blank', rel: 'noopener' }, credit.label);
    figure.append(element('figcaption', {}, link));
  }
  return figure;
}
