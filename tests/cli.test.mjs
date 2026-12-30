import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const cli = fileURLToPath(new URL('../src/cli.mjs', import.meta.url));
const run = (input, ...args) =>
  spawnSync(process.execPath, [cli, ...args], { input, encoding: 'utf8' });
test('stdin to stdout with no file path required', () => {
  const r = run('api_key=dummy');
  assert.equal(r.status, 0);
  assert.equal(r.stdout, 'api_key=[SECRET_1]');
  assert.equal(r.stderr, '');
});
test('Markdown wraps sanitized output only', () => {
  const r = run('ip=192.0.2.1', '--markdown');
  assert.equal(r.stdout, '```text\nip=[IP_1]\n```\n');
});
test('check mode reports counts only', () => {
  const r = run('name=SecretName token=dummy', '--check');
  assert.equal(r.status, 1);
  assert.deepEqual(JSON.parse(r.stdout), { matches: 1, counts: { SECRET: 1 }, normalized: false });
  assert.equal(r.stderr, '');
  assert.equal(run('status=200', '--check').status, 0);
});
test('invalid flags, binary, oversized or malformed UTF-8 produce no partial output', () => {
  for (const r of [
    run('secret', '--oops'),
    run('secret\0'),
    run('secret' + 'a'.repeat(524288)),
    run(Buffer.from([255, 250])),
  ]) {
    assert.equal(r.status, 2);
    assert.equal(r.stdout, '');
    assert.ok(!r.stderr.includes('secret'));
  }
});
