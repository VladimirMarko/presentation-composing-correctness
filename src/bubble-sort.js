// Keep identities separate from keys so equal-key records visibly retain their order.
export const bubbleExample = [
  { id: 'blue', key: 3, color: '#537fa6' },
  { id: 'orange', key: 1, color: '#bd803d' },
  { id: 'purple', key: 3, color: '#8c719d' },
  { id: 'green', key: 2, color: '#61856c' },
];

// Each yielded frame is one comparison, swap, or pass boundary. A full pass
// without swaps establishes descending order; strict comparisons preserve ties.
export function* bubbleSortFrames(input) {
  const records = [...input];
  const frame = (phase, pass, pair, message) => ({ records: [...records], phase, pass, pair, message });
  for (let pass = 1; ; pass++) {
    let swaps = 0;
    for (let i = 0; i + 1 < records.length; i++) {
      const left = records[i].key;
      const right = records[i + 1].key;
      const swap = left < right;
      yield frame('compare', pass, [i, i + 1], swap
        ? `${left} < ${right}: swap these neighbors.`
        : `${left} ≥ ${right}: keep their order.`);
      if (swap) {
        [records[i], records[i + 1]] = [records[i + 1], records[i]];
        swaps++;
        yield frame('swap', pass, [i, i + 1], 'Move the greater key to the left.');
      }
    }
    if (swaps === 0) {
      yield frame('done', pass, [], 'A full pass with no swaps. The array is sorted.');
      return;
    }
    yield frame('pass', pass, [], 'Start another pass from the left.');
  }
}

export function renderBubbleSort() {
  return `<div class="bubble-sort" data-animation-revision="0">
    <p class="bubble-rule">Compare neighbors. Swap if the right key is greater.</p>
    <div class="bubble-track" role="img" aria-label="Record keys, from left to right: 3, 1, 3, 2">
      ${bubbleExample.map((record, index) => `<div class="bubble-record" data-record="${record.id}" data-position="${index}" style="--record-color:${record.color}; transform:translateX(${index * 144}px)" aria-hidden="true"><span class="bubble-color"></span><span>${record.key}</span></div>`).join('')}
    </div>
    <p class="bubble-status" role="status" aria-live="polite">Repeat until a full pass makes no swaps.</p>
    <div class="bubble-toolbar">
      <span class="bubble-pass">Ready</span>
      <div class="bubble-controls" role="group" aria-label="Bubble sort animation">
        <button type="button" data-bubble-action="play">Play</button>
        <button type="button" data-bubble-action="step">Step</button>
        <button type="button" data-bubble-action="reset">Reset</button>
      </div>
    </div>
  </div>`;
}

export function mountBubbleSort(deck) {
  const root = document.querySelector('.bubble-sort');
  if (!root) return;
  const slide = root.closest('section');
  const track = root.querySelector('.bubble-track');
  const tiles = new Map([...track.children].map(tile => [tile.dataset.record, tile]));
  const play = root.querySelector('[data-bubble-action="play"]');
  const step = root.querySelector('[data-bubble-action="step"]');
  let frames = bubbleSortFrames(bubbleExample);
  let timer = null;
  let done = false;

  function changed() {
    root.dataset.animationRevision = String(Number(root.dataset.animationRevision) + 1);
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    play.textContent = 'Play';
    changed();
  }
  function draw(records, pair) {
    records.forEach((record, index) => {
      const tile = tiles.get(record.id);
      tile.style.transform = `translateX(${index * 144}px)`;
      tile.classList.toggle('comparing', pair.includes(index));
      // Keep tiles mounted: re-inserting them cancels CSS swap transitions.
      tile.dataset.position = String(index);
    });
    track.setAttribute('aria-label', `Record keys, from left to right: ${records.map(record => record.key).join(', ')}`);
  }
  function advance() {
    if (done) return;
    const { value } = frames.next();
    draw(value.records, value.pair);
    root.querySelector('.bubble-status').textContent = value.message;
    root.querySelector('.bubble-pass').textContent = `Pass ${value.pass}`;
    done = value.phase === 'done';
    if (done) pause();
    play.disabled = step.disabled = done;
    changed();
  }
  root.addEventListener('click', event => {
    const action = event.target.closest('[data-bubble-action]')?.dataset.bubbleAction;
    if (!action || deck.getCurrentSlide() !== slide) return;
    if (action === 'play') {
      if (timer !== null) pause();
      else if (!done) {
        advance();
        if (!done) {
          play.textContent = 'Pause';
          timer = setInterval(advance, 700);
          changed();
        }
      }
    } else if (action === 'step') {
      pause();
      advance();
    } else if (action === 'reset') {
      pause();
      frames = bubbleSortFrames(bubbleExample);
      done = false;
      play.disabled = step.disabled = false;
      draw(bubbleExample, []);
      root.querySelector('.bubble-status').textContent = 'Repeat until a full pass makes no swaps.';
      root.querySelector('.bubble-pass').textContent = 'Ready';
      changed();
    }
  });
  // Let native button activation handle Space/Enter without Reveal advancing.
  root.addEventListener('keydown', event => {
    if (event.target.tagName === 'BUTTON' && [' ', 'Enter'].includes(event.key)) event.stopPropagation();
  });
  deck.on('slidechanged', () => {
    if (deck.getCurrentSlide() !== slide) {
      pause();
      if (root.contains(document.activeElement)) document.activeElement.blur();
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
}
