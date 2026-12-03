import { escapeHtml as esc } from './outline.js';
import { typeset } from './math.js';
import { highlightLean } from './highlight.js';

export function renderSlides(frames) {
  const block = (n, i = 0, css = '', label = 'Lean') => {
    const value = frames.get(n)?.codes[i];
    if (!value) throw new Error(`Missing block ${i} in frame ${n}`);
    const lean = frames.get(n).languages[i] === 'lean';
    return `<div class="code-panel ${css}"><span class="code-label">${esc(lean ? label : 'Mathematical specification')}</span>${lean ? highlightLean(value) : `<pre><code>${esc(value)}</code></pre>`}</div>`;
  };
  const caption = text => `<p class="caption">${text}</p>`;
  const law = (n, i = 0) => `<p class="law">${esc(frames.get(n).codes[i])}</p>`;
  const math = (n, i = 0, css = '') => `<div class="math ${css}">${typeset(frames.get(n).codes[i])}</div>`;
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
    slide(1,'review',block(1)+caption('T: records.<br>key: integer priority.<br>Descending, stable order.')),
    slide(2,'reference',block(2,0,'compact')),
    slide(3,'proof',block(3,0,'compact')+block(3,1,'compact','Lean · unfinished proof')+caption('<code>sorry</code> marks missing proof. Lean warns but accepts the placeholder.')),
    slide(4,'specification',math(4)+block(4,1,'compact')+caption('Same records and counts; descending keys; ties retain input order.')+caption('Fix key from here on. In Lean, ∧ means “and”.')),
    slide(5,'square',diagram(['customSort (key)'],'custom')+math(5,0,'law')+law(5,1)+math(5,2,'composition-definition')),
    slide(6,'package',block(6,0,'compact')+caption('Check the proof once. Use its type; leave its body encapsulated.')+caption('For sorting: Array T → List T, connected by toList.')),
    slide(7,'composition',diagram(['left.impl','right.impl'],'branches')+math(7,0,'interface-laws')+caption('test: A.Runtime → Bool. Use the checked laws, not their proof bodies.')),
    slide(8,'verified-sort',diagram(['verifiedSort.impl'],'result')+block(8,0,'compact')+law(8,1)+caption('Another checked square. Reuse it without inspecting its proof.')),
  ].join('\n');
}
