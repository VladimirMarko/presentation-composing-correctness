import katex from 'katex';
import 'katex/dist/katex.min.css';

export const typeset = source => katex.renderToString(source, {
  displayMode: true,
  throwOnError: true,
  strict: 'error',
});
