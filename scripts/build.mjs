import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const file = (path) => new URL('../' + path, import.meta.url);
const read = (path) => readFileSync(file(path), 'utf8').replace(/\r\n/g, '\n');
const digest = (str) => 'sha256-' + createHash('sha256').update(str).digest('base64');
const engine = read('src/redact.mjs');
const demo = ['demo', 'rtl'].map((name) => read('examples/' + name + '.txt').trimEnd());
const css = read('src/style.css');
const js = engine + '\nconst DEMO = ' + JSON.stringify(demo) + ';\n' + read('src/app.mjs');
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw Error('Unexpected closing tag');
const html = read('src/index.html')
  .replace('%%CSS_HASH%%', digest(css))
  .replace('%%JS_HASH%%', digest(js))
  .replace('%%CSS%%', () => css)
  .replace('%%JS%%', () => js)
  .replaceAll('%%VERSION%%', JSON.parse(read('package.json')).version);
const path = 'docs/index.html';
if (process.argv.includes('--check')) {
  if (read(path) !== html) {
    console.error('Stale docs/index.html. Run npm run build.');
    process.exitCode = 1;
  } else console.log('Portable build matches source.');
} else {
  writeFileSync(file(path), html);
  console.log('Built docs/index.html');
}
