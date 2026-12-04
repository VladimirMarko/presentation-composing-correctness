import { copyFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { resolve } from 'node:path';
import { browserOptions } from './browser.mjs';

const server = await preview({ preview: { host: '127.0.0.1', port: 4174, strictPort: true } });
let browser;
try {
  browser = await chromium.launch(browserOptions());
  for (const [name, query] of [
    ['walkthrough.pdf', '?version=walkthrough&print-pdf'],
    ['ipa.pdf', '?version=ipa&print-pdf'],
    ['early-draft.pdf', '?version=early-draft&print-pdf&handout=1'],
  ]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`http://127.0.0.1:4174/${query}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.Reveal?.isReady() && document.querySelector('.pdf-page'));
    await page.evaluate(() => document.fonts.ready);
    if (errors.length) throw new Error(errors.join('\n'));
    const path = resolve('dist', name);
    await page.pdf({ path, printBackground: true, preferCSSPageSize: true });
    console.log(path);
    await page.close();
  }
  // Preserve existing download paths for the static default deck.
  await copyFile(resolve('dist/walkthrough.pdf'), resolve('dist/slides.pdf'));
  await copyFile(resolve('dist/walkthrough.pdf'), resolve('dist/slides-complete.pdf'));
} finally {
  await browser?.close();
  await new Promise((resolve, reject) => server.httpServer.close((error) => error ? reject(error) : resolve()));
}
