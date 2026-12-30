import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const html = readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8').replace(
  /\r\n/g,
  '\n',
);

test('portable page has matching CSP hashes and no external assets', () => {
  const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  for (const kind of ['style', 'script']) {
    const body = html.match(new RegExp('<' + kind + '[^>]*>([\\s\\S]+?)</' + kind + '>'))[1];
    const hash = createHash('sha256').update(body).digest('base64');
    assert.ok(policy.includes(kind + "-src 'sha256-" + hash + "'"));
  }
  assert.match(policy, /default-src 'none'/);
  assert.match(policy, /connect-src 'none'/);
  assert.doesNotMatch(html, /(?:href|src)=["'](?:\/\/|https?:)|@import\s/i);
});

test('UI controls do not share IDs with icons', () => {
  const markup = html.split('<script')[0];
  const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const m of markup.matchAll(/<use href="#(.+?)"/g)) assert.ok(ids.includes(m[1]));
});

test('portable UI contains no HTML injection sink or storage API', () => {
  const script = html.split('<script type="module">')[1];
  assert.doesNotMatch(
    script,
    /\b(?:innerHTML|outerHTML|insertAdjacentHTML|localStorage|sessionStorage|eval|indexedDB|sendBeacon|XMLHttpRequest|WebSocket|fetch)\b/,
  );
});
