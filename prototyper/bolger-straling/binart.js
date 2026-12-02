'use strict';

const decimal = document.getElementById('decimal');
const bits = document.getElementById('bits');
const sum = document.getElementById('sum');
const numberError = document.getElementById('number-error');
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

const examples = document.querySelector('#examples tbody');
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

const message = document.getElementById('message');
const encoded = document.getElementById('encoded');
const byteCount = document.getElementById('byte-count');
const more = document.getElementById('more');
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
