import Reveal from 'reveal.js';
import Notes from 'reveal.js/plugin/notes';
import 'reveal.js/reveal.css';
import './style.css';
import outline from '../slide-outline.md?raw';
import { parseOutline } from './outline.js';
import extendedOutline from '../extended-outline.md?raw';
import { renderSlides as renderExtendedSlides } from './extended-slides.js';
import { renderSlides } from './slides.js';

const query = new URLSearchParams(location.search);
const extended = query.get('extended') === '1';
const frames = parseOutline(extended ? extendedOutline : outline, extended ? 21 : 8);
document.querySelector('.slides').innerHTML = (extended ? renderExtendedSlides : renderSlides)(frames);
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
  plugins: [Notes],
});

// Expose the supported Reveal API for local presenter tooling and browser checks.
window.Reveal = deck;
await deck.initialize();
