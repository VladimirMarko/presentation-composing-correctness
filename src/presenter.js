import 'reveal.js/reveal.css';
import 'katex/dist/katex.min.css';
import './style.css';
import './presenter.css';
import { decks, findDeck } from './decks.js';
import { currentRoute, canonicalize } from './routes.js';
import { presenterSession } from './session.js';

const $ = selector => document.querySelector(selector);
let deck;
let signature = '';
let elapsed = 0;
let startedAt = null;
const events = ['slidechanged', 'fragmentshown', 'fragmenthidden'];
const session = presenterSession();
let selected = currentRoute().deck;
let connectedId;
let pendingId;
let blocked = false;
for (const presentation of decks) $('#presentation').add(new Option(presentation.title, presentation.id));
function select(presentation) {
  selected = presentation;
  $('#presentation').value = presentation?.id ?? '';
  $('#open-presentation').disabled = !presentation;
  document.title = presentation ? `${presentation.title} · Presenter` : 'Choose a presentation · Presenter';
  canonicalize(presentation, true);
}
select(selected);
function openPresentation() {
  if (!selected) return;
  pendingId = selected.id;
  blocked = !session.open(selected.id);
  if (blocked) pendingId = null;
  connect();
}
$('#open-presentation').onclick = openPresentation;
$('#presentation').onchange = () => {
  select(findDeck($('#presentation').value));
  if (selected && session.hasProjection()) openPresentation();
};

function copySlide(slide, target, fragment) {
  const container = $(`${target} .slides`);
  const focusedAction = container.contains(document.activeElement) ? document.activeElement.dataset.bubbleAction : null;
  container.replaceChildren();
  if (!slide) return;
  const copy = slide.cloneNode(true);
  copy.classList.remove('past', 'future');
  copy.classList.add('present');
  copy.removeAttribute('hidden');
  copy.querySelectorAll('aside.notes').forEach(node => node.remove());
  // Current and upcoming may be the same slide at different fragment steps.
  // Prefix SVG IDs so an arrow never resolves to the other preview's marker.
  for (const node of [copy, ...copy.querySelectorAll('[id]')]) {
    if (!node.id) continue;
    const old = node.id;
    node.id = `${target.slice(1)}-${old}`;
    copy.querySelectorAll('[marker-end]').forEach(line => {
      if (line.getAttribute('marker-end') === `url(#${old})`) line.setAttribute('marker-end', `url(#${node.id})`);
    });
  }
  copy.querySelectorAll('.fragment').forEach(node => {
    const index = Number(node.dataset.fragmentIndex);
    node.classList.toggle('visible', index <= fragment);
    node.classList.toggle('current-fragment', index === fragment);
  });
  if (target === '#upcoming-slide') copy.querySelectorAll('[data-bubble-action]').forEach(button => { button.disabled = true; });
  container.append(copy);
  if (focusedAction) container.querySelector(`[data-bubble-action="${focusedAction}"]`)?.focus({ preventScroll: true });
}

function render() {
  if (!deck) return;
  const { h, v, f = -1 } = deck.getIndices();
  const revision = deck.getCurrentSlide()?.querySelector('.bubble-sort')?.dataset.animationRevision ?? '';
  const state = `${h}/${v}/${f}/${revision}`;
  if (signature === state) return;
  signature = state;
  const current = deck.getCurrentSlide();
  const slides = deck.getSlides();
  const index = slides.indexOf(current);
  const hasNextFragment = [...current.querySelectorAll('.fragment')].some(node => Number(node.dataset.fragmentIndex) > f);
  copySlide(current, '#current-slide', f);
  copySlide(hasNextFragment ? current : slides[index + 1], '#upcoming-slide', hasNextFragment ? f + 1 : -1);
  $('#upcoming-slide').setAttribute('aria-label', hasNextFragment || index + 1 < slides.length ? 'Upcoming slide preview' : 'End of presentation');
  $('.notes-content').innerHTML = current.querySelector('aside.notes')?.innerHTML ?? '';
  $('#position').textContent = `${index + 1} / ${slides.length}`;
  $('#previous').disabled = index === 0 && f < 0;
  $('#next').disabled = index === slides.length - 1 && !hasNextFragment;
}

function connect() {
  const live = session.current();
  const current = live && (!pendingId || live.deckId === pendingId) ? live.reveal : null;
  if (current !== deck) {
    if (deck) events.forEach(event => deck.off(event, render));
    deck = current;
    signature = '';
    if (deck) events.forEach(event => deck.on(event, render));
  }
  if (current) {
    pendingId = null;
    blocked = false;
    if (connectedId && connectedId !== live.deckId) $('#reset-timer').click();
    connectedId = live.deckId;
    if (selected?.id !== live.deckId) select(findDeck(live.deckId));
  } else {
    $('#current-slide .slides').replaceChildren();
    $('#upcoming-slide .slides').replaceChildren();
    $('.notes-content').replaceChildren();
    $('#position').textContent = '';
    $('#previous').disabled = $('#next').disabled = true;
  }
  $('#open-presentation').textContent = current ? 'Show presentation' : 'Open presentation';
  $('#status').hidden = Boolean(deck);
  if (!deck) $('#status').textContent = blocked
    ? 'Allow popups, then click Open presentation again.'
    : pendingId ? 'Connecting to the presentation…' : 'Choose a presentation and click Open presentation. An existing presentation reconnects when ready.';
  render();
}

// Preview controls act on the live slide; cloned buttons have no local handlers.
$('#current-slide').addEventListener('click', event => {
  const action = event.target.closest('[data-bubble-action]')?.dataset.bubbleAction;
  if (!action) return;
  deck?.getCurrentSlide().querySelector(`[data-bubble-action="${action}"]`)?.click();
  render();
});

function navigate(direction) {
  connect();
  if (direction === 'next') deck?.next(); else deck?.prev();
}
$('#next').onclick = () => navigate('next');
$('#previous').onclick = () => navigate('previous');
$('#close').onclick = () => window.close();
$('#toggle-previews').onclick = () => {
  const hidden = !$('#previews').hidden;
  $('#previews').hidden = hidden;
  $('#toggle-previews').textContent = hidden ? 'Show previews' : 'Hide previews';
  $('#toggle-previews').setAttribute('aria-expanded', String(!hidden));
};
window.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
  if (event.key === 'Escape' || event.key.toLowerCase() === 's') window.close();
  else if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(event.key) || (event.key === ' ' && event.target.tagName !== 'BUTTON')) navigate('next');
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) navigate('previous');
  else return;
  event.preventDefault();
});

function renderTimer() {
  const seconds = Math.floor((elapsed + (startedAt === null ? 0 : performance.now() - startedAt)) / 1000);
  $('#timer').textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
$('#toggle-timer').onclick = () => {
  if (startedAt === null) { startedAt = performance.now(); $('#toggle-timer').textContent = 'Pause timer'; }
  else { elapsed += performance.now() - startedAt; startedAt = null; $('#toggle-timer').textContent = 'Start timer'; }
  renderTimer();
};
$('#reset-timer').onclick = () => {
  elapsed = 0; startedAt = null;
  $('#toggle-timer').textContent = 'Start timer';
  renderTimer();
};
const resize = new ResizeObserver(entries => entries.forEach(({ target }) => {
  target.style.setProperty('--scale', (target.clientWidth / 1280).toString());
}));
document.querySelectorAll('.preview').forEach(node => resize.observe(node));
// Reconnect after Vite reloads the opener, and reconcile navigation regardless
// of which window has focus. Previews never run a second Reveal instance.
const poll = setInterval(() => { connect(); renderTimer(); }, 200);
window.addEventListener('pagehide', () => {
  clearInterval(poll); resize.disconnect();
  if (deck) events.forEach(event => deck.off(event, render));
});
connect();
