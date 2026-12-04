import { test, expect } from '@playwright/test';
import { bubbleSortFrames } from '../src/bubble-sort.js';

test('bubble sort preserves records and ties, swaps only inverted neighbors, and stops after a clean pass', () => {
  // Exhaust all arrays up to length six over three keys, including empty input,
  // duplicates, negative keys, sorted input, and reverse order.
  for (let length = 0; length <= 6; length++) {
    for (let code = 0; code < 3 ** length; code++) {
      const input = Array.from({ length }, (_, id) => ({ id, key: Math.floor(code / 3 ** id) % 3 - 1 }));
      const frames = [...bubbleSortFrames(input)];
      let previous = input;
      for (const frame of frames) {
        if (frame.phase === 'swap') {
          const [left, right] = frame.pair;
          expect(right).toBe(left + 1);
          expect(previous[left].key).toBeLessThan(previous[right].key);
          const swapped = [...previous];
          [swapped[left], swapped[right]] = [swapped[right], swapped[left]];
          expect(frame.records).toEqual(swapped);
        } else expect(frame.records).toEqual(previous);
        previous = frame.records;
      }
      const final = frames.at(-1);
      expect(final.phase).toBe('done');
      expect(final.records).toEqual([...input].sort((a, b) => b.key - a.key));
      const lastPass = frames.filter(frame => frame.pass === final.pass);
      expect(lastPass.filter(frame => frame.phase === 'compare')).toHaveLength(Math.max(0, length - 1));
      expect(lastPass.some(frame => frame.phase === 'swap')).toBe(false);
    }
  }
});

async function openAnimation(page) {
  await page.goto('/?version=ipa#/reference-preview');
  await page.waitForFunction(() => window.Reveal?.isReady());
  return page.locator('section.present .bubble-sort');
}

const keys = root => root.locator('.bubble-record').evaluateAll(tiles => tiles.sort((a, b) => Number(a.dataset.position) - Number(b.dataset.position)).map(tile => tile.textContent.trim()));
const identities = root => root.locator('.bubble-record').evaluateAll(tiles => tiles.sort((a, b) => Number(a.dataset.position) - Number(b.dataset.position)).map(tile => tile.dataset.record));

test('IPA animation supports stepping, playback, pause, completion and reset without slide navigation', async ({ page }) => {
  const root = await openAnimation(page);
  await page.clock.install();
  await page.clock.fastForward(3000);
  await expect(root.locator('.bubble-pass')).toHaveText('Ready');
  await root.getByRole('button', { name: 'Step', exact: true }).focus();
  await page.keyboard.press('Space');
  await expect(root.locator('.bubble-status')).toHaveText('3 ≥ 1: keep their order.');
  await expect(root.locator('.comparing')).toHaveCount(2);
  await root.getByRole('button', { name: 'Step', exact: true }).click();
  await expect(root.locator('.bubble-status')).toHaveText('1 < 3: swap these neighbors.');
  await root.getByRole('button', { name: 'Step', exact: true }).click();
  expect(await keys(root)).toEqual(['3', '3', '1', '2']);
  await root.getByRole('button', { name: 'Play', exact: true }).click();
  await root.getByRole('button', { name: 'Pause', exact: true }).click();
  const paused = await root.locator('.bubble-status').textContent();
  await page.clock.fastForward(3000);
  await expect(root.locator('.bubble-status')).toHaveText(paused);
  await root.getByRole('button', { name: 'Play', exact: true }).click();
  await page.clock.runFor(15000);
  await expect(root.locator('.bubble-status')).toHaveText('A full pass with no swaps. The array is sorted.');
  expect(await keys(root)).toEqual(['3', '3', '2', '1']);
  expect(await identities(root)).toEqual(['blue', 'purple', 'green', 'orange']);
  await expect(root.getByRole('button', { name: 'Play', exact: true })).toBeDisabled();
  await expect(root.getByRole('button', { name: 'Step', exact: true })).toBeDisabled();
  await root.getByRole('button', { name: 'Reset', exact: true }).click();
  expect(await keys(root)).toEqual(['3', '1', '3', '2']);
  await expect(root.locator('.bubble-pass')).toHaveText('Ready');
  await root.getByRole('button', { name: 'Play', exact: true }).click();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('section.present')).toHaveAttribute('id', 'reference');
  const stopped = await page.locator('.bubble-status').textContent();
  await page.clock.fastForward(3000);
  await expect(page.locator('.bubble-status')).toHaveText(stopped);
  await page.keyboard.press('ArrowLeft');
  await expect(root.getByRole('button', { name: 'Play', exact: true })).toBeEnabled();
});

test('presenter preview controls and state follow the live IPA animation', async ({ page }) => {
  const root = await openAnimation(page);
  const opened = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const presenter = await opened;
  const preview = presenter.locator('#current-slide .bubble-sort');
  await expect(preview).toBeVisible();
  await preview.getByRole('button', { name: 'Step', exact: true }).click();
  await expect(root.locator('.bubble-status')).toHaveText('3 ≥ 1: keep their order.');
  await expect(preview.locator('.bubble-status')).toHaveText('3 ≥ 1: keep their order.');
  await root.getByRole('button', { name: 'Step', exact: true }).click();
  await expect(preview.locator('.bubble-status')).toHaveText('1 < 3: swap these neighbors.');
  await preview.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(root.locator('.bubble-pass')).toHaveText('Ready');
});

test('Walkthrough keeps its original code preview', async ({ page }) => {
  await page.goto('/?version=walkthrough#/reference-preview');
  await page.waitForFunction(() => window.Reveal?.isReady());
  await expect(page.locator('section.present .preview-reference')).toBeVisible();
  await expect(page.locator('.bubble-sort')).toHaveCount(0);
});

test('swaps move the two tiles, with an option to respect reduced motion', async ({ page }) => {
  const root = await openAnimation(page);
  const step = root.getByRole('button', { name: 'Step', exact: true });
  await step.click();
  await step.click();
  const moving = await step.evaluate(button => {
    button.click();
    return [...document.querySelectorAll('.bubble-record')].filter(tile => tile.getAnimations().length > 0).length;
  });
  expect(moving).toBe(2);
  await expect.poll(() => root.locator('.bubble-record').evaluateAll(tiles => {
    return tiles.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(tile => tile.dataset.record);
  })).toEqual(['blue', 'purple', 'orange', 'green']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await root.locator('.bubble-record').first().evaluate(tile => getComputedStyle(tile).transitionDuration)).toBe('0s');
});
