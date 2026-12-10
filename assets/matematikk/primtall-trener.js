import {nextPrime} from './primtall.js';

const section = document.getElementById('primtall');
const byId = id => document.getElementById(`prime-${id}`);
const form = byId('form'), input = byId('input'), check = byId('check');
const restart = byId('reset'), feedback = byId('feedback');
const display = byId('digits'), trail = byId('trail'), future = byId('future');
const cursor = byId('cursor'), errorLine = byId('errorline');
const storageKey = 'onlyfag-prime-best';
const separator = ',\u00a0';
let entered = [], expected = 2, ended = false, best = 0;

try {
  const stored = Number(localStorage.getItem(storageKey));
  if (Number.isSafeInteger(stored) && stored > 0) best = stored;
} catch {}
byId('best').textContent = best;

function showFeedback(message) {
  feedback.hidden = !message;
  feedback.textContent = message;
  if (message) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function render() {
  byId('count').textContent = entered.length;
  trail.textContent = entered.length ? entered.join(separator) + separator : '';
  requestAnimationFrame(() => { display.scrollLeft = display.scrollWidth; });
}

function fail(value) {
  ended = true;
  input.disabled = true;
  check.disabled = true;
  cursor.hidden = true;
  future.hidden = false;
  const second = nextPrime(expected);
  future.textContent = [expected, second, nextPrime(second)].join(separator);
  errorLine.hidden = false;
  const gap = parseFloat(getComputedStyle(future).marginLeft) || 0;
  byId('error-pad').style.width = (trail.getBoundingClientRect().width + gap) + 'px';
  byId('wrong').textContent = value;
  byId('actions').hidden = false;
  showFeedback(`Riktig primtall var ${expected}.`);
  if (entered.length > best) {
    best = entered.length;
    byId('best').textContent = best;
    try {
      localStorage.setItem(storageKey, String(Math.max(best, Number(localStorage.getItem(storageKey)) || 0)));
    } catch {}
  }
  render();
  restart.focus({preventScroll:true});
}

function reset() {
  entered = [];
  expected = 2;
  ended = false;
  input.disabled = false;
  check.disabled = false;
  input.value = '';
  future.hidden = true;
  future.textContent = '';
  errorLine.hidden = true;
  byId('wrong').textContent = '';
  byId('error-pad').style.width = '0';
  byId('actions').hidden = true;
  cursor.hidden = false;
  showFeedback('');
  render();
  input.focus({preventScroll:true});
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const value = input.value.trim();
  if (ended || !value) return;
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
    showFeedback('Skriv ett helt tall om gangen.');
    input.focus();
    return;
  }
  input.value = '';
  if (Number(value) !== expected) {
    fail(value);
    return;
  }
  entered.push(expected);
  expected = nextPrime(expected);
  showFeedback('');
  render();
  input.focus({preventScroll:true});
});

input.addEventListener('keydown', event => {
  if (event.isComposing || ![' ', ','].includes(event.key)) return;
  event.preventDefault();
  form.requestSubmit();
});

document.addEventListener('keydown', event => {
  if (!section.classList.contains('active') || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  if (document.querySelector('dialog[open]')) return;
  if (ended && event.key === 'Enter' && !event.target.closest('button,a,input')) {
    event.preventDefault();
    reset();
  } else if (!ended && /^\d$/.test(event.key) && event.target !== input && !event.target.closest('button,a,input')) {
    event.preventDefault();
    input.value += event.key;
    input.focus({preventScroll:true});
  }
});

restart.addEventListener('click', reset);

byId('explore').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.currentTarget;
  if (window.open(link.href, link.target, 'width=1060,height=760,resizable=yes,scrollbars=yes')) event.preventDefault();
});
