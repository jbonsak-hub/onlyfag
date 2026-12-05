import { practiceQuestions } from './practice-data.js?v=20261205-1';

export const practiceLabel = 'Kart og forklaring';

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

function renderQuestion(question, state, sectionId) {
  const responseId = sectionId + '-response';
  const answerId = sectionId + '-fasit';
  const prompt = element('p', { class: 'land-practice-prompt' }, question.prompt);
  const feedback = element('p', { class: 'land-practice-feedback', role: 'status' });
  const answer = element('div', { class: 'land-practice-answer', id: answerId });
  answer.append(element('strong', {}, 'Fasit'), element('p', {}, question.answer));

  const toggle = element('button', { type: 'button', class: 'land-action land-primary', 'aria-controls': answerId });
  const choices = [];
  const isChoice = Boolean(question.choices);
  let response;
  if (isChoice) {
    response = element('fieldset', { class: 'land-practice-choices' }, element('legend', {}, 'Velg ett svar'));
    question.choices.forEach((choice, index) => {
      const field = element('input', { type: 'radio', name: responseId, value: String(index) });
      field.checked = state.choice === index;
      field.addEventListener('change', () => {
        state.choice = index;
        state.revealed = false;
        update();
      });
      choices.push(field);
      response.append(element('label', {}, field, element('span', {}, choice)));
    });
  } else {
    const input = element('textarea', { id: responseId, rows: '2' });
    input.value = state.draft ?? '';
    input.addEventListener('input', () => { state.draft = input.value; });
    response = element('div', { class: 'land-practice-writing' },
      element('label', { for: responseId }, 'Skriv et svar hvis du vil'), input);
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

  const work = element('div', { class: 'land-practice-work' }, response,
    element('div', { class: 'land-practice-actions' }, toggle, feedback), answer);
  const map = question.map ? mapFrame(question.map) : null;
  const figure = question.figure
    ? element('div', { class: 'land-practice-figure' },
        element('img', { src: question.figure.src, alt: question.figure.alt, loading: 'lazy', decoding: 'async' }))
    : null;
  const media = map?.surface ?? figure;
  const layout = element('div', { class: 'land-practice-layout' + (media ? ' has-media' : '') }, prompt);
  if (media) layout.append(media);
  layout.append(work);
  return { layout, map };
}

export function practice(topic) {
  const questions = practiceQuestions[topic];
  const states = new Map();
  const id = 'land-practice-' + topic;
  const select = element('select', { id: id + '-select' },
    ...questions.map((question, index) => element('option', { value: String(index) }, question.title)));
  const previous = element('button', { type: 'button', class: 'land-action', 'aria-label': 'Forrige spørsmål' }, '←');
  const next = element('button', { type: 'button', class: 'land-action', 'aria-label': 'Neste spørsmål' }, '→');
  const count = element('span', { class: 'land-practice-count', role: 'status' });
  const controls = element('div', { class: 'land-practice-toolbar' },
    element('label', { for: id + '-select' }, 'Spørsmål'), select, previous, count, next);
  const stage = element('div');
  const panel = element('section', { class: 'land-practice', 'aria-label': practiceLabel }, controls, stage);
  let index = 0;
  let activeMap;

  function show() {
    const question = questions[index];
    select.value = String(index);
    count.textContent = (index + 1) + ' av ' + questions.length;
    previous.disabled = index === 0;
    next.disabled = index === questions.length - 1;
    if (!states.has(question.id)) states.set(question.id, {});
    activeMap?.dispose();
    const view = renderQuestion(question, states.get(question.id), id);
    activeMap = view.map;
    stage.replaceChildren(view.layout);
  }

  const themeObserver = new MutationObserver(() => activeMap?.sendTheme());
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  select.addEventListener('change', () => { index = Number(select.value); show(); });
  previous.addEventListener('click', () => { index--; show(); });
  next.addEventListener('click', () => { index++; show(); });
  show();
  return panel;
}
