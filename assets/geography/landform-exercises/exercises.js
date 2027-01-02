import { earthFigure, earthLabels } from './earth.js?v=20261203-1';
import { plateColumns, plateRows } from './plates.js?v=20261206-2';
import { landscapeFigure, landscapeTimeline, landformSorts } from './outer.js?v=20261207-2';
import { renderFigure, renderPracticeQuestion } from './practice.js?v=20270102-2';
import { practiceQuestions } from './practice-data.js?v=20270102-2';

const make = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  node.append(...children);
  return node;
};
const button = (label, className, attrs = {}) =>
  make('button', { type: 'button', class: className, ...attrs }, label);
const keyed = (kind, id) => kind + '-' + id;

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function attachDrag(panel, drop) {
  let source = null;
  let hovered = null;
  const clear = () => {
    hovered?.classList.remove('land-over');
    hovered = null;
  };
  panel.addEventListener('dragstart', event => {
    const item = event.target.closest('[data-drag]');
    if (!item) return;
    source = item.dataset.drag;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', source);
  });
  panel.addEventListener('dragover', event => {
    const target = event.target.closest('[data-drop]');
    if (!target || !source) { clear(); return; }
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (hovered === target) return;
    clear();
    hovered = target;
    hovered.classList.add('land-over');
  });
  panel.addEventListener('dragleave', event => {
    if (hovered && !hovered.contains(event.relatedTarget)) clear();
  });
  panel.addEventListener('drop', event => {
    const target = event.target.closest('[data-drop]');
    clear();
    if (!target || !source) return;
    event.preventDefault();
    const card = source;
    source = null;
    drop(card, target.dataset.drop);
  });
  panel.addEventListener('dragend', () => { source = null; clear(); });
}

function controls(progress, feedback, details) {
  const check = button('Sjekk svar', 'land-action land-primary', { 'data-key': 'check' });
  const reveal = button('Vis fasit', 'land-action', { 'data-key': 'reveal' });
  const reset = button('Start på nytt', 'land-action', { 'data-key': 'reset' });
  const status = make('p', { class: 'land-feedback' }, feedback || progress);
  return {
    check, reveal, reset,
    node: make('div', { class: 'land-controls' },
      make('div', { class: 'land-actions' }, check, reveal, reset),
      status,
      ...(details ? [make('p', { class: 'land-details' }, details)] : []))
  };
}

function update(panel, children, focus) {
  const active = document.activeElement;
  const key = focus ?? (panel.contains(active) ? active.dataset.key : undefined);
  panel.replaceChildren(...children);
  if (key) [...panel.querySelectorAll('[data-key]')].find(node => node.dataset.key === key)?.focus({ preventScroll: true });
}

function mark(ok) {
  return make('span', { class: 'land-mark', 'aria-label': ok ? 'Riktig' : 'Feil plass' }, ok ? '✓' : '×');
}

function visual(markup, label) {
  const graphic = make('span', { class: 'land-visual', role: 'img', 'aria-label': label });
  graphic.innerHTML = markup;
  return graphic;
}

function activityContent(figure, ...children) {
  if (!figure) return children;
  return [make('div', { class: 'land-activity-with-figure' },
    figure, make('div', { class: 'land-activity-work' }, ...children))];
}

function placement(exercise, build) {
  const panel = make('section', { class: 'land-exercise', 'aria-label': exercise.title });
  const content = make('div');
  const figure = exercise.figure && renderFigure(exercise.figure);
  const announcer = make('p', { class: 'land-announcer', role: 'status', 'aria-atomic': 'true' });
  panel.append(announcer, content);
  const cards = new Map(exercise.cards.map(card => [card.id, card]));
  const targets = new Map(exercise.targets.map(target => [target.id, target]));
  const placed = new Map();
  let order = shuffle(exercise.cards);
  let selected = null;
  let filter = 0;
  let activeSlot = null;
  let checked = false;
  let feedback = '';
  let details = '';

  const correct = (card, target) => card.answer === target.answer;
  const at = id => exercise.cards.filter(card => placed.get(card.id) === id);
  const targetKey = id => keyed('target', id);

  function move(cardId, targetId) {
    const card = cards.get(cardId);
    const target = targets.get(targetId);
    if (!card || (targetId !== 'bank' && !target)) return;
    if (target && target.column !== undefined && target.column !== card.column) {
      feedback = 'Denne brikken hører til i en annen kolonne.';
      render();
      return;
    }
    if (target?.single) at(targetId).forEach(item => placed.delete(item.id));
    if (target) placed.set(cardId, targetId);
    else {
      placed.delete(cardId);
      if (card.column !== undefined) filter = card.column;
    }
    selected = null;
    activeSlot = null;
    checked = false;
    details = '';
    feedback = target ? 'Plassert: ' + card.label + '.' : 'Brikken er tilbake blant alternativene.';
    render(target ? targetKey(targetId) : keyed('card', cardId), true);
  }

  function activate(target) {
    const existing = target.single && at(target.id)[0];
    if (selected) { move(selected, target.id); return; }
    if (existing) { move(existing.id, 'bank'); return; }
    if (target.column !== undefined) {
      filter = target.column;
      activeSlot = target.id;
      feedback = 'Velg et alternativ for «' + plateColumns[filter] + '».';
      const first = order.find(card => card.column === filter && !placed.has(card.id));
      render(first ? keyed('card', first.id) : targetKey(target.id));
      return;
    }
    feedback = 'Velg en brikke først.';
    render(targetKey(target.id), true);
  }

  const filledContent = card => card.svg ? visual(card.svg, card.label) : card.label;

  function chip(card, status) {
    const chosen = selected === card.id;
    const item = button(filledContent(card), 'land-chip' + (status === undefined ? '' : ' land-' + (status ? 'correct' : 'incorrect')),
      { draggable: 'true', 'data-drag': card.id, 'data-key': keyed('card', card.id), 'aria-pressed': String(chosen) });
    if (status !== undefined) item.append(mark(status));
    item.addEventListener('click', () => {
      if (activeSlot && !placed.has(card.id)) { move(card.id, activeSlot); return; }
      selected = chosen ? null : card.id;
      feedback = selected ? 'Valgt: ' + card.label + '.' : '';
      render(keyed('card', card.id), true);
    });
    return item;
  }

  function targetButton(target, number) {
    const card = at(target.id)[0];
    const result = checked && card ? correct(card, target) : undefined;
    const numbered = number !== undefined;
    const label = numbered ? 'Plass ' + number : target.label;
    const contents = numbered ? String(number) : card ? filledContent(card) : 'Plasser her';
    const key = targetKey(target.id);
    const item = button(contents, numbered ? 'land-pin' : 'land-slot',
      { 'data-drop': target.id, 'data-key': key, 'aria-label': label + (card ? ': ' + card.label : ', tom') });
    if (activeSlot === target.id) item.classList.add('land-slot-active');
    if (card) {
      item.dataset.filled = 'true';
      item.draggable = true;
      item.dataset.drag = card.id;
    }
    if (result !== undefined) {
      item.classList.add(result ? 'land-correct' : 'land-incorrect');
      item.append(mark(result));
      item.setAttribute('aria-label', item.getAttribute('aria-label') + (result ? ', riktig' : ', feil plass'));
    }
    item.addEventListener('click', () => activate(target));
    return item;
  }

  function render(preferred, preserveBank = false) {
    const bankScroll = preserveBank ? panel.querySelector('.land-options')?.scrollTop || 0 : 0;
    const bank = make('div', { class: 'land-bank', 'data-drop': 'bank' });
    const heading = make('div', { class: 'land-bank-header' });
    if (!exercise.columnFilter) heading.append(make('strong', {}, 'Alternativer'));
    if (selected && placed.has(selected)) {
      const returnButton = button('Legg tilbake valgt brikke', 'land-action', { 'data-key': 'return' });
      returnButton.addEventListener('click', () => move(selected, 'bank'));
      heading.append(returnButton);
    }
    if (heading.hasChildNodes()) bank.append(heading);
    let categories;
    if (exercise.columnFilter) {
      categories = make('div', { class: 'land-filters land-categories', role: 'group', 'aria-label': 'Velg kategori' });
      exercise.columnFilter.forEach((label, index) => {
        const option = button(label, 'land-filter', { 'data-key': keyed('column', index), 'aria-pressed': String(filter === index) });
        option.addEventListener('click', () => {
          filter = index;
          selected = null;
          activeSlot = null;
          feedback = '';
          render(keyed('column', index));
        });
        categories.append(option);
      });
    }
    const available = order.filter(card => !placed.has(card.id) && (!exercise.columnFilter || card.column === filter));
    const options = make('div', { class: 'land-options' },
      ...(available.length ? available.map(card => chip(card)) : [make('span', { class: 'land-empty' },
        exercise.columnFilter ? 'Alle brikkene i denne kategorien er plassert.' : 'Alle alternativene er plassert.')]));
    bank.append(options);
    const state = controls(placed.size + ' av ' + cards.size + ' plassert', feedback, details);
    state.check.addEventListener('click', () => {
      checked = true;
      const count = [...placed].filter(([id, spot]) => correct(cards.get(id), targets.get(spot))).length;
      feedback = count === cards.size ? 'Alt riktig! ' + count + ' av ' + cards.size + '.' :
        count + ' av ' + cards.size + ' riktige. ' + (cards.size - placed.size) + ' gjenstår å plassere.';
      details = count === cards.size ? exercise.explanation || '' : '';
      render('check', true);
    });
    state.reveal.addEventListener('click', () => {
      placed.clear();
      for (const card of exercise.cards) {
        const target = exercise.targets.find(target => correct(card, target) && (!target.single || !at(target.id).length));
        placed.set(card.id, target.id);
      }
      selected = null;
      activeSlot = null;
      checked = true;
      feedback = 'Fasiten vises.';
      details = exercise.explanation || '';
      render('reveal');
    });
    state.reset.addEventListener('click', () => {
      placed.clear();
      order = shuffle(exercise.cards);
      selected = null;
      filter = 0;
      activeSlot = null;
      checked = false;
      details = '';
      feedback = '';
      render('reset');
    });
    const controlsInBank = exercise.columnFilter || exercise.controlsInBank;
    if (controlsInBank) bank.append(state.node);
    const board = build({ bank, categories, at, targetButton, chip, correct, checked, activate, render,
      cancelTarget: () => { activeSlot = null; } });
    update(content, [make('h3', {}, exercise.title), make('p', { class: 'land-prompt' }, exercise.prompt),
      ...activityContent(figure, board, ...(controlsInBank ? [] : [state.node]))], preferred);
    options.scrollTop = bankScroll;
    announcer.textContent = feedback;
  }

  attachDrag(panel, move);
  render();
  return panel;
}

function buildSort(exercise) {
  const targets = exercise.groups.map(group => ({ ...group, answer: group.id }));
  const cards = exercise.items.map(item => ({ ...item, answer: item.group }));
  const prompt = exercise.prompt + ' Dra en brikke, eller velg den og trykk på en boks.';
  return placement({ ...exercise, prompt, cards, targets }, ({ bank, at, chip, correct, checked, activate }) => {
    const grid = make('div', { class: 'land-sort-grid' });
    grid.style.setProperty('--land-groups', targets.length);
    for (const target of targets) {
      const label = make('h4', {}, target.label);
      const destination = button('Plasser her', 'land-sort-target',
        { 'data-key': keyed('target', target.id), 'aria-label': 'Plasser valgt brikke i «' + target.label + '»' });
      const zone = make('section', { class: 'land-sort-zone', 'data-drop': target.id }, label, destination);
      const group = make('div', { class: 'land-sort-pile' }, ...at(target.id).map(card =>
        chip(card, checked ? correct(card, target) : undefined)));
      zone.append(group);
      zone.addEventListener('click', event => {
        if (event.target.closest('.land-chip')) return;
        activate(target);
      });
      grid.append(zone);
    }
    return make('div', { class: 'land-sort-board' }, bank, grid);
  });
}

function earthExercise(title) {
  const targets = earthLabels.map(item => ({ ...item, answer: item.id, single: true }));
  const cards = earthLabels.map(({ id, label }) => ({ id, label, answer: id }));
  return placement({
    title,
    prompt: 'Dra begrepene til riktig plass. Du kan også velge et begrep og deretter trykke på et tall.',
    cards, targets, controlsInBank: true
  }, ({ bank, at, targetButton, correct, checked }) => {
    const diagram = make('div', { class: 'land-earth-graphic' },
      visual(earthFigure, 'Skjematisk snitt fra jordoverflaten til jordas sentrum.'));
    const values = make('ol', { class: 'land-earth-values', 'aria-label': 'Plasserte begreper i figuren' });
    targets.forEach((target, index) => {
      const pin = targetButton(target, index + 1);
      pin.style.left = target.x + '%';
      pin.style.top = target.y + '%';
      diagram.append(pin);
      const value = at(target.id)[0];
      const row = make('li', {}, value ? value.label : '—');
      if (checked && value) row.append(mark(correct(value, target)));
      values.append(row);
    });
    const figure = make('figure', { class: 'land-earth-figure', 'aria-label': 'Plasser begrepene ved nummeret i figuren' },
      diagram, values, make('figcaption', {}, 'Skjematisk snitt. De øverste lagene er forstørret.'));
    return make('div', { class: 'land-earth-board' }, bank, figure);
  });
}

function platesExercise(title) {
  const targets = [];
  const cards = [];
  const slotId = (row, column) => row.id + '-' + column;
  plateRows.forEach((row, rowIndex) => row.cells.forEach((cell, column) => {
    if (column === row.clue) return;
    const id = slotId(row, column);
    const text = typeof cell === 'string';
    const answer = text ? column + ':' + cell : column + ':' + (cell.match || id);
    const card = text ? { id, label: cell, column, answer } : { id, label: cell.alt, svg: cell.svg, column, answer };
    cards.push(card);
    targets.push({ id, column, answer, label: 'Rad ' + (rowIndex + 1) + ', ' + plateColumns[column], single: true });
  }));
  const byId = new Map(targets.map(target => [target.id, target]));
  let mobileRow = 0;

  return placement({
    title,
    prompt: 'Hver rad har én ledetråd. Velg en kategori og dra en brikke til riktig rute, eller trykk på brikken og deretter på ruten.',
    cards, targets, columnFilter: plateColumns
  }, ({ bank, categories, targetButton, render, cancelTarget }) => {
    const rowPicker = make('div', { class: 'land-row-picker', role: 'group', 'aria-label': 'Velg rad' }, make('strong', {}, 'Rad'));
    plateRows.forEach((row, index) => {
      const key = keyed('rad', index);
      const select = button(String(index + 1), 'land-filter', { 'data-key': key, 'aria-label': 'Vis rad ' + (index + 1), 'aria-pressed': String(mobileRow === index) });
      select.addEventListener('click', () => { mobileRow = index; cancelTarget(); render(key, true); });
      rowPicker.append(select);
    });
    const header = make('tr', {}, make('th', { scope: 'col', 'aria-label': 'Rad' }, 'Rad'),
      ...plateColumns.map(label => make('th', { scope: 'col' }, label)));
    const body = make('tbody', {}, ...plateRows.map((row, index) => make('tr', { class: mobileRow === index ? 'land-active-row' : '' },
      make('th', { scope: 'row' }, String(index + 1)),
      ...row.cells.map((cell, column) => {
        const given = column === row.clue;
        return make('td', { class: given ? 'land-given' : '' },
          make('span', { class: 'land-mobile-column', 'aria-hidden': 'true' }, plateColumns[column]),
          ...(given ? [
            make('div', { class: 'land-clue' },
              make('span', { class: 'land-clue-label' }, 'Gitt'), typeof cell === 'string' ? cell : visual(cell.svg, cell.alt))
          ] : [targetButton(byId.get(slotId(row, column)))])
        );
      }))));
    const choices = make('div', { class: 'land-table-choices' }, categories, bank);
    return make('div', { class: 'land-table-board' }, choices, rowPicker, make('table', { class: 'land-table', 'aria-label': 'Fyll inn tabellen om plategrenser og landformer' },
      make('thead', {}, header), body));
  });
}

function orderExercise(title) {
  const panel = make('section', { class: 'land-exercise', 'aria-label': title });
  const content = make('div');
  const figure = renderFigure(landscapeFigure);
  const announcer = make('p', { class: 'land-announcer', role: 'status', 'aria-atomic': 'true' });
  panel.append(announcer, content);
  const expected = landscapeTimeline.map(event => event.id);
  const shuffled = () => {
    const items = shuffle(landscapeTimeline);
    if (items.every((item, index) => item.id === expected[index])) [items[0], items[1]] = [items[1], items[0]];
    return items;
  };
  let items = shuffled();
  let selected = null;
  let checked = false;
  let feedback = '';

  function move(source, target, offset) {
    const from = items.findIndex(item => item.id === source);
    const to = items.findIndex(item => item.id === target);
    if (from < 0 || to < 0) return;
    items.splice(to, 0, items.splice(from, 1)[0]);
    checked = false;
    selected = null;
    feedback = 'Hendelsen ble flyttet til plass ' + (to + 1) + '.';
    render(keyed(offset && items[to + offset] ? 'arrow' + offset : 'step', source));
  }

  function render(focus) {
    const list = make('ol', { class: 'land-order-list' });
    items.forEach((item, index) => {
      const handle = button(item.label, 'land-event',
        { draggable: 'true', 'data-drag': item.id, 'data-key': keyed('step', item.id), 'aria-pressed': String(selected === item.id) });
      handle.addEventListener('click', () => {
        if (selected && selected !== item.id) { move(selected, item.id); return; }
        selected = selected === item.id ? null : item.id;
        feedback = selected ? 'Velg en annen hendelse for å flytte den valgte hendelsen dit.' : '';
        render(keyed('step', item.id));
      });
      const listItem = make('li', { class: 'land-order-item', 'data-drop': item.id }, handle);
      if (checked) {
        const ok = item.id === expected[index];
        listItem.classList.add(ok ? 'land-correct' : 'land-incorrect');
        listItem.append(mark(ok));
      }
      const arrows = make('div', { class: 'land-order-arrows' });
      for (const [offset, label, glyph] of [[-1, 'Flytt opp', '↑'], [1, 'Flytt ned', '↓']]) {
        const neighbor = items[index + offset];
        const arrow = button(glyph, 'land-action', { 'aria-label': label + ' fra plass ' + (index + 1), 'data-key': keyed('arrow' + offset, item.id) });
        arrow.disabled = !neighbor;
        arrow.addEventListener('click', () => move(item.id, neighbor.id, offset));
        arrows.append(arrow);
      }
      listItem.append(arrows);
      list.append(listItem);
    });
    const state = controls('', feedback, '');
    state.check.addEventListener('click', () => {
      checked = true;
      const count = items.filter((item, index) => item.id === expected[index]).length;
      feedback = count === items.length ? 'Hele rekkefølgen er riktig!' : count + ' av ' + items.length + ' hendelser på riktig plass.';
      render('check');
    });
    state.reveal.addEventListener('click', () => {
      items = [...landscapeTimeline];
      checked = true;
      selected = null;
      feedback = 'Fasiten vises.';
      render('reveal');
    });
    state.reset.addEventListener('click', () => {
      items = shuffled();
      selected = null;
      checked = false;
      feedback = '';
      render('reset');
    });
    update(content, [make('h3', {}, title),
      make('p', { class: 'land-prompt' }, 'Start med den eldste hendelsen. Dra kortene, bruk pilene eller velg to kort for å flytte. Noen av prosessene foregikk samtidig.'),
      ...activityContent(figure, list, state.node)], focus);
    announcer.textContent = feedback;
  }

  attachDrag(panel, move);
  render();
  return panel;
}

function mount(topic, interactiveTasks, setTestMode) {
  const root = document.getElementById('landform-' + topic);
  const launcher = document.querySelector('[data-land-practice="' + topic + '"]');
  if (!root || !launcher) return;

  const id = 'land-practice-' + topic;
  const tasks = practiceQuestions[topic].map(question => {
    const parts = question.parts ?? [question];
    const states = parts.map(part => ({ choiceOrder: part.choices && shuffle(part.choices.map((_, i) => i)) }));
    return {
      title: question.title,
      size: parts.length,
      create: () => renderPracticeQuestion(question, parts, states, id, selectPart),
    };
  });
  for (const [title, create] of interactiveTasks) {
    let layout;
    tasks.push({ title, size: 1, create: () => ({ layout: layout ??= create(title) }) });
  }

  const heading = make('h2', { tabindex: '-1' }, 'Oppgaver');
  const back = button('← Tilbake til test deg selv', 'land-action land-session-back');
  const previous = button('← Forrige', 'land-action', { 'aria-label': 'Forrige spørsmål' });
  const next = button('Neste spørsmål →', 'land-action land-primary', { 'aria-label': 'Neste spørsmål' });
  const count = make('span', { class: 'land-practice-count', role: 'status' });
  const picker = make('select', { class: 'land-task-picker', 'aria-label': 'Hopp til oppgave', title: 'Hopp til oppgave' },
    ...tasks.map((task, i) => make('option', { value: String(i) }, (i + 1) + '. ' + task.title)));
  const navigation = make('div', { class: 'land-session-navigation', role: 'group', 'aria-label': 'Bla i oppgavene' },
    picker, previous, count, next);
  const stage = make('div', { id: id + '-current' });
  root.append(make('header', { class: 'land-session-header' }, heading, back, navigation), stage);

  let index = 0;
  let partIndex = 0;
  let activeView;

  function show(part) {
    activeView?.map?.dispose();
    activeView = tasks[index].create();
    stage.replaceChildren(activeView.layout);
    count.textContent = (index + 1) + ' av ' + tasks.length;
    picker.value = String(index);
    selectPart(part);
  }

  function selectPart(part) {
    partIndex = part;
    activeView.selectPart?.(partIndex);
    previous.disabled = index === 0 && partIndex === 0;
    next.disabled = index === tasks.length - 1 && partIndex === tasks[index].size - 1;
  }

  function step(offset) {
    const part = partIndex + offset;
    if (part >= 0 && part < tasks[index].size) {
      selectPart(part);
    } else {
      index += offset;
      show(offset === 1 ? 0 : tasks[index].size - 1);
    }
    window.scrollTo(0, 0);
  }

  launcher.addEventListener('click', () => {
    if (!activeView) show(0);
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  });
  picker.addEventListener('change', () => {
    index = Number(picker.value);
    show(0);
    window.scrollTo(0, 0);
  });
  back.addEventListener('click', () => {
    setTestMode('intro');
    window.scrollTo(0, 0);
    launcher.focus({ preventScroll: true });
  });
  previous.addEventListener('click', () => {
    step(-1);
    if (previous.disabled) next.focus({ preventScroll: true });
  });
  next.addEventListener('click', () => {
    step(1);
    if (next.disabled) previous.focus({ preventScroll: true });
  });

  const themeObserver = new MutationObserver(() => activeView?.map?.sendTheme());
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

// Oppgavene hentes når resten av siden er lastet, eller med en gang noen åpner Test deg selv.
const ledig = new Promise(klar => {
  const test = () => /-(test|sporsmal)/.test(location.hash);
  if (document.readyState === 'complete' || test()) klar();
  addEventListener('load', klar, { once: true });
  addEventListener('hashchange', () => { if (test()) klar(); });
  for (const launcher of document.querySelectorAll('[data-land-practice]')) launcher.addEventListener('click', klar, { once: true });
});
// Oppgaver med egne figurer og data ligger i egne filer. Kommer de ikke, vises de andre oppgavene.
function flett(tema, nye) {
  const liste = practiceQuestions[tema];
  for (const { etter, oppgave } of nye) liste.splice(etter ? liste.findIndex(question => question.id === etter) + 1 || liste.length : 0, 0, oppgave);
}
function start(tema, hent, interaktive, vis) {
  const root = document.getElementById('landform-' + tema);
  if (!root) return;
  root.textContent = 'Laster …';
  ledig.then(hent).then(({ nye, oppgaver }) => { if (oppgaver) practiceQuestions[tema] = oppgaver; else flett(tema, nye); }).catch(feil => console.error(feil)).then(() => {
    if (!practiceQuestions[tema]) { root.textContent = 'Oppgavene kunne ikke hentes. Last siden på nytt.'; return; }
    root.textContent = '';
    mount(tema, interaktive, vis);
    if (document.getElementById(tema + '-test-interaktiv')?.classList.contains('active')) document.querySelector('[data-land-practice="' + tema + '"]').click();
  });
}
start('indre', () => import('../indreoppgaver/oppgaver.js?v=2'), [['Jordas oppbygning', earthExercise], ['De store landformene', platesExercise]], mode => window.showIndreTestMode(mode));
start('ytre', () => import('../ytreoppgaver/oppgaver.js?v=1'), [['Norges landskap gjennom tidene', orderExercise], ...landformSorts.map(exercise => [exercise.title, () => buildSort(exercise)])],
  mode => window.showYtreTestMode(mode));
start('klima', () => import('../klimaoppgaver/oppgaver.js?v=v5'), [], mode => window.showKlimaTestMode(mode));
