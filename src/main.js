import { mountBubbleSort } from './bubble-sort.js';
import Reveal from 'reveal.js';
import 'reveal.js/reveal.css';
import './style.css';
import outline from '../slide-outline.md?raw';
import ipaOutline from '../ipa-outline.md?raw';
import { parseOutline } from './outline.js';
import extendedOutline from '../extended-outline.md?raw';
import { renderSlides as renderExtendedSlides } from './extended-slides.js';
import { renderSlides } from './slides.js';

const query = new URLSearchParams(location.search);
const requestedVersion = query.get('version') ?? (query.get('extended') === '1' ? 'early-draft' : null);
const version = ['walkthrough', 'ipa', 'early-draft'].includes(requestedVersion) ? requestedVersion : null;
if (!version) {
  document.title = 'Choose a presentation · Correctness that composes';
  document.querySelector('.reveal').outerHTML = `
    <main class="version-picker">
      <h1>Correctness that composes</h1>
      <p>Choose a presentation.</p>
      <nav aria-label="Presentation versions">
        <ul>
          <li><a href="?version=walkthrough">Walkthrough</a>
            <p>The 15-minute talk follows a sorting function from code review to compositional correctness.</p></li>
          <li><a href="?version=ipa">IPA</a>
            <p>The IPA adaptation adds an explicit introduction and a closing critical reflection.</p></li>
          <li><a href="?version=early-draft">Early draft</a>
            <p>The archived version preserves the earlier opening and examples.</p></li>
        </ul>
      </nav>
    </main>`;
} else {
  const extended = version === 'early-draft';
  const ipa = version === 'ipa';
  const frames = parseOutline(extended ? extendedOutline : ipa ? ipaOutline : outline, extended ? 21 : ipa ? 20 : 19);
  document.title = 'Correctness that composes · ' + ({ walkthrough: 'Walkthrough', ipa: 'IPA', 'early-draft': 'Early draft' })[version];
  document.querySelector('.slides').innerHTML = extended ? renderExtendedSlides(frames) : renderSlides(frames, { ipa });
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
  if (ipa) mountBubbleSort(deck);
  let presenter;
  deck.addKeyBinding({ keyCode: 83, key: 'S', description: 'Open presenter view' }, () => {
    if (presenter && !presenter.closed) { presenter.focus(); return; }
    presenter = window.open(new URL('presenter.html', location.href), 'composing-correctness-presenter', 'popup,width=1200,height=850');
  });
}
