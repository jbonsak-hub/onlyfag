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
  const move = make('button', {
    type: 'button', class: 'geo-flash-control geo-flash-move',
    title: 'Dra for å flytte. Bruk piltastene for å finjustere. Trykk for å sentrere.',
    'aria-label': 'Flytt kortboksen med piltastene, eller trykk for å sentrere'
  }, 'Flytt');
  const close = make('button', { type: 'button', class: 'geo-flash-control' }, 'Lukk');
  const category = make('select', { class: 'geo-flash-category-select' });
  const filter = make('label', { class: 'geo-flash-filter' }, 'Kategori', category);
  const counter = make('span', { class: 'geo-flash-counter', 'aria-live': 'polite' });
  const term = make('span', { class: 'geo-flash-term' });
  const definition = make('span', { class: 'geo-flash-definition', 'aria-live': 'polite' });
  const flip = make('button', { type: 'button', class: 'geo-flash-card', 'aria-pressed': 'false' }, term, definition);
  const previous = make('button', { type: 'button', class: 'geo-flash-control', 'aria-label': 'Forrige kort' }, '←');
  const next = make('button', { type: 'button', class: 'geo-flash-control', 'aria-label': 'Neste kort' }, '→');
  const shuffle = make('button', { type: 'button', class: 'geo-flash-control' }, 'Bland kortene');
  const dialog = make('dialog', { class: 'geo-flash-dialog', 'aria-labelledby': title.id },
    make('div', { class: 'geo-flash-header' }, title, move, close), filter, flip,
    make('div', { class: 'geo-flash-footer' }, previous, counter, next, shuffle));
  document.body.append(dialog);

  let cards = [];
  let allCards = [];
  let index = 0;
  let flipped = false;
  let swipeStart = null;
  let suppressTapUntil = 0;
  let trigger = null;
  let drag = null;
  let moved = false;

  function resetPosition() {
    dialog.classList.remove('geo-flash-positioned');
    dialog.style.removeProperty('left');
    dialog.style.removeProperty('top');
  }

  function place(left, top) {
    const box = dialog.getBoundingClientRect();
    const viewport = document.documentElement;
    const clamp = (value, limit) => Math.max(8, Math.min(value, limit - 8));
    dialog.classList.add('geo-flash-positioned');
    dialog.style.left = clamp(left, viewport.clientWidth - box.width) + 'px';
    dialog.style.top = clamp(top, viewport.clientHeight - box.height) + 'px';
  }

  function keepOnScreen() {
    if (dialog.open && dialog.classList.contains('geo-flash-positioned')) {
      const { left, top } = dialog.getBoundingClientRect();
      place(left, top);
    }
  }

  move.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const { left, top } = dialog.getBoundingClientRect();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left, top };
    moved = false;
    move.setPointerCapture(event.pointerId);
  });
  move.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    place(drag.left + dx, drag.top + dy);
  });
  move.addEventListener('lostpointercapture', () => { drag = null; });
  move.addEventListener('click', event => {
    if (!moved || event.detail === 0) resetPosition();
    moved = false;
  });
  move.addEventListener('keydown', event => {
    const offsets = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!offsets[event.key] || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const [dx, dy] = offsets[event.key];
    const { left, top } = dialog.getBoundingClientRect();
    place(left + 20 * dx, top + 20 * dy);
  });
  window.addEventListener('resize', keepOnScreen);
  new ResizeObserver(keepOnScreen).observe(dialog);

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

  function selectCards() {
    cards = allCards.filter(card => !category.value || card.category === category.value);
    index = 0;
    flipped = false;
    showCard();
  }
  category.addEventListener('change', selectCards);

  function open(glossary, button) {
    const rows = [...glossary.querySelectorAll('table tr')];
    allCards = rows.flatMap(row => {
      const [left, right] = [...row.querySelectorAll(':scope > td')];
      if (!left || !right) return [];
      return [{ term: left.textContent.trim(), definition: right.textContent.trim(), category: row.dataset.category }];
    });
    if (!allCards.length) return;
    const names = [...new Set(allCards.map(card => card.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nb'));
    filter.hidden = !names.length;
    category.replaceChildren(make('option', { value: '' }, 'Alle begreper'),
      ...names.map(name => make('option', { value: name }, name)));
    trigger = button;
    title.textContent = glossary.querySelector('h2').textContent.replace(/ – begreper$/i, '');
    selectCards();
    resetPosition();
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
    const launcher = document.querySelector('[data-flash-topic="' + topic + '"]');
    if (launcher) launcher.addEventListener('click', () => open(glossary, launcher));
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
    if (event.target === category || event.target === move || event.altKey || event.ctrlKey || event.metaKey) return;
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
