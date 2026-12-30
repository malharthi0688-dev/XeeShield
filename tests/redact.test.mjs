import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { redact, markdown, MAX_BYTES, RedactionError } from '../src/redact.mjs';

const exact = [
  ['email aliases', 'a@b.co a@b.co A@b.co', '[EMAIL_1] [EMAIL_1] [EMAIL_2]'],
  ['subdomains', 'Cc: <sam+dev@sub.example.org>.', 'Cc: <[EMAIL_1]>.'],
  ['international email', 'البريد سارة@مثال.اختبار', 'البريد [EMAIL_1]'],
  ['IPv4 port', 'client 192.0.2.127:3000', 'client [IP_1]:3000'],
  ['colon compressed IPv6', 'peer [2001:db8::a]:443', 'peer [[IP_1]]:443'],
  ['loopback', 'addr=::1', 'addr=[IP_1]'],
  ['IPv6 full', 'addr=2001:0db8:0000:0000:0000:0000:0000:0001', 'addr=[IP_1]'],
  ['IPv4 invalid octet', '256.256.256.256', '256.256.256.256'],
  ['Eastern digits', 'ip=١٩٢.٠.٢.٢', 'ip=[IP_1]'],
  ['Saudi mobile', 'contact 050 000 0000', 'contact [PHONE_1]'],
  ['Arabic mobile', 'مكالمة ٠٥٠٠٠٠٠٠٠٠', 'مكالمة [PHONE_1]'],
  ['Persian mobile', 'رسالة ۰۵۰۰۰۰۰۰۰۰', 'رسالة [PHONE_1]'],
  ['international mobile', 'call +966-50-000-0000', 'call [PHONE_1]'],
  ['US format', 'call +1 (202) 555-0101 today', 'call [PHONE_1] today'],
  ['Arabic password', 'كلمة المرور: "مثال وهمي"', 'كلمة المرور: "[SECRET_1]"'],
  ['Arabic access key', 'مفتاح الوصول=تجريبي', 'مفتاح الوصول=[SECRET_1]'],
  ['access token', 'access_token=only-a-demo&b=2', 'access_token=[SECRET_1]&b=2'],
  ['mixed case', 'X-Api-Key: test123', 'X-Api-Key: [SECRET_1]'],
  ['camel case', 'refreshToken=abcd', 'refreshToken=[SECRET_1]'],
  ['double quotes', '{"password":"a b,c", "age":5}', '{"password":"[SECRET_1]", "age":5}'],
  ['single quotes', "secret = 'demo value' status=2", "secret = '[SECRET_1]' status=2"],
  [
    'escaped quotes',
    String.raw`{"token":"test\"x,y z","code":1}`,
    '{"token":"[SECRET_1]","code":1}',
  ],
  ['broken quotes', 'pwd="abc xyz\nok', 'pwd="[SECRET_1]\nok'],
  ['empty value', 'pwd= token=\n', 'pwd= [SECRET_1]\n'],
  ['two fields', 'pwd=x,token=y', 'pwd=[SECRET_1],token=[SECRET_2]'],
  ['bearer header', 'Authorization: Bearer demo-123.456==', 'Authorization: Bearer [SECRET_1]'],
  ['basic credentials', 'Authorization: Basic ZXhhbXBsZQ==', 'Authorization: Basic [SECRET_1]'],
  ['header casing', 'authorization: ApiKey example', 'authorization: ApiKey [SECRET_1]'],
  ['cookie header', 'Set-Cookie: id=demo; Path=/; HttpOnly\nok', 'Set-Cookie: [COOKIE_1]\nok'],
  ['JSON cookie', '{"cookie":"sid=xx; theme=b","ok":1}', '{"cookie":"[COOKIE_1]","ok":1}'],
  ['global token', 'Bearer example-token', 'Bearer [SECRET_1]'],
  ['URI', 'redis://:demo@localhost:6379/1', 'redis://[SECRET_1]@localhost:6379/1'],
  [
    'query string',
    '/callback?code=demo&id=7&key=q',
    '/callback?code=[SECRET_1]&id=7&key=[SECRET_2]',
  ],
  [
    'Windows user path',
    String.raw`C:\Users\Lab Name\src\a.js:13`,
    String.raw`C:\Users\[USER_1]\src\a.js:13`,
  ],
  ['Unix user path', 'in /home/ليلى/test.py:12', 'in /home/[USER_1]/test.py:12'],
  ['macOS user path', 'at /Users/Demo/Test.swift:10', 'at /Users/[USER_1]/Test.swift:10'],
  [
    'PEM block',
    'start\n-----BEGIN RSA PRIVATE KEY-----\nnot-a-key\n-----END RSA PRIVATE KEY-----\nend',
    'start\n[KEY_1]\nend',
  ],
  ['PEM partial', '-----BEGIN PRIVATE KEY-----\nexample\n', '[KEY_1]'],
  ['adjacent flags', 'run --token demo --verbose', 'run --token [SECRET_1] --verbose'],
  [
    'CLI password with spaces',
    'run --password "demo text" --log',
    'run --password [SECRET_1] --log',
  ],
  ['ANSI color', '\x1b[31mto\x1b[0mken=demo', 'token=[SECRET_1]'],
  ['direction marks', 'pass\u202eword=demo', 'password=[SECRET_1]'],
  ['alias reservation', '[IP_1] 192.0.2.2 [IP_3] 192.0.2.3', '[IP_1] [IP_2] [IP_3] [IP_4]'],
  [
    'harmless execution trace',
    '2026-01-15 08:53:12 500 app.js:93 v1.2.3',
    '2026-01-15 08:53:12 500 app.js:93 v1.2.3',
  ],
  ['preserve line breaks', 'abc\r\nxyz\rend', 'abc\nxyz\nend'],
  ['empty input', '', ''],
];
for (const [name, raw, expected] of exact) {
  test(name, () => assert.equal(redact(raw).text, expected));
}

test('recognizes typical token shapes in synthetic data', () => {
  for (const prefix of [
    'ghp_',
    'sk-proj-',
    'hf_',
    'github_pat_',
    'glpat-',
    'xoxb-',
    'npm_',
    'pypi-',
    'AIza',
    'rk_live_',
  ]) {
    assert.equal(redact(prefix + 'SYNTHETICDEMOONLY').text, '[SECRET_1]');
  }
  assert.equal(redact('AKIA' + 'X'.repeat(16)).text, '[SECRET_1]');
  assert.equal(redact('eyJfake00.payload0.dummy').text, '[SECRET_1]');
});

test('nested JSON is masked conservatively', () => {
  assert.ok(
    !redact(JSON.stringify({ body: JSON.stringify({ password: 'example-value' }) })).text.includes(
      'example-value',
    ),
  );
});
test('markup remains data, masked values never appear in metadata', () => {
  const src = '<img src=x onerror=test()> team@example.com';
  const result = redact(src);
  assert.equal(result.text, '<img src=x onerror=test()> [EMAIL_1]');
  assert.equal(JSON.stringify(result).includes('team@'), false);
});
test('same secret gets the same alias across fields, maps reset per document', () => {
  assert.equal(
    redact('api_key=one token=two secret=one').text,
    'api_key=[SECRET_1] token=[SECRET_2] secret=[SECRET_1]',
  );
  assert.equal(redact('token=two').text, 'token=[SECRET_1]');
});
test('ranges are ordered, in bounds, and point at aliases even with emoji', () => {
  const result = redact('🔖 ali@example.org 🧪 x@b.org 192.0.2.33 ali@example.org');
  assert.deepEqual(result.counts, { EMAIL: 3, IP: 1 });
  assert.equal(result.unique, 3);
  let end = 0;
  for (const mark of result.marks) {
    assert.ok(end <= mark.start && mark.end <= result.text.length);
    assert.ok(result.text.slice(mark.start, mark.end).startsWith('[' + mark.kind + '_'));
    end = mark.end;
  }
});
test('custom matches are literal and case-sensitive', () => {
  assert.equal(
    redact('team.* teamabc team.* Team.*', { terms: ['team.*'] }).text,
    '[CUSTOM_1] teamabc [CUSTOM_1] Team.*',
  );
});
test('overlap masks the union of ranges', () => {
  assert.equal(redact('ababa', { terms: ['aba'] }).text, '[CUSTOM_1]');
  assert.equal(redact('abcdefg', { terms: ['abc', 'cde', 'efg'] }).text, '[CUSTOM_1]');
  assert.equal(redact('a@example.com extra', { terms: ['com extra'] }).text, '[EMAIL_1]');
});
test('adjacent matches stay distinct', () => {
  assert.equal(redact('abc123', { terms: ['abc', '123'] }).text, '[CUSTOM_1][CUSTOM_2]');
});
test('literal normalization agrees with source normalization', () => {
  assert.equal(redact('abc\u200bxyz', { terms: ['abc\u200bxyz'] }).text, '[CUSTOM_1]');
});
test('custom term limits are enforced', () => {
  for (const terms of [
    null,
    ['a\nb'],
    [12],
    ['\u200b'],
    [' '],
    ['x'.repeat(121)],
    Array(25).fill('a'),
  ]) {
    assert.throws(() => redact('demo', { terms }), { code: 'term' });
  }
});
test('Markdown fences remain intact around code snippets', () => {
  const raw = 'ok\n````\n# Title\n```\n';
  assert.equal(markdown(raw), '`````text\n' + raw + '`````\n');
  assert.equal(markdown('ok'), '```text\nok\n```\n');
});
test('both bundled samples are stable when run twice', () => {
  for (const name of ['demo', 'rtl']) {
    const input = readFileSync(new URL('../examples/' + name + '.txt', import.meta.url), 'utf8');
    const result = redact(input);
    assert.equal(result.marks.length, 6);
    assert.equal(redact(result.text).text, result.text);
  }
});
test('bounds, invalid types and null bytes fail without returning original text', () => {
  for (const [raw, code] of [
    [{}, 'input'],
    ['a\0b', 'binary'],
    ['a'.repeat(MAX_BYTES + 1), 'size'],
    ['م'.repeat(MAX_BYTES / 2 + 1), 'size'],
    ['\n'.repeat(12000), 'lines'],
  ]) {
    assert.throws(
      () => redact(raw),
      (e) => e instanceof RedactionError && e.code === code && e.message === code,
    );
  }
});
test('excessive matches stop processing', () => {
  assert.throws(() => redact('x'.repeat(30001), { terms: ['x'] }), { code: 'complexity' });
});
test('long non-matching data at byte limit', () => {
  const data = 'a_'.repeat(MAX_BYTES / 2);
  assert.equal(redact(data).text, data);
});
test('repeatable input variations preserve nonsecret status codes', () => {
  for (let i = 0; i < 200; i++) {
    const seed = 'SYNTHETIC_' + i + '_DUMMY';
    const raw =
      'status=409 ' +
      ['token=', 'api_key: ', 'clientSecret=', 'password='][i % 4] +
      seed +
      ' retry=1';
    const result = redact(raw);
    assert.ok(!JSON.stringify(result).includes(seed));
    assert.ok(result.text.startsWith('status=409 ') && result.text.endsWith(' retry=1'));
  }
});

test('an unquoted password with spaces does not expose the remaining words', () => {
  assert.equal(redact('password: two words status=409').text, 'password: [SECRET_1] status=409');
  assert.equal(redact('كلمة المرور = مجرد مثال وهمي').text, 'كلمة المرور = [SECRET_1]');
  assert.equal(redact('password=one word&next=yes').text, 'password=[SECRET_1]&next=yes');
});
test('IPv6 after a compact field separator', () => {
  assert.equal(redact('ip:2001:db8::a').text, 'ip:[IP_1]');
});
test('quotes around email remain balanced', () => {
  assert.equal(redact("email:'dev@example.org'").text, "email:'[EMAIL_1]'");
});
