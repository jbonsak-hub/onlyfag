import '/assets/geography/quiz-assets/map-symbols-c60796fa54d7.js';

function flagImage(code, alt) {
  const img = document.createElement('img');
  img.className = 'mc-flag';
  img.alt = alt;
  img.decoding = 'async';
  const src = window.MapSymbols.lookup('',{code})?.src;
  const backup = 'https://flagcdn.com/' + encodeURIComponent(code) + '.svg';
  img.addEventListener('error', () => {
    if (img.src !== backup) {
      img.referrerPolicy = 'no-referrer';
      img.src = backup;
    } else {
      img.alt = 'Kunne ikke laste flagget';
      img.classList.add('mc-broken');
    }
  });
  img.src = src || backup;
  return img;
}

export async function render({root,question:q,submit,signal,escape:esc,save,draft}) {
  // During the Worker rollout, adapt older responses before building any DOM.
  if (q.kind === 'descriptions') {
    await Promise.all([
      import('/assets/geography/quiz-assets/quiz-data-d35ecaa0ff3b.js'),
      import('/assets/geography/quiz-assets/place-pools.js?v=names1')
    ]);
    if (signal.aborted) return;
    q = window.OnlyFagPlaces.asNames(q,window.GEO_QUIZ_DATA.places);
  }
  const section = document.createElement('section');
  section.className = 'mc-classic mc-' + (q.kind === 'flag' ? q.kind + '-round' : q.kind);
  if (q.kind === 'places' && q.options.some(name => /[^\s-]{14,}/.test(name))) {
    section.classList.add('mc-long-names');
  }
  const flags = q.kind === 'flag-options';
  const title = q.title ? '<h2>' + esc(q.title) + '</h2>' : '';
  const topic = q.topic ? '<span class="mc-topic">' + esc(q.topic) + '</span>' : '';
  const heading = '<header class="mc-heading">' + topic + '<p>' + esc(q.prompt) + '</p>' + title + '</header>';
  section.innerHTML = heading + '<div class="mc-choices"></div>';
  if (q.flag) section.querySelector('header').append(flagImage(q.flag,'Nasjonalflagg'));
  const grid = section.querySelector('.mc-choices');
  const buttons = q.options.map((label,index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mc-choice';
    btn.setAttribute('aria-keyshortcuts',String(index + 1));
    btn.innerHTML = '<span class="mc-key" aria-hidden="true">' + (index + 1) + '</span>';
    if (flags) btn.append(flagImage(label,'Flagg ' + (index + 1)));
    else {
      const text = document.createElement('span');
      text.textContent = label;
      btn.append(text);
    }
    btn.addEventListener('click',() => choose(index),{signal});
    grid.append(btn);
    return btn;
  });
  root.replaceChildren(section);
  let waiting = false, done = false;
  let selected = Number.isInteger(draft?.selected) ? draft.selected : -1;
  async function choose(index) {
    if (waiting || done || signal.aborted || root.closest('[inert]')) return;
    waiting = true;
    selected = index;
    buttons.forEach((button,i) => {
      button.classList.toggle('mc-selected',i === selected);
      button.disabled = true;
    });
    try {
      save?.({selected});
      await submit(index);
    } finally {
      if (!done && !signal.aborted) {
        waiting = false;
        buttons.forEach(button => {
          button.disabled = false;
          button.classList.remove('mc-selected');
        });
      }
    }
  }
  document.addEventListener('keydown',event => {
    if (event.defaultPrevented || event.repeat || event.isComposing || event.metaKey ||
      event.ctrlKey || event.altKey || event.shiftKey || !section.isConnected ||
      event.target.closest?.('input, textarea, select, [contenteditable], dialog') ||
      document.querySelector('dialog[open]')) return;
    if (/^[1-6]$/.test(event.key) && buttons[Number(event.key)-1]) {
      event.preventDefault();
      buttons[Number(event.key)-1].click();
    }
  },{signal});
  return result => {
    done = true;
    const correct = result.correctIndex;
    buttons.forEach((button,index) => {
      button.disabled = true;
      const key = button.querySelector('.mc-key');
      button.classList.remove('mc-selected');
      if (index === correct) {
        button.classList.add('mc-right');
        key.textContent = '✓';
      } else if (!result.skipped && index === selected) {
        button.classList.add('mc-wrong');
        key.textContent = '×';
      } else {
        button.classList.add('mc-muted');
      }
    });
  };
}
