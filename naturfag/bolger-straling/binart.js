export const binaryExerciseHtml = `<div class="binary-exercise">
  <p class="binary-lead">En bit kan ha verdien 0 eller 1. Åtte biter utgjør én byte. Det gir 256 mulige bitmønstre.</p>
  <section class="lesson" aria-labelledby="integer-title">
    <h2 id="integer-title">Bygg et heltall</h2>
    <p>Endre tallet eller trykk på bitene. Verdien av hver plass er dobbelt så stor som plassen til høyre. Bare plassene med en 1-er teller med i summen.</p>
    <div class="integer-model">
      <div class="decimal-control">
        <label for="decimal">Titallssystemet</label>
        <input id="decimal" type="number" min="0" max="255" step="1" value="72" inputmode="numeric" aria-describedby="number-range">
        <small id="number-range">Heltall fra 0 til 255</small>
      </div>
      <div class="binary-control">
        <p class="control-label" id="bits-label">Totallssystemet</p>
        <div id="bits" role="group" aria-labelledby="bits-label"></div>
        <output id="sum" aria-label="Summen av posisjonsverdiene">64 + 8 = 72</output>
      </div>
    </div>
    <p id="number-error" role="status" hidden>Skriv et heltall fra 0 til 255.</p>
  </section>
  <section class="lesson" aria-labelledby="text-title">
    <h2 id="text-title">Fra bokstaver til biter</h2>
    <p>Unicode gir bokstaver og andre tegn nummer som kalles kodepunkter. UTF-8 skriver hvert kodepunkt med én til fire byter. Hver bokstav i <strong>HEI</strong> bruker én byte. Bytter du til <strong>hei</strong>, skifter biten med posisjonsverdi 32.</p>
    <table id="examples">
      <caption class="sr-only">HEI og hei kodet i UTF-8. Den tredje biten fra venstre har posisjonsverdi 32.</caption>
      <thead class="sr-only"><tr><th scope="col">Tekst</th><th scope="col">Første bokstav</th><th scope="col">Andre bokstav</th><th scope="col">Tredje bokstav</th></tr></thead>
      <tbody></tbody>
    </table>
    <div class="message-controls">
      <label for="message">Skriv din egen tekst</label>
      <textarea id="message" rows="2" spellcheck="false">Blå</textarea>
      <div class="result-heading"><h3>UTF-8</h3><output id="byte-count" for="message"></output></div>
      <div id="encoded"></div>
      <button type="button" id="more" class="secondary" hidden>Vis flere tegn</button>
    </div>
  </section>
</div>`;

export function mountBinaryExercise(root) {
  const document = root.ownerDocument;
  const find = id => root.querySelector('#'+id);
  const decimal = find('decimal');
  const bits = find('bits');
  const sum = find('sum');
  const numberError = find('number-error');
  const weights = [128, 64, 32, 16, 8, 4, 2, 1];
  let current = decimal.valueAsNumber;

  for (const weight of weights) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'bit';
    button.dataset.weight = weight;
    button.setAttribute('aria-label', 'Bit med posisjonsverdi ' + weight);
    const label = document.createElement('span');
    label.className = 'weight';
    label.textContent = weight;
    const digit = document.createElement('span');
    digit.className = 'digit';
    button.append(label, digit);
    bits.append(button);
  }

  function renderInteger() {
    for (const button of bits.children) {
      const on = (current & Number(button.dataset.weight)) !== 0;
      button.setAttribute('aria-pressed', String(on));
      button.querySelector('.digit').textContent = on ? '1' : '0';
    }
    const terms = weights.filter(weight => current & weight);
    sum.textContent = (terms.join(' + ') || '0') + ' = ' + current;
    decimal.removeAttribute('aria-invalid');
    numberError.hidden = true;
  }

  decimal.addEventListener('input', () => {
    if (!Number.isInteger(decimal.valueAsNumber) || !decimal.validity.valid) {
      decimal.setAttribute('aria-invalid', 'true');
      numberError.hidden = false;
      return;
    }
    current = decimal.valueAsNumber;
    renderInteger();
  });
  bits.addEventListener('click', event => {
    const button = event.target.closest('button[data-weight]');
    if (!button) return;
    current ^= Number(button.dataset.weight);
    decimal.value = String(current);
    renderInteger();
  });
  renderInteger();

  const encoder = new TextEncoder();
  function binaryByte(value) {
    return value.toString(2).padStart(8, '0');
  }

  const examples = root.querySelector('#examples tbody');
  for (const word of ['HEI', 'hei']) {
    const row = document.createElement('tr');
    const header = document.createElement('th');
    header.scope = 'row';
    header.textContent = word;
    row.append(header);
    for (const character of word) {
      const cell = document.createElement('td');
      const letter = document.createElement('span');
      letter.className = 'letter';
      letter.textContent = character;
      const code = document.createElement('code');
      code.className = 'bits-code';
      const digits = binaryByte(encoder.encode(character)[0]);
      const changedBit = document.createElement('mark');
      changedBit.textContent = digits[2];
      code.append(digits.slice(0, 2), changedBit, digits.slice(3));
      cell.append(letter, code);
      row.append(cell);
    }
    examples.append(row);
  }

  const message = find('message');
  const encoded = find('encoded');
  const byteCount = find('byte-count');
  const more = find('more');
  const numberFormat = new Intl.NumberFormat('nb-NO');
  const whitespaceNames = {' ': 'Mellomrom', '\n': 'Linjeskift', '\t': 'Tabulator'};
  const chunkSize = 64;
  let characters;

  function visibleCharacter(character) {
    if (Object.hasOwn(whitespaceNames, character)) return whitespaceNames[character];
    if (/^\p{M}$/u.test(character)) return '◌' + character;
    if (/^[\p{C}\p{Z}]$/u.test(character)) {
      return 'U+' + character.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
    }
    return character;
  }

  function appendCharacters() {
    const group = document.createDocumentFragment();
    // Look ahead one code point so the final chunk leaves no empty “show more” action.
    for (let i = 0; i < chunkSize && !nextCharacter.done; i++) {
      const character = nextCharacter.value;
      const item = document.createElement('div');
      item.className = 'encoded-character';
      const label = document.createElement('bdi');
      label.className = 'character-label';
      label.textContent = visibleCharacter(character);
      const bytes = document.createElement('code');
      bytes.className = 'encoded-bytes';
      for (const byte of encoder.encode(character)) {
        const word = document.createElement('span');
        word.textContent = binaryByte(byte);
        bytes.append(word);
      }
      item.append(label, bytes);
      group.append(item);
      nextCharacter = characters.next();
    }
    encoded.append(group);
    more.hidden = nextCharacter.done;
  }

  let nextCharacter;
  function encodeMessage() {
    const text = message.value;
    const count = encoder.encode(text).length;
    byteCount.textContent = numberFormat.format(count) + (count === 1 ? ' byte' : ' byter') +
      ' · ' + numberFormat.format(count * 8) + ' biter';
    encoded.replaceChildren();
    characters = text[Symbol.iterator]();
    nextCharacter = characters.next();
    appendCharacters();
  }
  message.addEventListener('input', encodeMessage);
  more.addEventListener('click', appendCharacters);
  encodeMessage();
}

function mountStandaloneTheme() {
  const themeButton = document.getElementById('theme-button');
  const themeKey = 'onlyfag-bolger-straling-v1';
  function showTheme(dark) {
    document.documentElement.classList.toggle('dark', dark);
    document.body.classList.toggle('dark', dark);
    const label = dark ? 'Bytt til lys visning' : 'Bytt til mørk visning';
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
  }
  function readTheme() {
    try { return JSON.parse(localStorage.getItem(themeKey))?.theme === 'dark'; }
    catch { return false; }
  }
  themeButton.addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark');
    showTheme(dark);
    try {
      const settings = JSON.parse(localStorage.getItem(themeKey)) || {};
      localStorage.setItem(themeKey, JSON.stringify({...settings, theme: dark ? 'dark' : 'light'}));
    } catch {}
  });
  window.addEventListener('storage', event => {
    if (!event.key || event.key === themeKey) showTheme(readTheme());
  });
  showTheme(document.body.classList.contains('dark'));
}

if (typeof document !== 'undefined') {
  const standalone = document.querySelector('#ema-binary-standalone');
  if (standalone) {
    standalone.innerHTML = binaryExerciseHtml;
    mountBinaryExercise(standalone);
    mountStandaloneTheme();
  }
}
