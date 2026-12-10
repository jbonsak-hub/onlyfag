(() => {
  const endpoint = 'https://onlyfag-periodic-scores.jack-bonsak.workers.dev/scores/';
  const placementSizes = new Map([['placement',118], ['placement-88',88]]);
  const pending = new Map();
  let dialog;
  let active;

  const byId = id => document.getElementById(id);
  const formatTime = elapsed => {
    const seconds = Math.floor(elapsed / 1000);
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  };

  function describe(board, row) {
    if (placementSizes.has(board)) {
      return row.score.toFixed(1).replace('.', ',') + ' poeng · ' +
        formatTime(row.elapsed) + ' · ' + row.answered + '/' + placementSizes.get(board) + ' besvart';
    }
    if (board === 'fill') return row.score + '/118 funnet · ' + formatTime(row.elapsed);
    return row.score + '/118 riktige';
  }

  function render(list, rows, board) {
    list.replaceChildren(...rows.map(row => {
      const item = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = row.nickname;
      item.append(name, document.createTextNode(' ' + describe(board, row)));
      return item;
    }));
  }

  async function fetchScores(board, result) {
    const options = result ? {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(result)
    } : {};
    const response = await fetch(endpoint + board, {...options, signal:AbortSignal.timeout(8000)});
    if (!response.ok) throw Error(response.status === 400 ? 'nickname' : 'unavailable');
    return response.json();
  }

  function createDialog() {
    const element = document.createElement('dialog');
    element.className = 'periodic-scores-dialog';
    element.setAttribute('aria-labelledby', 'periodic-scores-title');
    element.innerHTML = `
      <h2 id="periodic-scores-title">Topp 5</h2>
      <p id="periodic-scores-status" role="status"></p>
      <ol id="periodic-scores-list"></ol>
      <form id="periodic-scores-publish" hidden>
        <p id="periodic-scores-result"></p>
        <label for="periodic-scores-nickname">Kallenavn</label>
        <div class="periodic-scores-form-row">
          <input id="periodic-scores-nickname" maxlength="24" required autocomplete="off">
          <button type="submit">Publiser resultat</button>
        </div>
        <p id="periodic-scores-publish-status" role="status"></p>
      </form>
      <details id="periodic-scores-personal" hidden>
        <summary>Mine resultater</summary>
        <ol id="periodic-scores-personal-list"></ol>
      </details>
      <form method="dialog"><button autofocus>Lukk</button></form>`;
    document.body.append(element);
    byId('periodic-scores-publish').addEventListener('submit', publish);
    return element;
  }

  async function publish(event) {
    event.preventDefault();
    const context = active;
    const {board} = context;
    const result = pending.get(board);
    if (!result) return;
    const form = event.currentTarget;
    const nickname = byId('periodic-scores-nickname').value.trim();
    if (!nickname) return;
    const button = form.querySelector('button');
    const message = byId('periodic-scores-publish-status');
    button.disabled = true;
    message.textContent = 'Lagrer …';
    try {
      const data = await fetchScores(board, {...result, nickname});
      if (pending.get(board) === result) {
        pending.delete(board);
        for (const trigger of document.querySelectorAll('[data-periodic-publish="' + board + '"]')) {
          if (trigger.hasAttribute('data-public-symbol-scores')) trigger.textContent = 'Topp 5';
          else trigger.hidden = true;
        }
      }
      if (active !== context) return;
      render(byId('periodic-scores-list'), data.rows, board);
      context.published = true;
      byId('periodic-scores-status').textContent = data.placed ? 'Resultatet er publisert.' : 'Resultatet nådde ikke topp 5.';
      form.hidden = true;
    } catch (error) {
      if (active === context) message.textContent = error.message === 'nickname'
        ? 'Velg et kallenavn med bokstaver eller tall.' : 'Kunne ikke lagre. Prøv igjen.';
    } finally {
      if (active === context) button.disabled = false;
    }
  }

  async function open(board, personal = []) {
    dialog ??= createDialog();
    const context = active = {board, published:false};
    const result = pending.get(board);
    const status = byId('periodic-scores-status');
    const list = byId('periodic-scores-list');
    const form = byId('periodic-scores-publish');
    const details = byId('periodic-scores-personal');
    const placementSize = placementSizes.get(board);
    byId('periodic-scores-title').textContent = placementSize ? 'Topp 5 · ' + placementSize + ' grunnstoffer' : 'Topp 5';
    status.textContent = 'Laster resultater …';
    list.replaceChildren();
    form.hidden = !result;
    form.reset();
    form.querySelector('button').disabled = false;
    byId('periodic-scores-publish-status').textContent = '';
    byId('periodic-scores-result').textContent = result ? describe(board, result) : '';
    details.hidden = personal.length === 0;
    details.open = false;
    render(byId('periodic-scores-personal-list'), personal, board);
    if (!dialog.open) dialog.showModal();
    try {
      const {rows} = await fetchScores(board);
      if (active !== context || context.published) return;
      render(list, rows, board);
      status.textContent = rows.length ? '' : 'Ingen publiserte resultater ennå.';
    } catch {
      if (active === context && !context.published) status.textContent = 'Kunne ikke hente den offentlige topplista.';
    }
  }

  window.periodicScores = {
    open,
    record(board, score, answered, elapsed = 0) {
      if (answered > 0) pending.set(board, {id:crypto.randomUUID(), score, answered, elapsed});
    },
    hasResult: board => pending.has(board)
  };
})();
