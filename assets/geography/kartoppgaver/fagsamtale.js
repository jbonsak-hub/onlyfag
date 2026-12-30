// «Fagsamtale»: ett sted om gangen – beskriv det du ser, forklar hvordan det ble til, og gå videre.
import { renderPracticeQuestion } from '../landform-exercises/practice.js?v=20261230-2';
import { el } from './kart.js?v=k7';
import { steder } from './steder.js?v=k7';

const PAUSE = 10;

function monter(tema, visModus) {
  const rot = document.getElementById('fagsamtale-' + tema), kort = document.querySelector(`[data-fagsamtale="${tema}"]`);
  if (!rot || !kort) return;
  const liste = steder[tema], nokkel = 'geo-fagsamtale-' + tema;
  const knapp = (tekst, klasse = 'land-action') => el('button', { type: 'button', class: klasse }, tekst);

  const tittel = el('h2', { tabindex: '-1' }, 'Fagsamtale'), tilbake = knapp('← Tilbake til test deg selv', 'land-action land-session-back');
  const velger = el('select', { class: 'land-task-picker', 'aria-label': 'Velg sted', title: 'Velg sted' }, ...liste.map((s, i) => el('option', { value: i }, s.title)));
  const nytt = knapp('Nytt sted'), neste = knapp('', 'land-action land-primary');
  const scene = el('div');
  rot.append(el('header', { class: 'land-session-header' }, tittel, tilbake, el('div', { class: 'land-session-navigation', role: 'group', 'aria-label': 'Bytt sted og spørsmål' }, velger, nytt, neste)), scene);

  let nylig = [], visning, del = 0, antall = 0;
  try { nylig = JSON.parse(localStorage.getItem(nokkel) ?? '[]').filter(id => liste.some(s => s.id === id)); } catch { /* uten lagring */ }

  function velgDel(i) {
    del = i; visning.selectPart(i);
    const sist = i === antall - 1;
    neste.textContent = sist ? 'Nytt sted →' : 'Neste spørsmål →'; nytt.hidden = sist;
  }
  function vis(i) {
    const sted = liste[i];
    nylig = [...nylig.filter(id => id !== sted.id), sted.id].slice(-Math.min(PAUSE, liste.length - 2));
    try { localStorage.setItem(nokkel, JSON.stringify(nylig)); } catch { /* uten lagring */ }
    visning?.map?.dispose();
    antall = sted.parts.length;
    visning = renderPracticeQuestion(sted, sted.parts, sted.parts.map(() => ({})), 'fagsamtale-svar-' + tema, velgDel);
    scene.replaceChildren(visning.layout); velger.value = i;
    velgDel(0); window.scrollTo(0, 0);
  }
  function trekk() {
    const mulige = liste.map((_, i) => i).filter(i => !nylig.includes(liste[i].id));
    vis(mulige[Math.floor(Math.random() * mulige.length)]);
  }

  kort.addEventListener('click', () => { if (!visning) trekk(); window.scrollTo(0, 0); tittel.focus({ preventScroll: true }); });
  velger.addEventListener('change', () => vis(Number(velger.value)));
  nytt.addEventListener('click', trekk);
  neste.addEventListener('click', () => { if (del === antall - 1) trekk(); else { velgDel(del + 1); window.scrollTo(0, 0); } });
  tilbake.addEventListener('click', () => { visModus('intro'); window.scrollTo(0, 0); kort.focus({ preventScroll: true }); });
}

monter('indre', modus => window.showIndreTestMode(modus));
monter('ytre', modus => window.showYtreTestMode(modus));
import('../klimaoppgaver/steder.js?v=v1').then(({ steder: klima }) => {
  steder.klima = klima; monter('klima', modus => window.showKlimaTestMode(modus));
  if (document.getElementById('klima-test-fagsamtale')?.classList.contains('active')) document.querySelector('[data-fagsamtale="klima"]').click();
});
