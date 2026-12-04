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
const requestedVersion = query.get('version') ?? (query.get('extended') === '1' ? 'early-draft' : 'walkthrough');
const version = ['walkthrough', 'ipa', 'early-draft'].includes(requestedVersion) ? requestedVersion : 'walkthrough';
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
let presenter;
deck.addKeyBinding({ keyCode: 83, key: 'S', description: 'Open presenter view' }, () => {
  if (presenter && !presenter.closed) { presenter.focus(); return; }
  presenter = window.open(new URL('presenter.html', location.href), 'composing-correctness-presenter', 'popup,width=1200,height=850');
});
