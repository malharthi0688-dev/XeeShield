#!/usr/bin/env node
import { redact, markdown, MAX_BYTES, RedactionError } from './redact.mjs';

const args = process.argv.slice(2);
const usage = 'Usage: node src/cli.mjs [--markdown | --check] < input.txt\n';
async function readInput(stream) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of stream) {
    bytes += chunk.length;
    if (bytes > MAX_BYTES) throw new RedactionError('size');
    chunks.push(chunk);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
}

if (args.length > 1 || (args.length && !['--check', '--markdown', '--help'].includes(args[0]))) {
  process.stderr.write(usage);
  process.exitCode = 2;
} else if (args[0] === '--help') {
  process.stdout.write(
    usage + 'Review before sharing. --check prints counts only (exit 1 if matches, 2 if error).\n',
  );
} else {
  try {
    const result = redact(await readInput(process.stdin));
    if (args[0] === '--check') {
      process.stdout.write(
        JSON.stringify({
          matches: result.marks.length,
          counts: result.counts,
          normalized: result.normalized,
        }) + '\n',
      );
      if (result.marks.length) process.exitCode = 1;
    } else {
      process.stdout.write(args[0] === '--markdown' ? markdown(result.text) : result.text);
    }
  } catch (e) {
    const reason = e instanceof RedactionError ? e.code : 'read or UTF-8 error';
    process.stderr.write('XeeShield stopped (' + reason + '). No report generated.\n');
    process.exitCode = 2;
  }
}
