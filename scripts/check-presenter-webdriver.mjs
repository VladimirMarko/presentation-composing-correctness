import assert from 'node:assert/strict';

// Use a fresh WebDriver profile, never the presenter's normal browser profile.
const endpoint = process.env.WEBDRIVER_URL ?? 'http://127.0.0.1:4444';
const url = process.env.DECK_URL ?? 'http://127.0.0.1:5173/?version=walkthrough';
if (!process.env.FIREFOX_BINARY) throw new Error('Set FIREFOX_BINARY to the real Firefox/LibreWolf executable (not a shell wrapper)');
async function request(path, method = 'GET', body) {
  const response = await fetch(endpoint + path, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const { value } = await response.json();
  if (value?.error) throw new Error(value.message);
  return value;
}
const session = await request('/session', 'POST', { capabilities: { alwaysMatch: {
  browserName: 'firefox', 'moz:firefoxOptions': { binary: process.env.FIREFOX_BINARY, args: ['--headless'] },
} } });
const call = (path, method, body) => request(`/session/${session.sessionId}${path}`, method, body);
const evaluate = script => call('/execute/sync', 'POST', { script, args: [] });
const wait = async script => {
  const limit = Date.now() + 10000;
  do {
    if (await evaluate(script)) return;
    await new Promise(resolve => setTimeout(resolve, 100));
  } while (Date.now() < limit);
  throw new Error(`Timed out: ${script}`);
};
const key = value => call('/actions', 'POST', { actions: [{ type: 'key', id: 'keyboard', actions: [{ type: 'keyDown', value }, { type: 'keyUp', value }] }] });
const click = async selector => {
  const element = await call('/element', 'POST', { using: 'css selector', value: selector });
  return call(`/element/${element['element-6066-11e4-a52e-4f735466cecf']}/click`, 'POST', {});
};
try {
  await call('/url', 'POST', { url });
  await wait('return !!window.Reveal?.isReady()');
  const main = await call('/window');
  const start = performance.now();
  await key('s');
  let presenter;
  for (let i = 0; i < 50 && !presenter; i++) {
    presenter = (await call('/window/handles')).find(handle => handle !== main);
    if (!presenter) await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(presenter, 'S opens presenter');
  await call('/window', 'POST', { handle: presenter });
  await wait("return !!document.querySelector('.notes-content')?.textContent.includes('We want stronger assurance')");
  console.log(`Presenter ready: ${Math.round(performance.now() - start)} ms`);
  assert.equal(await evaluate('return document.querySelectorAll("iframe").length'), 0);
  await new Promise(resolve => setTimeout(resolve, 1200));
  assert.equal(await evaluate('return document.querySelector("#timer").textContent'), '00:00');
  await click('#current-slide');
  await key('\uE014'); // ArrowRight, while focused in the current preview.
  await wait("return document.querySelector('.notes-content').textContent.includes('Correct with respect to what?')");
  assert.equal(await evaluate('return document.querySelector("#upcoming-slide h2").textContent'), 'An optimized sorting function?');
  await call('/window', 'POST', { handle: main });
  assert.equal(await evaluate('return window.Reveal.getIndices().h'), 1);
  await key('\uE014');
  await call('/window', 'POST', { handle: presenter });
  await wait("return document.querySelector('#current-slide h2').textContent === 'An optimized sorting function?'");
  await click('#toggle-previews');
  assert.equal(await evaluate('return document.querySelector("#previews").hidden'), true);
  await key('\uE012'); // ArrowLeft, with preview panel hidden.
  await wait("return document.querySelector('.notes-content').textContent.includes('Correct with respect to what?')");
  await click('#toggle-timer');
  await wait("return document.querySelector('#timer').textContent !== '00:00'");
  await click('#toggle-timer');
  const paused = await evaluate('return document.querySelector("#timer").textContent');
  await new Promise(resolve => setTimeout(resolve, 1200));
  assert.equal(await evaluate('return document.querySelector("#timer").textContent'), paused);
  await click('#reset-timer');
  assert.equal(await evaluate('return document.querySelector("#timer").textContent'), '00:00');
  await call('/window', 'POST', { handle: main });
  await call('/refresh', 'POST', {});
  await wait('return !!window.Reveal?.isReady()');
  await key('\uE014');
  await call('/window', 'POST', { handle: presenter });
  await wait("return document.querySelector('#current-slide h2').textContent === 'An optimized sorting function?'");
  await click('#close');
  let remaining;
  for (let i = 0; i < 30; i++) {
    remaining = await call('/window/handles');
    if (remaining.length === 1) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.deepEqual(remaining, [main]);
  console.log('LibreWolf/Firefox presenter navigation, previews, notes, reconnect, timer and close: passed');
} finally {
  await request(`/session/${session.sessionId}`, 'DELETE');
}
