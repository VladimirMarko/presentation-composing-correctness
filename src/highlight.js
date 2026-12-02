import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import lean from 'shiki/langs/lean.mjs';
import light from 'shiki/themes/github-light.mjs';

// Bundle only Lean and one light theme; presenting needs no remote assets.
const highlighter = await createHighlighterCore({
  langs: [lean],
  themes: [light],
  engine: createJavaScriptRegexEngine(),
});

export const highlightLean = code => highlighter.codeToHtml(code, {
  lang: 'lean', theme: 'github-light',
});
