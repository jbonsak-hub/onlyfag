(() => {
  const glossaries = [...document.querySelectorAll('.page-section[id$="-begreper"]')];
  if (!glossaries.length) return;

  function make(tag, attributes = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    node.append(...children);
    return node;
  }

  const title = make('h3', { id: 'geo-flashcard-title' });
  const close = make('button', { type: 'button', class: 'geo-flash-control' }, 'Lukk');
  const counter = make('span', { class: 'geo-flash-counter', 'aria-live': 'polite' });
  const term = make('span', { class: 'geo-flash-term' });
  const definition = make('span', { class: 'geo-flash-definition', 'aria-live': 'polite' });
  const flip = make('button', { type: 'button', class: 'geo-flash-card', 'aria-pressed': 'false' }, term, definition);
  const previous = make('button', { type: 'button', class: 'geo-flash-control', 'aria-label': 'Forrige kort' }, '←');
  const next = make('button', { type: 'button', class: 'geo-flash-control', 'aria-label': 'Neste kort' }, '→');
  const shuffle = make('button', { type: 'button', class: 'geo-flash-control' }, 'Bland kortene');
  const dialog = make('dialog', { class: 'geo-flash-dialog', 'aria-labelledby': title.id },
    make('div', { class: 'geo-flash-header' }, title, close), flip,
    make('div', { class: 'geo-flash-footer' }, previous, counter, next, shuffle));
  document.body.append(dialog);

  let cards = [];
  let index = 0;
  let flipped = false;
  let swipeStart = null;
  let suppressTapUntil = 0;
  let trigger = null;

  function showCard() {
    term.textContent = cards[index].term;
    definition.textContent = flipped ? cards[index].definition : 'Vis forklaring';
    flip.setAttribute('aria-pressed', String(flipped));
    counter.textContent = (index + 1) + ' av ' + cards.length;
    previous.disabled = next.disabled = cards.length === 1;
    shuffle.disabled = cards.length === 1;
  }

  function step(offset) {
    index = (index + offset + cards.length) % cards.length;
    flipped = false;
    showCard();
  }

  function open(glossary, button) {
    const rows = [...glossary.querySelectorAll('table tr')];
    cards = rows.flatMap(row => {
      const [left, right] = [...row.querySelectorAll(':scope > td')];
      if (!left || !right) return [];
      return [{ term: left.textContent.trim(), definition: right.textContent.trim() }];
    });
    if (!cards.length) return;
    index = 0;
    flipped = false;
    trigger = button;
    title.textContent = glossary.querySelector('h2').textContent.replace(/ – begreper$/i, '');
    showCard();
    dialog.showModal();
    flip.focus();
  }

  function addButton(glossary, anchor) {
    if (!anchor) return;
    const button = make('button', { type: 'button', class: 'geo-flash-control geo-flash-open', 'aria-haspopup': 'dialog' }, 'Flashcards');
    button.addEventListener('click', () => open(glossary, button));
    anchor.after(button);
  }

  for (const glossary of glossaries) {
    addButton(glossary, glossary.querySelector('h2'));
    const topic = glossary.id.slice(0, -'-begreper'.length);
    addButton(glossary, document.querySelector('#' + topic + '-test-begrep h3'));
  }

  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  shuffle.addEventListener('click', () => {
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    index = 0;
    flipped = false;
    showCard();
  });
  flip.addEventListener('click', () => {
    if (performance.now() < suppressTapUntil) return;
    flipped = !flipped;
    showCard();
  });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (event.key === ' ' && event.target === flip && event.repeat) {
      event.preventDefault();
    }
  });
  flip.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && event.isPrimary) swipeStart = event;
  });
  flip.addEventListener('pointerup', event => {
    if (!swipeStart || event.pointerId !== swipeStart.pointerId) return;
    const dx = event.clientX - swipeStart.clientX;
    const dy = event.clientY - swipeStart.clientY;
    swipeStart = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    suppressTapUntil = performance.now() + 350;
    step(dx < 0 ? 1 : -1);
  });
  flip.addEventListener('pointercancel', () => { swipeStart = null; });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    trigger?.focus();
    trigger = null;
  });
})();
