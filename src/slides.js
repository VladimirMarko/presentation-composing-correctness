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
  const diagram = (stage, instance = stage) => {
    const id = `arrow-${instance}`;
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
    slide(1,'introduction','<p class="lead">A precise contract.<br>A checked proof.<br>A program built from checked pieces.</p>'+caption('From code review to compositional correctness · Felix / conaled')),
    slide(2,'review','<p class="function-name"><code>customSort</code></p>'+caption('T: records.<br>key: integer priority.<br>What would make this function correct?')),
    slide(3,'implementation',block(3)+caption('Two real algorithms. One illustrative dispatch rule.')),
    slide(4,'type',block(4,0,'compact')+'<ul class="talk-list"><li>Return the input unchanged?</li><li>Return an empty array?</li><li>Duplicate a record?</li></ul>'+caption('All can have this type. The sorting contract is still missing.')),
    slide(5,'testing','<blockquote>Program testing can be used to show the presence of bugs, but never to show their absence!</blockquote><p class="attribution">E. W. Dijkstra · <a href="https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD249/EWD249.html">Notes on Structured Programming, p. 7</a></p>'+caption('Passing examples do not establish correctness for every input.')),
    slide(6,'reference',block(6,0,'compact')+caption('A simpler algorithm still needs a correctness argument.')),
    slide(7,'proof',block(7,0,'compact')+block(7,1,'compact','Lean · unfinished proof')+caption('Proposition = type. Proof = value of that type.<br><code>sorry</code> is a missing proof, not evidence.')),
    slide(8,'contract','<ul class="talk-list"><li>Keep every record, with its multiplicity.</li><li>Order keys from greatest to least.</li><li>For stability, preserve the input order of equal keys.</li></ul><div class="tie-example"><p>Input: <code>Ada:2, Bo:2, Cy:1</code></p><p>Sorted: <code>Ada:2, Bo:2, Cy:1</code> or <code>Bo:2, Ada:2, Cy:1</code></p><p>Stable: <code>Ada:2, Bo:2, Cy:1</code></p></div>'),
    slide(9,'specification',block(9,0,'compact')+caption('<code>theUnique</code>: select the unique result satisfying these conditions.')+caption('Describe the result. An implementation supplies the algorithm.')),
    slide(10,'square',diagram('sort')+math(10,0,'law')+math(10,1,'composition-definition')),
    slide(11,'package',`<div class="record-example">${block(11,0,'compact')}<div class="concrete-square"><p class="example-label">A concrete example: increment</p>${increment()}${math(11,1,'law')}</div></div>`+caption('Check the proof once. Use its type; leave its body encapsulated.')),
    slide(12,'sort-package',diagram('sort','sort-package')+'<div class="component-squares">'+block(12,1,'compact')+block(12,0,'compact')+'</div>'+caption('<code>sortCorrect</code> is the component proof we must supply.')),
    slide(13,'head',diagram('pair','head')+block(13,0,'compact')+caption('First element, or none for empty input.<br>The middle representations match.')),
    slide(14,'composition',diagram('pair','compose')+block(14,0,'compact','Lean · composition type')+caption('Compose the implementations, the specifications, and the proofs.')),
    slide(15,'verified-sort',diagram('result')+block(15,0,'compact')+caption('The result has the same interface as its components.')),
    slide(16,'executable',block(16,0,'compact','Lean · executable implementation')+'<div class="execution-examples"><p>Integer records, <code>key := id</code>:</p><p><code>[3, 1, 4, 2]</code> → <code>some 4</code></p><p><code>[]</code> → <code>none</code></p></div>'+caption('Equal to greatest’s implementation by unfolding definitions.<br>No new correctness argument.')),
    slide(17,'conclusion','<ol class="talk-list"><li>State the contract precisely.</li><li>Package code with a checked proof.</li><li>Compose small squares into larger correct programs.</li></ol>'+caption('Reuse proofs through their types, without reopening their bodies.')+'<p class="conclusion-scope">The guarantee is relative to the specification and supplied assumptions.</p>'),
  ].join('\n');
}
