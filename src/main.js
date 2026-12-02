import Reveal from 'reveal.js';
import Notes from 'reveal.js/plugin/notes';
import 'reveal.js/reveal.css';
import './style.css';
import outline from '../slide-outline.md?raw';
import { parseOutline } from './outline.js';
import { renderSlides } from './slides.js';

const frames = parseOutline(outline);
document.querySelector('.slides').innerHTML = renderSlides(frames);
const query = new URLSearchParams(location.search);
const deck = new Reveal({
  width: 1280,
  height: 720,
  margin: 0.035,
  hash: true,
  center: false,
  controls: true,
  progress: true,
  slideNumber: 'c/t',
  transition: 'none',
  autoAnimateDuration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.25,
  pdfSeparateFragments: query.get('handout') !== '1',
  pdfMaxPagesPerSlide: 1,
  plugins: [Notes],
});

// Expose the supported Reveal API for local presenter tooling and browser checks.
window.Reveal = deck;
await deck.initialize();
