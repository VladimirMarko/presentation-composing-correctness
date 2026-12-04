const outlines = import.meta.glob('../*-outline.md', { query: '?raw', import: 'default' });
const renderers = {
  standard: () => import('./slides.js'),
  extended: () => import('./extended-slides.js'),
};

export async function loadDeck(presentation) {
  const [outline, { renderSlides }] = await Promise.all([
    outlines[presentation.outline](), renderers[presentation.renderer](),
  ]);
  const mount = presentation.bubbleSort ? (await import('./bubble-sort.js')).mountBubbleSort : undefined;
  return { outline, render: frames => renderSlides(frames, presentation.options), mount };
}
