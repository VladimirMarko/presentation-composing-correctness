import { test, expect } from '@playwright/test';

test('the short deck advances without animation and keeps speech off the projector', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.waitForFunction(() => window.Reveal?.isReady());
  await expect(page.locator('section.present')).toHaveAttribute('id', 'review');
  await expect(page.locator('#review aside.notes')).not.toBeVisible();
  expect(await page.evaluate(() => window.Reveal.getConfig().autoAnimate)).toBe(false);
  expect(await page.evaluate(() => window.Reveal.getConfig().transition)).toBe('none');
  await expect(page.locator('.fragment')).toHaveCount(0);
  await page.keyboard.press('Space');
  await expect(page.locator('section.present')).toHaveAttribute('id', 'reference');
  await page.evaluate(() => window.Reveal.slide(7));
  await expect(page.locator('section.present')).toContainText('choose (sortSpec)');
  const colors = await page.locator('#review .shiki span[style]').evaluateAll(nodes => [...new Set(nodes.map(n => getComputedStyle(n).color))]);
  expect(colors.length, 'Lean keywords and identifiers should have distinct colors').toBeGreaterThan(1);
  expect(errors).toEqual([]);
});

for (const [route, frameCount] of [['/', 8], ['/?extended=1', 21]]) {
test(`${route}: all frames fit and keep laws below diagrams`, async ({ page }) => {
  const external = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:5174') && !request.url().startsWith('data:')) external.push(request.url());
  });
  await page.goto(route);
  await page.waitForFunction(() => window.Reveal?.isReady());
  const count = await page.locator('.slides > section').count();
  const frames = await page.locator('.slides > section').evaluateAll((slides) => [...new Set(slides.map((slide) => Number(slide.dataset.outlineFrame)))].sort((a, b) => a - b));
  expect(frames).toEqual(Array.from({ length: frameCount }, (_, index) => index + 1));
  let diagramTop;
  for (let index = 0; index < count; index++) {
    await page.evaluate((index) => { window.Reveal.configure({ autoAnimate: false }); window.Reveal.slide(index, 0, 999); }, index);
    const current = page.locator('section.present');
    await expect(current.locator('aside.notes')).not.toBeEmpty();
    const violations = await current.evaluate((slide) => {
      const bounds = slide.getBoundingClientRect();
      const problems = [];
      for (const node of slide.querySelectorAll('.content > *, h2, pre code')) {
        const rect = node.getBoundingClientRect();
        if (rect.bottom > bounds.bottom + 1 || rect.right > bounds.right + 1 || rect.left < bounds.left - 1) problems.push(`${node.className || node.tagName} exceeds slide`);
        if (node.scrollWidth > node.clientWidth + 2) problems.push(`${node.tagName} has horizontal overflow`);
      }
      for (const line of slide.querySelectorAll('line[marker-end]')) {
        const id = line.getAttribute('marker-end').slice(5, -1);
        if (document.getElementById(id)?.tagName.toLowerCase() !== 'marker') problems.push('missing arrowhead');
      }
      const diagram = slide.querySelector('.diagram');
      const law = slide.querySelector('.law');
      if (diagram && law && law.getBoundingClientRect().top < diagram.getBoundingClientRect().bottom - 1) problems.push('law overlaps diagram');
      return problems;
    });
    expect(violations, `slide ${index + 1}`).toEqual([]);
    if (await current.locator('.diagram').count()) {
      const box = await current.locator('.diagram').boundingBox();
      diagramTop ??= box.y;
      expect(Math.abs(box.y - diagramTop), 'diagrams should not shift between reveals').toBeLessThan(1);
    }
  }
  expect(external).toEqual([]);
});

}

test('presenter view opens with the script notes', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.Reveal?.isReady());
  const popupPromise = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const popup = await popupPromise;
  await expect(popup.getByText('We want stronger assurance', { exact: false })).toBeVisible({ timeout: 15000 });
  await popup.close();
});
