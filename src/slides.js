import { escapeHtml as esc } from './outline.js';
import { typeset } from './math.js';
import { highlightLean } from './highlight.js';

export function renderSlides(frames) {
  const block = (n, i = 0, css = '', label = 'Lean') => {
    const value = frames.get(n)?.codes[i];
    if (!value) throw new Error(`Missing block ${i} in frame ${n}`);
    return `<div class="code-panel ${css}"><span class="code-label">${esc(label)}</span>${highlightLean(value)}</div>`;
  };
  const caption = text => `<p class="caption">${text}</p>`;
  const math = (n, i = 0, css = '') => `<div class="math ${css}">${typeset(frames.get(n).codes[i])}</div>`;
  const node = (x, y, text) => `<text x="${x}" y="${y + 8}">${esc(text)}</text>`;
  const arrow = (id, x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${id})"/>`;
  const marker = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z"/></marker></defs>`;
  const horizontal = (id, a, b, y, label) => arrow(id,a+95,y,b-95,y)+node((a+b)/2,y-30,label);
  const vertical = (id,x,label) => arrow(id,x,85,x,185)+node(x+50,135,label);
  const diagram = (stage) => {
    const id = `arrow-${stage}`;
    const pair = stage === 'pair';
    const result = stage === 'result';
    const top = result ? '(greatest (key)).impl' : 'customSort (key)';
    const bottom = result ? 'List.head? ∘ sortSpec (key)' : 'sortSpec (key)';
    const endType = pair || result ? 'Option T' : 'Array T';
    const bottomEnd = pair || result ? 'Option T' : 'List T';
    const endOfSort = pair ? 550 : 1000;
    return `<svg class="diagram" viewBox="0 0 1100 260" role="img" aria-label="${pair ? 'Sorting followed by maybeHead, with matching toList boundaries' : result ? 'The outer greatest square' : 'Sorting array implementation and list specification'}">${marker(id)}${node(100,50,'Array T')}${node(100,220,'List T')}${node(1000,50,endType)}${node(1000,220,bottomEnd)}${horizontal(id,100,endOfSort,50,top)}${horizontal(id,100,endOfSort,220,bottom)}${vertical(id,100,'toList')}${vertical(id,1000,pair || result ? 'id' : 'toList')}${pair ? node(550,50,'Array T')+node(550,220,'List T')+vertical(id,550,'toList')+horizontal(id,550,1000,50,'maybeHead')+horizontal(id,550,1000,220,'List.head?') : ''}</svg>`;
  };
  const increment = () => {
    const id = 'arrow-increment';
    return `<svg class="diagram example-diagram" viewBox="0 0 540 290" role="img" aria-label="Increment a Nat then convert to Int, or convert to Int then add one">${marker(id)}${node(75,55,'Nat')}${node(465,55,'Nat')}${node(75,235,'Int')}${node(465,235,'Int')}${arrow(id,130,55,410,55)}${node(270,25,'Nat.succ')}${arrow(id,130,235,410,235)}${node(270,205,'+ 1')}${arrow(id,75,90,75,195)}${node(160,140,'ofNat')}${arrow(id,465,90,465,195)}${node(380,140,'ofNat')}</svg>`;
  };
  const slide = (n, id, body) => `<section class="short-deck" id="${id}" data-outline-frame="${n}"><div class="slide-inner"><h2>${esc(frames.get(n).title)}</h2><div class="content">${body}</div><aside class="notes">${frames.get(n).notes}</aside></div></section>`;
  return [
    slide(1,'review',block(1)+caption('T: records.<br>key: integer priority.<br>Descending, stable order.')),
    slide(2,'reference',block(2,0,'compact')),
    slide(3,'proof',block(3,0,'compact')+block(3,1,'compact','Lean · unfinished proof')+caption('<code>sorry</code> marks missing proof. Lean warns but accepts the placeholder.')),
    slide(4,'specification',block(4,0,'compact')+caption('<code>theUnique</code>: select the unique result satisfying these conditions.')+caption('Same records and counts. Descending keys. Input order preserved for ties.')),
    slide(5,'square',diagram('sort')+math(5,0,'law')+math(5,1,'composition-definition')),
    slide(6,'package',`<div class="record-example">${block(6,0,'compact')}<div class="concrete-square"><p class="example-label">A concrete example: increment</p>${increment()}${math(6,1,'law')}<p class="example-label">ofNat = Int.ofNat</p></div></div>`+caption('Check the proof once. Use its type; leave its body encapsulated.')),
    slide(7,'composition',diagram('pair')+block(7,0,'compact')+caption('First element, or none for empty input.')+caption('The matching middle boundary lets the squares compose.')),
    slide(8,'verified-sort',diagram('result')+block(8,0,'compact','Lean · composition type')+block(8,1,'compact')+block(8,2,'compact','Lean · executable implementation')+caption('Same implementation. No new correctness proof.')),
  ].join('\n');
}
