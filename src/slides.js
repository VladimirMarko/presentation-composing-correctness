import { escapeHtml as esc } from './outline.js';

export function renderSlides(frames) {
  const block = (n, i = 0, css = '') => {
    const value = frames.get(n)?.codes[i];
    if (!value) throw new Error(`Missing block ${i} in frame ${n}`);
    return `<div class="code-panel ${css}"><pre><code>${esc(value)}</code></pre></div>`;
  };
  const caption = text => `<p class="caption">${text}</p>`;
  const law = (n, i = 0) => `<p class="law">${esc(frames.get(n).codes[i])}</p>`;
  const square = (both = false, outer = false) => {
    const id = outer ? 'arrow-greatest' : both ? 'arrow-pair' : 'arrow-sort';
    const node = (x,y,t) => `<text x="${x}" y="${y+8}">${esc(t)}</text>`;
    const arrow = (x1,y1,x2,y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${id})"/>`;
    const horizontal = (a,b,y,label) => arrow(a+100,y,b-100,y)+node((a+b)/2,y-30,label);
    const vertical = (x,label) => arrow(x,85,x,185)+node(x+55,135,label);
    return `<svg class="diagram" viewBox="0 0 1100 260" role="img" aria-label="${outer ? 'Greatest implementation and specification, with toList input and identity output' : both ? 'Sort and maybeHead squares share toList; their outer square computes greatest' : 'Array sorting and list specification connected by toList'}"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z"/></marker></defs>${outer ? node(100,50,'Array<T>')+node(1000,50,'Option<T>')+node(100,220,'List<T>')+node(1000,220,'Option<T>')+horizontal(100,1000,50,'greatest.impl')+horizontal(100,1000,220,'greatest.spec')+vertical(100,'toList')+vertical(1000,'id') : `${node(100,50,'Array<T>')}${node(550,50,'Array<T>')}${node(100,220,'List<T>')}${node(550,220,'List<T>')}${horizontal(100,550,50,'customSort')}${horizontal(100,550,220,'sortSpec')}${vertical(100,'toList')}${vertical(550,'toList')}${both ? node(1000,50,'Option<T>')+node(1000,220,'Option<T>')+horizontal(550,1000,50,'maybeHead')+horizontal(550,1000,220,'maybeHeadSpec')+vertical(1000,'id') : ''}` }</svg>`;
  };
  const slide = (n, id, body) => `<section class="short-deck" id="${id}" data-outline-frame="${n}"><div class="slide-inner"><h2>${esc(frames.get(n).title)}</h2><div class="content">${body}</div><aside class="notes">${frames.get(n).notes}</aside></div></section>`;
  return [
    slide(1,'review',block(1,0,'compact')+caption('Example: tasks ordered by integer priority, highest first.')+caption('Fix T and key from here on; omit the repeated key argument.')),
    slide(2,'reference',block(2,0,'compact')+caption('Same job. Easier to inspect. Still needs justification.')),
    slide(3,'proof',law(3)+block(3,1)+caption('Selected tests are not a proof for every input.')+caption('Lean / Agda check supplied proofs. This declaration is an obligation.')),
    slide(4,'specification',block(4,0,'compact')+law(4,1)+caption('A mathematical result, without choosing a sorting algorithm.')),
    slide(5,'square',square()+law(5)+caption('Across then down = down then across, for every input.')),
    slide(6,'package',block(6)+caption('sortCorrect must prove the square’s law.')+caption('The same package works for general input and output types.')),
    slide(7,'composition',square(true)+law(7)+block(7,1,'proof')),
    slide(8,'greatest',square(true,true)+block(8,0,'proof')+law(8,1)+caption('Felix / conaled: build programs and their proofs together.')),
  ].join('\n');
}
