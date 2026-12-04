import Reveal from 'reveal.js';
import 'reveal.js/reveal.css';
import './style.css';
import { parseOutline } from './outline.js';
import { decks } from './decks.js';
import { loadDeck } from './deck-content.js';
import { currentRoute, canonicalize, deckUrl } from './routes.js';
import { projectionSession } from './session.js';

const { deck: presentation, query } = currentRoute();
canonicalize(presentation);
if (!presentation) {
  document.title = 'Choose a presentation · Correctness that composes';
  document.querySelector('.reveal').outerHTML = `
    <main class="presentation-picker">
      <h1>Correctness that composes</h1>
      <p>Choose a presentation.</p>
      <nav aria-label="Presentations">
        <ul>${decks.map(deck => `<li><a href="${deckUrl(deck.id)}">${deck.title}</a><p>${deck.description}</p></li>`).join('')}</ul>
      </nav>
      <p><a href="${deckUrl(null, true)}">Open presenter</a></p>
    </main>`;
} else {
  const content = await loadDeck(presentation);
  const frames = parseOutline(content.outline, presentation.frames);
  document.title = 'Correctness that composes · ' + presentation.title;
  document.querySelector('.slides').innerHTML = content.render(frames);
  const deck = new Reveal({
    width: 1280,
    height: 720,
    margin: 0.035,
    hash: true,
    center: false,
    controls: false,
    progress: false,
    slideNumber: 'c/t',
    transition: 'none',
    autoAnimate: false,
    backgroundTransition: 'none',
    pdfSeparateFragments: query.get('handout') !== '1',
    pdfMaxPagesPerSlide: 1,

  });

  // Expose the supported Reveal API for local presenter tooling and browser checks.
  window.Reveal = deck;
  await deck.initialize();
  content.mount?.(deck);
  const session = projectionSession(presentation.id, deck);
  deck.addKeyBinding({ keyCode: 83, key: 'S', description: 'Open presenter view' }, () => session.openPresenter());
}
