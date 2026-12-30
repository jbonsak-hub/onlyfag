import { readiness } from './readiness-data.js?v=20261230-1';

const storagePrefix = 'onlyfag:geografi:provesjekk:v1';
const checkboxes = new Map();

let storage;
try {
  storage = window.localStorage;
} catch {
  // The checklist still works when the browser blocks local storage.
}

function make(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function makeCheck(topic, sectionId, text) {
  // The wording identifies an item even if its position changes later.
  const key = [storagePrefix, topic, sectionId, text].join(':');
  const input = make('input');
  input.type = 'checkbox';
  try {
    input.checked = storage?.getItem(key) === '1';
  } catch {
    input.checked = false;
  }
  input.addEventListener('change', () => {
    try {
      if (input.checked) storage?.setItem(key, '1');
      else storage?.removeItem(key);
    } catch {
      // Keep the current check even if it cannot be saved.
    }
  });
  checkboxes.set(key, input);

  const label = make('label', 'geo-readiness-check');
  label.append(input, make('span', '', text));
  const item = make('li');
  item.append(label);
  return item;
}

function makeSection(topic, section) {
  const group = make('section', 'geo-readiness-topic');
  const heading = make('h3', '', section.title);
  heading.id = `geo-readiness-${topic}-${section.id}`;
  group.setAttribute('aria-labelledby', heading.id);

  const checklist = make('ul', 'geo-readiness-checks');
  checklist.append(...section.checks.map(text => makeCheck(topic, section.id, text)));
  group.append(heading, checklist);

  if (section.questions.length) {
    const details = make('details', 'geo-readiness-questions');
    const summary = make('summary', '', 'Øv på å forklare med konkrete eksempler');
    const prompts = make('ol');
    prompts.append(...section.questions.map(text => make('li', '', text)));
    details.append(summary);
    if (section.questionHint) details.append(make('p', 'geo-readiness-hint', section.questionHint));
    if (section.figure) {
      const image = make('img', 'geo-readiness-figure');
      image.src = section.figure.src;
      image.alt = section.figure.alt;
      image.loading = 'lazy';
      details.append(image);
    }
    details.append(prompts);
    group.append(details);
  }
  return group;
}

for (const panel of document.querySelectorAll('[data-geo-readiness]')) {
  const topic = panel.dataset.geoReadiness;
  const sections = readiness[topic];
  if (!sections) continue;
  const heading = make('h2', '', 'Er du klar for prøven?');
  heading.tabIndex = -1;
  const back = make('button', 'land-action land-session-back', '← Tilbake til test deg selv');
  back.type = 'button';
  const header = make('header', 'land-session-header');
  header.append(heading, back);
  panel.append(header, ...sections.map(section => makeSection(topic, section)));

  const launcher = document.querySelector(`button[aria-controls="${panel.id}"]`);
  launcher?.addEventListener('click', () => {
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  });
  back.addEventListener('click', () => {
    const setTestMode = { indre: window.showIndreTestMode, ytre: window.showYtreTestMode, klima: window.showKlimaTestMode }[topic];
    setTestMode('intro');
    window.scrollTo(0, 0);
    launcher?.focus({ preventScroll: true });
  });
}

if (storage) {
  window.addEventListener('storage', event => {
    if (event.storageArea !== storage) return;
    if (event.key === null) {
      for (const input of checkboxes.values()) input.checked = false;
    } else {
      const input = checkboxes.get(event.key);
      if (input) input.checked = event.newValue === '1';
    }
  });
}
