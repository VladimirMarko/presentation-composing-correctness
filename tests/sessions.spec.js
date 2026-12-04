import { test, expect } from '@playwright/test';

async function openProjection(presenter, id) {
  await presenter.getByLabel('Presentation', { exact: true }).selectOption(id);
  const opened = presenter.waitForEvent('popup');
  await presenter.getByRole('button', { name: 'Open presentation', exact: true }).click();
  const projection = await opened;
  await expect(presenter.locator('#status')).toBeHidden();
  await expect(presenter.locator('.notes-content')).not.toBeEmpty();
  return projection;
}

for (const id of ['ipa', 'walkthrough', 'early-draft']) {
  test(`${id}: clean links and direct refresh load the deck`, async ({ page }) => {
    await page.goto(`/${id}`);
    await page.waitForFunction(() => window.Reveal?.isReady());
    await expect(page).toHaveURL(new RegExp(`/${id}/`));
    await page.reload();
    await page.waitForFunction(() => window.Reveal?.isReady());
    await expect(page.locator('section.present aside.notes')).not.toBeEmpty();
  });
}

test('legacy presenter offers selection and opens a coupled projection', async ({ page }) => {
  await page.goto('/presenter.html');
  await expect(page).toHaveURL(/\/presenter\/$/);
  await expect(page.getByRole('button', { name: 'Open presentation', exact: true })).toBeDisabled();
  const projection = await openProjection(page, 'ipa');
  await expect(page).toHaveURL(/\/ipa\/presenter\/$/);
  await expect(projection).toHaveURL(/\/ipa\/(?:#.*)?$/);
  await page.locator('#next').click();
  await expect(projection.locator('section.present')).toHaveAttribute('id', 'review');
  await projection.keyboard.press('ArrowRight');
  await expect(page.locator('#position')).toHaveText('3 / 21');
  const windows = page.context().pages().length;
  await projection.keyboard.press('s');
  await expect.poll(() => page.context().pages().length).toBe(windows);
});

test('presenter-first pair reconnects after either window reloads and reopens a closed projection', async ({ page }) => {
  await page.goto('/ipa/presenter/');
  const projection = await openProjection(page, 'ipa');
  await page.reload();
  await expect(page.locator('#status')).toBeHidden();
  await page.locator('#next').click();
  await expect(projection.locator('section.present')).toHaveAttribute('id', 'review');
  // Reveal writes its bookmark asynchronously after the slide event.
  await expect(projection).toHaveURL(/#\/review$/);
  await projection.reload();
  await projection.waitForFunction(() => window.Reveal?.isReady());
  await expect(page.locator('#status')).toBeHidden();
  await expect(page.locator('#position')).toHaveText('2 / 21');
  await page.locator('#next').click();
  await expect(projection.locator('section.present')).toHaveAttribute('id', 'implementation');
  await projection.close();
  await expect(page.locator('#status')).toBeVisible();
  await expect(page.locator('#next')).toBeDisabled();
  await expect(page.locator('.notes-content')).toBeEmpty();
  await openProjection(page, 'ipa');
  await expect(page.locator('#position')).toHaveText('1 / 21');
});

test('switching decks updates the existing projection and resets the timer', async ({ page }) => {
  await page.goto('/walkthrough/');
  await page.waitForFunction(() => window.Reveal?.isReady());
  const opened = page.waitForEvent('popup');
  await page.keyboard.press('s');
  const presenter = await opened;
  await expect(presenter.locator('#status')).toBeHidden();
  await presenter.getByRole('button', { name: 'Start timer', exact: true }).click();
  await presenter.getByLabel('Presentation', { exact: true }).selectOption('ipa');
  await expect(page).toHaveURL(/\/ipa\/(?:#.*)?$/);
  await expect(presenter.locator('#position')).toHaveText('1 / 21');
  await expect(presenter.locator('#timer')).toHaveText('00:00');
  await expect(presenter.getByRole('button', { name: 'Start timer', exact: true })).toBeVisible();
  await expect(presenter).toHaveURL(/\/ipa\/presenter\/$/);
  await page.evaluate(() => window.Reveal.slide(6));
  const preview = presenter.locator('#current-slide .bubble-sort');
  await preview.getByRole('button', { name: 'Step', exact: true }).click();
  await expect(page.locator('.bubble-status')).toHaveText('3 ≥ 1: keep their order.');
  await expect(preview.locator('.bubble-status')).toHaveText('3 ≥ 1: keep their order.');
});

test('two presentation pairs keep their navigation and animation independent', async ({ page, context }) => {
  await page.goto('/ipa/presenter/');
  const first = await openProjection(page, 'ipa');
  const secondPresenter = await context.newPage();
  await secondPresenter.goto('/ipa/presenter/');
  const second = await openProjection(secondPresenter, 'ipa');
  await first.evaluate(() => window.Reveal.slide(6));
  await page.locator('#current-slide [data-bubble-action="step"]').click();
  await expect(first.locator('.bubble-status')).toHaveText('3 ≥ 1: keep their order.');
  await expect(secondPresenter.locator('#position')).toHaveText('1 / 21');
  await expect(second.locator('.bubble-pass')).toHaveText('Ready');
  await secondPresenter.locator('#next').click();
  await expect(secondPresenter.locator('#position')).toHaveText('2 / 21');
  await expect(page.locator('#position')).toHaveText('7 / 21');
});

test('presenter-first animation plays, pauses, and resets the single live simulation', async ({ page }) => {
  await page.goto('/ipa/presenter/');
  const projection = await openProjection(page, 'ipa');
  await projection.evaluate(() => window.Reveal.slide(6));
  await projection.clock.install();
  const preview = page.locator('#current-slide .bubble-sort');
  await preview.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(projection.locator('.bubble-status')).toHaveText('3 ≥ 1: keep their order.');
  await projection.clock.runFor(750);
  await expect(preview.locator('.bubble-status')).toHaveText('1 < 3: swap these neighbors.');
  await preview.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(projection.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  const paused = await projection.locator('.bubble-status').textContent();
  await projection.clock.fastForward(3000);
  await expect(projection.locator('.bubble-status')).toHaveText(paused);
  await preview.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(projection.locator('.bubble-pass')).toHaveText('Ready');
  await expect(preview.locator('.bubble-pass')).toHaveText('Ready');
});

test('blocked projection popup leaves a usable retry control', async ({ page }) => {
  await page.addInitScript(() => { window.open = () => null; });
  await page.goto('/ipa/presenter/');
  await page.getByRole('button', { name: 'Open presentation', exact: true }).click();
  await expect(page.locator('#status')).toContainText('Allow popups');
  await expect(page.getByRole('button', { name: 'Open presentation', exact: true })).toBeEnabled();
  await expect(page.locator('#next')).toBeDisabled();
});

test('S opens a distinct presenter for each projection and reuses its own window', async ({ page, context }) => {
  const other = await context.newPage();
  const presenters = [];
  for (const projection of [page, other]) {
    await projection.goto('/walkthrough/');
    await projection.waitForFunction(() => window.Reveal?.isReady());
    const opened = projection.waitForEvent('popup');
    await projection.keyboard.press('s');
    const presenter = await opened;
    await expect(presenter.locator('#status')).toBeHidden();
    presenters.push(presenter);
  }
  await presenters[0].locator('#next').click();
  await expect(page.locator('section.present')).toHaveAttribute('id', 'review');
  await expect(other.locator('section.present')).toHaveAttribute('id', 'introduction');
  await expect(presenters[1].locator('#position')).toHaveText('1 / 19');
  await page.keyboard.press('s');
  expect(context.pages()).toHaveLength(4);
});

async function delayModule(page, pattern) {
  let reached;
  let resume;
  const blocked = new Promise(resolve => { reached = resolve; });
  const released = new Promise(resolve => { resume = resolve; });
  await page.route(pattern, async route => {
    reached();
    await released;
    await route.continue();
  }, { times: 1 });
  return { blocked, resume };
}

async function openPresenter(projection) {
  await projection.goto('/walkthrough/');
  await projection.waitForFunction(() => window.presentationConnection?.role === 'projection');
  const opened = projection.waitForEvent('popup');
  await projection.keyboard.press('s');
  const presenter = await opened;
  await expect(presenter.locator('#status')).toBeHidden();
  return presenter;
}

test('presenter reload during projection loading recovers its original pair', async ({ page }) => {
  const presenter = await openPresenter(page);
  const delayed = await delayModule(page, '**/src/main.js*');
  const reloaded = page.reload();
  try {
    await delayed.blocked;
    await presenter.reload();
    await presenter.waitForFunction(() => window.presentationConnection?.role === 'presenter');
  } finally { delayed.resume(); }
  await reloaded;
  await expect(presenter.locator('#status')).toBeHidden();
  await presenter.locator('#next').click();
  await expect(page.locator('section.present')).toHaveAttribute('id', 'review');
});

test('S while presenter loads keeps the same presenter window', async ({ page, context }) => {
  const presenter = await openPresenter(page);
  const delayed = await delayModule(presenter, '**/src/presenter.js*');
  const reloaded = presenter.reload();
  try {
    await delayed.blocked;
    await page.keyboard.press('s');
  } finally { delayed.resume(); }
  await reloaded;
  await expect(presenter.locator('#status')).toBeHidden();
  expect(context.pages()).toHaveLength(2);
});

test('latest presentation selection wins while the projection loads', async ({ page }) => {
  const presenter = await openPresenter(page);
  const delayed = await delayModule(page, '**/src/main.js*');
  try {
    await presenter.getByLabel('Presentation', { exact: true }).selectOption('ipa');
    await delayed.blocked;
    await presenter.getByLabel('Presentation', { exact: true }).selectOption('early-draft');
  } finally { delayed.resume(); }
  await expect(presenter.locator('#position')).toHaveText('1 / 28');
  await expect(presenter.getByLabel('Presentation', { exact: true })).toHaveValue('early-draft');
  await expect(page).toHaveURL(/\/early-draft\//);
  await expect(presenter.locator('#status')).toBeHidden();
});
