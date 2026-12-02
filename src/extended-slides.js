import { escapeHtml as esc } from './outline.js';

export function renderSlides(frames) {
  let diagramCount = 0;
  const codeText = (frame, index = 0) => {
    const text = frames.get(frame)?.codes[index];
    if (!text) throw new Error(`Missing code block ${index} in outline frame ${frame}`);
    return text;
  };
  const code = (text, { small = false, label = 'Pseudocode', id = 'code', fragment = false, sorry = false } = {}) => {
    let escaped = esc(text);
    if (sorry) escaped = escaped.replace(/\bsorry\b/g, '<mark>sorry</mark>');
    return `<div class="code-panel ${small ? 'compact' : ''} ${fragment ? 'fragment' : ''}" data-id="${id}"><span class="code-label">${esc(label)}</span><pre><code>${escaped}</code></pre></div>`;
  };
  const block = (frame, index = 0, options = {}) => code(codeText(frame, index), options);
  const law = (text, fragment = false) => `<p class="law ${fragment ? 'fragment' : ''}">${esc(text)}</p>`;
  const caption = (text, fragment = false) => `<p class="caption ${fragment ? 'fragment' : ''}">${text}</p>`;
  const diagram = ({ top = 'customSort', bottom = 'bubbleSort', generic = false, square = false, bottomFragment = false, verticalFragment = false } = {}) => {
    const id = `arrow-${++diagramCount}`;
    const left = generic ? 'A' : 'List<T>';
    const right = generic ? 'B' : 'List<T>';
    const row = (y, name, fragment = false) => `<g class="${fragment ? 'fragment' : ''}"><text x="110" y="${y + 9}" class="object">${esc(left)}</text><text x="810" y="${y + 9}" class="object">${esc(right)}</text><line x1="210" y1="${y}" x2="710" y2="${y}" marker-end="url(#${id})"/><text x="460" y="${y - 20}" class="arrow-label">${esc(name)}</text></g>`;
    return `<svg class="diagram" viewBox="0 0 920 290" role="img" aria-label="${esc(`${top} above ${bottom}, from ${left} to ${right}${square ? ', connected by identity arrows' : ''}`)}"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z"/></marker></defs>${row(65, top)}${row(230, bottom, bottomFragment)}${square ? `<g class="verticals ${verticalFragment ? 'fragment' : ''}"><line x1="110" y1="100" x2="110" y2="190" marker-end="url(#${id})"/><text x="75" y="152">id</text><line x1="810" y1="100" x2="810" y2="190" marker-end="url(#${id})"/><text x="845" y="152">id</text></g>` : ''}</svg>`;
  };
  const slide = (frame, slug, title, body, extra = '') => {
    const source = frames.get(frame);
    return `<section id="${slug}" data-outline-frame="${frame}" data-auto-animate ${extra}><div class="slide-inner"><div class="eyebrow" data-id="eyebrow">Composing correctness <span> / ${String(frame).padStart(2, '0')}</span></div><h2 data-id="heading">${title}</h2><div class="content">${body}</div><aside class="notes">${source.notes}</aside></div></section>`;
  };
  const contract = codeText(16);
  const stableContract = codeText(18);
  const typedBody = codeText(3).replace(/^function customSort\(xs, key\) \{/, `${codeText(4)} {`);

  return [
    slide(1, 'aim', 'What would make us trust this code?', `<div class="opening"><p>Software with<br><span class="muted">no obvious bugs.</span></p><p class="fragment">Software that<br><strong>obviously has no bugs.</strong></p></div>${caption('An introduction to specifications, checked proofs, and composition.', true)}`),
    slide(2, 'review', 'A function to review', block(2) + caption('A colleague wrote it. Or an agent. Is it correct?')),
    slide(3, 'implementation', 'Someone tried to be clever', block(3, 0, { small: true }) + caption('Before asking whether it is faster: does it work?', true)),
    slide(4, 'typed-implementation', 'Ask the type checker', code(typedBody, { small: true })),
    slide(4, 'signature', 'Ask the type checker', block(4) + caption('A list and a key function in. A list out.')),
    slide(5, 'empty-result', 'What did the type checker establish?', code(`${codeText(4)} {\n  ${codeText(5, 0)}\n}`) + caption('This satisfies the type.', true)),
    slide(5, 'unchanged-result', 'What did the type checker establish?', code(`${codeText(4)} {\n  ${codeText(5, 1)}\n}`) + caption('So does this.', true)),
    slide(6, 'tests', 'Try some inputs', block(6, 0, { small: true }) + caption('This catches both mistakes. What about inputs we never try?', true)),
    slide(6, 'testing-limits', 'What can passing tests tell us?', `<blockquote>“Program testing can be used to show the presence of bugs, but never to show their absence!”</blockquote><p class="attribution">Edsger W. Dijkstra · <a href="https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD268.html">Structured programming</a></p>${caption('We want a claim that covers every input.', true)}`),
    slide(7, 'fixed-key', 'Choose the key once', `<p class="lead">Fix <code>T</code> and <code>key: T → Int</code>.</p>${block(7)}${caption('From here on, omit the repeated key argument. The same key is used everywhere.', true)}`),
    slide(7, 'reference', 'Choose a reference implementation', diagram({ bottomFragment: true }) + caption('The same job, written to be easier to analyze.', true)),
    slide(8, 'bubble-sort', 'Just two nested loops?', block(8, 0, { small: true }) + caption('Bounds, duplicates, ordering. We still owe an argument.', true)),
    slide(9, 'agreement', 'Require agreement', diagram() + law(codeText(9, 1), true) + caption('The same result for every input.', true)),
    slide(10, 'generalize', 'Name the general pattern', `<div class="mapping"><p><code>customSort: List&lt;T&gt; → List&lt;T&gt;</code></p><p class="fragment"><code>custom: A → B</code></p></div>${caption('Here A and B are both List<T>. T still names the elements.'.replace('List<T>', '<code>List&lt;T&gt;</code>'), true)}`),
    slide(10, 'general-agreement', 'Name the general pattern', diagram({ top: 'custom', bottom: 'reference', generic: true }) + law('custom = reference', true)),
    slide(11, 'comment', 'A comment cannot enforce it', block(11) + caption('The compiler ignores this claim.', true)),
    slide(12, 'lean', 'Enter Lean', block(12, 0, { label: 'Lean · unfinished proof', sorry: true }) + caption('<code>sorry</code> means <strong>proof missing</strong>. Lean warns, but accepts the placeholder.', true)),
    slide(13, 'proof-checking', 'A claim still needs evidence', block(12, 0, { label: 'Lean · unfinished proof', sorry: true }) + caption('<strong>Lean checks a proof.</strong> It does not decide every equation.', true)),
    slide(14, 'two-obligations', 'Now we have two obligations', `<ol class="big-list"><li>Prove <code>customSort = bubbleSort</code>.</li><li class="fragment">Establish that <code>bubbleSort</code> actually sorts.</li></ol>${caption('Correct with respect to what?', true)}`),
    slide(15, 'requirements', 'Say what sorting means', `<ul class="big-list"><li>Nondecreasing order of <code>key</code>.</li><li class="fragment">The same values, with the same multiplicities.</li></ul>${caption('Order alone would allow the empty list.', true)}`),
    slide(16, 'contract', 'Write the requirements in logic', code(contract, { label: 'Lean · sorting contract' }) + caption('Ordered by key <strong>and</strong> a permutation of the input.', true)),
    slide(17, 'ties', 'What about equal keys?', `<div class="task-pair"><div class="task"><strong>email</strong><span>priority: 1</span></div><div class="task"><strong>call</strong><span>priority: 1</span></div></div><p class="small-label">Input order: email, then call</p><div class="results"><p class="fragment"><code>[email, call]</code> <span class="check">✓</span></p><p class="fragment"><code>[call, email]</code> <span class="check">✓</span></p></div>${caption('Both satisfy our contract.', true)}`),
    slide(18, 'stability', 'Add stability, if we need it', `<p class="lead">Values with equal keys keep their input order.</p>${caption('For the continuation, choose this stronger contract.', true)}`),
    slide(18, 'stable-contract', 'Make the choice explicit', code(stableContract, { label: 'Lean · stable sorting contract', small: true }) + caption('For every key, its filtered sequence stays unchanged.', true)),
    slide(19, 'specification', 'Name the uniquely determined result', code(codeText(19), { label: 'Mathematical definition', small: true }) + `<dl class="definitions"><div class="fragment"><dt>sortContract</dt><dd>Which results are acceptable.</dd></div><div class="fragment"><dt>sortSpec</dt><dd>The unique stable result.</dd></div></dl>` + caption('Existence and uniqueness still need proofs.', true)),
    slide(20, 'square', 'Connect the reference to its purpose', diagram({ top: 'sortSpec', square: true, verticalFragment: true }) + law(codeText(20, 1), true) + caption('Two routes. The same result. The square commutes.', true)),
    slide(21, 'roles', 'Generalize the names together', `<table class="role-table"><thead><tr><th>Sorting example</th><th>General role</th></tr></thead><tbody><tr><td>List&lt;T&gt; as input</td><td>A</td></tr><tr><td>List&lt;T&gt; as output</td><td>B</td></tr><tr><td>customSort</td><td>custom</td></tr><tr><td>bubbleSort</td><td>reference</td></tr><tr><td>sortSpec</td><td>spec</td></tr></tbody></table>`),
    slide(21, 'general-square', 'A pattern beyond sorting', diagram({ top: 'spec', bottom: 'reference', generic: true, square: true }) + law('id(spec(x)) = reference(id(x))') + caption('Next: package the proofs, then compose the programs.', true)),
  ].join('\n');
}
