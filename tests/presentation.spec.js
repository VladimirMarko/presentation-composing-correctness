import { test, expect } from '@playwright/test';

test('the main deck advances without animation and keeps speech off the projector', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?version=walkthrough');
  await page.waitForFunction(() => window.Reveal?.isReady());
  await expect(page.locator('section.present')).toHaveAttribute('id', 'introduction');
  await expect(page.locator('#introduction aside.notes')).not.toBeVisible();
  expect(await page.evaluate(() => window.Reveal.getConfig().autoAnimate)).toBe(false);
  expect(await page.evaluate(() => window.Reveal.getConfig().transition)).toBe('none');
  await expect(page.locator('.fragment')).toHaveCount(0);
  await page.keyboard.press('Space');
  await expect(page.locator('section.present')).toHaveAttribute('id', 'review');
  await page.evaluate(() => window.Reveal.slide(16));
  await expect(page.locator('section.present')).toContainText('compose (maybeHeadSquare) (sortSquare (key))');
  const colors = await page.locator('#implementation .shiki span[style]').evaluateAll(nodes => [...new Set(nodes.map(n => getComputedStyle(n).color))]);
  expect(colors.length, 'Lean keywords and identifiers should have distinct colors').toBeGreaterThan(1);
  await page.evaluate(() => window.Reveal.slide(18));
  await expect(page.locator('section.present')).toHaveAttribute('id', 'conclusion');
  await expect(page.locator('section.present')).toContainText('Compose small squares');
  expect(errors).toEqual([]);
});

for (const [route, frameCount] of [['/?version=walkthrough', 19], ['/?version=ipa', 21], ['/?version=early-draft', 21], ['/?extended=1', 21]]) {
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
      for (const node of slide.querySelectorAll('.content > *, .component-squares > *, .record-example > *, .record-example .diagram, .record-example .math, h2, pre code')) {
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
    if (await current.locator('.content > .diagram').count()) {
      const box = await current.locator('.diagram').boundingBox();
      diagramTop ??= box.y;
      expect(Math.abs(box.y - diagramTop), 'diagrams should not shift between reveals').toBeLessThan(1);
    }
  }
  expect(external).toEqual([]);
});

}

test('presenter view opens with the script notes', async ({ page }) => {
  await page.goto('/?version=walkthrough');
  await page.waitForFunction(() => window.Reveal?.isReady());
  const popupPromise = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const popup = await popupPromise;
  await expect(popup.getByText('We want stronger assurance', { exact: false })).toBeVisible({ timeout: 15000 });
  await popup.close();
});

test('presenter notes follow navigation in the main window', async ({ page }) => {
  await page.goto('/?version=walkthrough');
  await page.waitForFunction(() => window.Reveal?.isReady());
  const opened = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const presenter = await opened;
  await expect(presenter.getByText('We want stronger assurance', { exact: false })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(presenter.getByText('Correct with respect to what?', { exact: false })).toBeVisible({ timeout: 3000 });
});

test('presenter slide navigation updates the main window and notes', async ({ page }) => {
  await page.goto('/?version=walkthrough');
  await page.waitForFunction(() => window.Reveal?.isReady());
  const opened = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const presenter = await opened;
  await expect(presenter.getByText('We want stronger assurance', { exact: false })).toBeVisible();
  await presenter.locator('#current-slide').click();
  await presenter.keyboard.press('ArrowRight');
  await expect(page.locator('section.present')).toHaveAttribute('id', 'review', {timeout:3000});
  await expect(presenter.getByText('Correct with respect to what?', { exact: false })).toBeVisible();
});

test('an open presenter reconnects after the deck reloads', async ({ page }) => {
  await page.goto('/?version=walkthrough');
  await page.waitForFunction(() => window.Reveal?.isReady());
  const opened = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const presenter = await opened;
  await expect(presenter.getByText('We want stronger assurance', { exact: false })).toBeVisible();
  await page.reload();
  await page.waitForFunction(() => window.Reveal?.isReady());
  await page.keyboard.press('ArrowRight');
  await expect(presenter.getByText('Correct with respect to what?', { exact: false })).toBeVisible({timeout:3000});
});

test('presenter timer waits for Start and has an explicit close control', async ({ page }) => {
  await page.goto('/?version=walkthrough');
  await page.waitForFunction(() => window.Reveal?.isReady());
  const opened = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const presenter = await opened;
  await expect(presenter.getByRole('button', {name:'Start timer', exact:true})).toBeVisible();
  await expect(presenter.getByRole('button', {name:'Close presenter', exact:true})).toBeVisible();
  await presenter.clock.install();
  await presenter.clock.fastForward(5000);
  await expect(presenter.locator('#timer')).toHaveText('00:00');
  await presenter.getByRole('button', {name:'Start timer', exact:true}).click();
  await presenter.clock.fastForward(3000);
  await expect(presenter.locator('#timer')).toHaveText('00:03');
  await presenter.getByRole('button', {name:'Pause timer', exact:true}).click();
  await presenter.clock.fastForward(5000);
  await expect(presenter.locator('#timer')).toHaveText('00:03');
  await presenter.getByRole('button', {name:'Reset timer', exact:true}).click();
  await expect(presenter.locator('#timer')).toHaveText('00:00');
  await presenter.getByRole('button', {name:'Hide previews', exact:true}).click();
  await expect(presenter.locator('#previews')).not.toBeVisible();
  await presenter.keyboard.press('ArrowRight');
  await expect(presenter.locator('.notes-content')).toContainText('Correct with respect to what?');
  await presenter.getByRole('button', {name:'Show previews', exact:true}).click();
  await expect(presenter.locator('#upcoming-slide h2')).toHaveText('An optimized sorting function?');
  const closed = presenter.waitForEvent('close');
  await presenter.getByRole('button', {name:'Close presenter', exact:true}).click();
  await closed;
});

 test('presenter previews the next fragment and handles the last slide', async ({ page }) => {
  await page.goto('/?extended=1');
  await page.waitForFunction(() => window.Reveal?.isReady());
  const opened = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const presenter = await opened;
  await expect(presenter.locator('#current-slide .opening .fragment')).not.toBeVisible();
  await expect(presenter.locator('#upcoming-slide .opening .fragment')).toBeVisible();
  await presenter.keyboard.press('ArrowRight');
  await expect(presenter.locator('#current-slide .opening .fragment')).toBeVisible();
  await page.evaluate(() => window.Reveal.slide(window.Reveal.getTotalSlides() - 1, 0, 999));
  await expect(presenter.getByRole('button', {name:'Next', exact:true})).toBeDisabled();
  await expect(presenter.locator('#upcoming-slide .slides')).toBeEmpty();
});

test('both presenter previews fit beside the notes without horizontal overflow', async ({ page }) => {
  await page.goto('/?version=walkthrough');
  await page.waitForFunction(() => window.Reveal?.isReady());
  const opened = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const presenter = await opened;
  await presenter.setViewportSize({width:1200,height:850});
  await expect(presenter.locator('#current-slide h2')).toBeVisible();
  const fits = await presenter.evaluate(() => {
    const within = node => node.getBoundingClientRect().right <= innerWidth + 1;
    return within(document.querySelector('#current-slide')) && within(document.querySelector('#upcoming-slide')) && document.body.scrollWidth <= innerWidth;
  });
  expect(fits).toBe(true);
});

test('named versions preserve Walkthrough and give IPA its own ending and notes', async ({ page }) => {
  await page.goto('/?version=walkthrough');
  await page.waitForFunction(() => window.Reveal?.isReady());
  await expect(page).toHaveTitle('Correctness that composes · Walkthrough');
  await expect(page.locator('#reflection')).toHaveCount(0);
  await page.goto('/?version=ipa');
  await page.waitForFunction(() => window.Reveal?.isReady());
  await expect(page).toHaveTitle('Correctness that composes · IPA');
  await expect(page.locator('#introduction .content')).toContainText('which obligations remain');
  await page.evaluate(() => window.Reveal.slide(8));
  await expect(page.locator('section.present')).toHaveAttribute('id', 'proof');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('section.present')).toHaveAttribute('id', 'reference-limits');
  await expect(page.locator('section.present')).toContainText('customSort_agrees');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('section.present')).toHaveAttribute('id', 'contract');
  const opened = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const presenter = await opened;
  await page.evaluate(() => window.Reveal.slide(20));
  await expect(page.locator('section.present')).toHaveAttribute('id', 'reflection');
  await expect(presenter.locator('.notes-content')).toContainText('The sorting proof and the existence');
  await expect(presenter.getByRole('button', {name:'Next', exact:true})).toBeDisabled();
  await presenter.close();
});

for (const route of ['/', '/?version=', '/?version=unknown']) {
  test(`${route}: offers presentation versions without starting a deck`, async ({ page }) => {
    await page.goto(route);
    const picker = page.getByRole('navigation', { name: 'Presentation versions' });
    await expect(picker).toBeVisible();
    await expect(picker.getByRole('link')).toHaveCount(3);
    expect(await page.evaluate(() => window.Reveal)).toBeUndefined();
    for (const [name, version, count] of [
      ['Walkthrough', 'walkthrough', 19], ['IPA', 'ipa', 21], ['Early draft', 'early-draft', 28],
    ]) {
      await picker.getByRole('link', { name, exact: true }).click();
      await page.waitForFunction(() => window.Reveal?.isReady());
      await expect(page).toHaveTitle(`Correctness that composes · ${name}`);
      expect(new URL(page.url()).searchParams.get('version')).toBe(version);
      await expect(page.locator('.slides > section')).toHaveCount(count);
      await page.goBack();
      await expect(picker).toBeVisible();
    }
  });
}

test('the version picker fits a narrow screen and supports keyboard selection', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  await expect(page.getByRole('navigation')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Walkthrough', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.Reveal?.isReady());
  await expect(page).toHaveTitle('Correctness that composes · Walkthrough');
});
