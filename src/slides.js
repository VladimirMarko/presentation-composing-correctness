import { escapeHtml as esc } from './outline.js';
import { highlightLean } from './highlight.js';

export function renderSlides(frames) {
  const block = (n, i = 0, css = '') => {
    const value = frames.get(n)?.codes[i];
    if (!value) throw new Error(`Missing block ${i} in frame ${n}`);
    const lean = frames.get(n).languages[i] === 'lean';
    return `<div class="code-panel ${css}"><span class="code-label">${lean ? 'Lean' : 'Mathematical specification'}</span>${lean ? highlightLean(value) : `<pre><code>${esc(value)}</code></pre>`}</div>`;
  };
  const caption = text => `<p class="caption">${text}</p>`;
  const law = (n, i = 0) => `<p class="law">${esc(frames.get(n).codes[i])}</p>`;
  const square = (label, id, offset = 0, width = 1100) => {
    const left = offset + 90, right = offset + width - 90;
    const node = (x,y,t) => `<text x="${x}" y="${y+8}">${esc(t)}</text>`;
    const arrow = (x1,y1,x2,y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${id})"/>`;
    const row = (y,name,type) => node(left,y,type)+node(right,y,type)+arrow(left+85,y,right-85,y)+node((left+right)/2,y-30,name);
    const vertical = x => arrow(x,85,x,185)+node(x+50,135,'toList');
    return `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z"/></marker></defs>${row(50,label,'Array T')}${row(220,'sortSpec','List T')}${vertical(left)}${vertical(right)}`;
  };
  const diagram = (labels, id) => `<svg class="diagram" viewBox="0 0 1100 260" role="img" aria-label="${esc(labels.join(' and '))}: array implementations above the same list specification, connected by toList">${labels.map((label,i)=>square(label,`arrow-${id}-${i}`,i*550,labels.length===2?550:1100)).join('')}</svg>`;
  const slide = (n, id, body) => `<section class="short-deck" id="${id}" data-outline-frame="${n}"><div class="slide-inner"><h2>${esc(frames.get(n).title)}</h2><div class="content">${body}</div><aside class="notes">${frames.get(n).notes}</aside></div></section>`;
  return [
    slide(1,'review',block(1)+caption('T: records. key: integer priority. Descending, stable order.')),
    slide(2,'reference',block(2,0,'compact')+caption('Actual Lean, including local mutation and loops.')),
    slide(3,'proof',block(3)+caption('A required proof, not a proof supplied by this declaration.')+caption('Selected tests cannot establish equality for every input.')),
    slide(4,'specification',block(4,0,'compact')+caption('Fix key from here on: sortSpec and all squares use that same key.')),
    slide(5,'square',diagram(['customSort (key)'],'custom')+law(5)+caption('Across then down = down then across, for every input.')),
    slide(6,'package',block(6,0,'compact')+caption('insertionSquare and mergeSquare both have type SortSquare sortSpec.')+caption('The specification is in the type; each value carries implementation and proof.')),
    slide(7,'composition',diagram(['left.impl','right.impl'],'branches')+block(7,0,'compact branch-code')),
    slide(8,'verified-sort',diagram(['verifiedSort.impl'],'result')+block(8,0,'compact')+law(8,1)+caption('Felix / conaled: build programs and their proofs together.')),
  ].join('\n');
}
