// XeeShield · shared, synchronous, per-document redaction.
// The browser build embeds this module verbatim. No I/O, global cache or telemetry.
export const MAX_BYTES = 512 * 1024;
export const MAX_TERMS = 24;
export const MAX_TERM_LENGTH = 120;
const MAX_CANDIDATES = 30000;
const MAX_LINES = 12000;
const encoder = new TextEncoder();

export class RedactionError extends Error {
  constructor(code) {
    super(code);
    this.name = 'RedactionError';
    this.code = code;
  }
}

// Normalize for matching only. Both digit sets map one UTF-16 unit to one unit.
function latinDigits(s) {
  return s.replace(/[٠-٩۰-۹]/gu, (d) => String(d.charCodeAt(0) & 15));
}

function isV6(value) {
  if (value.length > 45 || !value.includes(':')) return false;
  const parts = value.split('::');
  if (parts.length > 2) return false;
  let size = 0;
  for (const part of parts) {
    if (!part) continue;
    for (const group of part.split(':')) {
      if (!/^[0-9a-f]{1,4}$/i.test(group)) return false;
      size++;
    }
  }
  return parts.length === 2 ? size < 8 : size === 8;
}

// Avoid an unbounded search from each unmatched BEGIN marker.
function privateBlocks(s, add) {
  const markers = /-----(BEGIN|END) ((?:[A-Z0-9-]+ )*PRIVATE KEY(?: BLOCK)?)-----/g;
  let start = -1;
  let label;
  for (const m of s.matchAll(markers)) {
    if (m[1] === 'BEGIN' && start === -1) {
      start = m.index;
      label = m[2];
    } else if (m[1] === 'END' && start !== -1 && m[2] === label) {
      add(start, m.index + m[0].length, 'KEY');
      start = -1;
    }
  }
  if (start !== -1) add(start, s.length, 'KEY');
}

const secretName =
  /(?:^|[^a-z0-9])["']?(?:[a-z0-9]{1,32}[_-]){0,4}(?:pass(?:word|wd|phrase)?|pwd|secret(?:[_-]?key)?|api[_-]?key|access[_-]?key(?:[_-]?id)?|token|auth(?:orization)?|session(?:[_-]?id)?|jwt|credentials?|cookies?|user[_-]?password|private[_-]?key|client[_-]?secret|(?:access|refresh|auth|id|csrf|security)[_-]?token|signature|كلمة[ _-]?(?:المرور|السر)|رمز[ _-]?الدخول|مفتاح[ _-]?الوصول)(?:\\?["'])?[ \t]*[:=][ \t]*/gi;
const placeholder = /^\[(?:KEY|SECRET|EMAIL|IP|PHONE|USER|CUSTOM|COOKIE)_\d+\]$/;

function fields(s, add) {
  // Prefer over-masking an incomplete quote to exposing a tail of the value.
  const fields = new RegExp(secretName);
  let m;
  while ((m = fields.exec(s))) {
    let a = fields.lastIndex;
    // Keep common null comparisons useful when a stack trace includes code.
    if (m[0].endsWith('=') && /^={1,2}[ \t]+(?:null|undefined)\b/.test(s.slice(a, a + 48)))
      continue;
    const cookie = /cookies?(?:\\?["'])?[ \t]*[:=]/i.test(m[0]);
    const kind = cookie ? 'COOKIE' : 'SECRET';
    // Handle a second level of quoting in stringified JSON conservatively.
    if (s.startsWith('\\"', a) || s.startsWith("\\'", a)) {
      const nl = s.indexOf('\n', a);
      fields.lastIndex = nl < 0 ? s.length : nl;
      add(a, fields.lastIndex, kind);
      continue;
    }
    if (/auth(?:orization)?["']?[ \t]*[:=]/i.test(m[0])) {
      const scheme =
        /^(?:Bearer|Basic|Token|Digest|Negotiate|ApiKey|OAuth|Bot|AWS4-HMAC-SHA256)[ \t]+/i.exec(
          s.slice(a, a + 32),
        );
      if (scheme) {
        a += scheme[0].length;
        if (/^(?:Digest|AWS4)/i.test(scheme[0])) {
          const end = s.indexOf('\n', a);
          fields.lastIndex = end < 0 ? s.length : end;
          add(a, fields.lastIndex, 'SECRET');
          continue;
        }
      }
    }
    let end = a;
    const quote = s[a];
    if (quote === '"' || quote === "'") {
      a++;
      end = a;
      while (end < s.length && s[end] !== quote && s[end] !== '\n') {
        if (s[end] === '\\' && end + 1 < s.length && s[end + 1] !== '\n') end++;
        end++;
      }
      fields.lastIndex = end + (s[end] === quote ? 1 : 0);
    } else if (cookie) {
      const nl = s.indexOf('\n', a);
      end = nl < 0 ? s.length : nl;
      fields.lastIndex = end;
    } else if (
      /(?:pass(?:word|wd|phrase)?|pwd|كلمة[ _-]?(?:المرور|السر))["']?[ \t]*[:=]/i.test(m[0])
    ) {
      // Unquoted passphrases can include spaces. Keep a following structured
      // field when its name is identifiable, otherwise mask to the line end.
      const boundary =
        /[\r\n"']|(?<![ \t&,;])[ \t&,;]+(?=[\p{L}_][\p{L}\p{N}_.-]{0,63}[ \t]*[:=])/gu;
      boundary.lastIndex = a;
      end = boundary.exec(s)?.index ?? s.length;
      fields.lastIndex = end;
    } else {
      while (end < s.length && !/[\s&,;}"']/.test(s[end])) end++;
      fields.lastIndex = end;
    }
    if (!placeholder.test(s.slice(a, end))) add(a, end, kind);
  }
}

function builtIns(s, add) {
  privateBlocks(s, add);
  fields(s, add);
  // Only the named group is replaced. Boundaries and punctuation stay intact.
  function match(pattern, kind) {
    for (const m of s.matchAll(pattern)) {
      const [start, end] = m.indices.groups.value;
      if (!placeholder.test(m.groups.value)) add(start, end, kind);
    }
  }
  match(/\bbearer[ \t]+(?<value>[a-z0-9._~+/\-=]{4,})/dgi, 'SECRET');
  match(
    /(?:^|[ \t])--(?:password|passwd|token|api-key|secret)[ \t]+(?<value>"(?:\\.|[^"\\\n])*"|'[^'\n]*'|[^\s]+)/dgi,
    'SECRET',
  );
  match(/[?&](?:key|sig|code|authkey|apikey|sso|ticket)=(?<value>[^&\s#"']+)/dgi, 'SECRET');
  match(/\b[a-z][a-z0-9+.-]{0,25}:\/\/(?<value>[^\s/?#]+)@/dgi, 'SECRET');
  match(
    /(?<![\w-])(?<value>(?:gh[pousr]_|github_pat_|sk[-_]|rk_live_|xox[baprs]-|npm_|glpat-|pypi-|hf_|AIza)[a-zA-Z0-9_=-]{12,}|(?:AKIA|ASIA)[A-Z0-9]{16}|eyJ[a-zA-Z0-9_-]{5,}\.[\w-]{4,}\.[\w-]*)/dg,
    'SECRET',
  );
  match(
    /(?<![\p{L}\p{N}._%+!-])(?<value>[\p{L}\p{N}._%+!-][\p{L}\p{N}._%+'!-]{0,127}@(?:[\p{L}\p{N}-]{1,63}\.)+[\p{L}]{2,63})(?![\p{L}\p{N}-])/dgu,
    'EMAIL',
  );
  match(
    /(?:\/(?:Users|home)\/|[a-z]:[\\/]{1,2}Users[\\/]{1,2})(?<value>[^\\/\r\n"':<>]+?)(?=[\\/]|$)/dgim,
    'USER',
  );
  match(
    /(?<![\d.])(?<value>(?:(?:25[0-5]|2[0-4]\d|1\d\d|0?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|0?\d?\d))(?!\d|\.\d)/dg,
    'IP',
  );
  // Group maximal address-shaped runs. A trailing colon may introduce text.
  for (const m of s.matchAll(/[a-f0-9:]+/gi)) {
    const raw = m[0];
    if (raw.length < 3 || !raw.includes(':')) continue;
    const val = raw.endsWith(':') && !raw.endsWith('::') ? raw.slice(0, -1) : raw;
    if (isV6(val)) add(m.index, m.index + val.length, 'IP');
    else if (val.startsWith(':') && isV6(val.slice(1))) {
      // A compact field such as ip:2001:db8::1 has a separator before the IP.
      add(m.index + 1, m.index + val.length, 'IP');
    }
  }
  // International numbers with a leading '+', and Saudi mobile formats.
  match(
    /(?<!\d)(?<value>(?:(?:(?:\+|00)?966[ .-]?(?:\(0\)[ .-]?)?|0)5(?:[ .-]?\d){8}|\+[1-9](?:[ ()-]{0,3}\d){7,14}))(?!\d)/dg,
    'PHONE',
  );
}

function customMatches(s, terms, add) {
  for (const term of terms) {
    // Literal matching with overlaps, including the last 'a' of 'ababa' for 'aba'.
    let pos = 0;
    while ((pos = s.indexOf(term, pos)) >= 0) {
      add(pos, pos + term.length, 'CUSTOM');
      pos++;
    }
  }
}

function unify(ranges) {
  // Never discard the uncovered tail of an overlapping detection.
  ranges.sort((a, b) => a.a - b.a || b.b - a.b);
  const merged = [];
  for (const hit of ranges) {
    const last = merged.at(-1);
    if (!last || hit.a >= last.b) {
      merged.push(hit);
    } else if (hit.b > last.b) {
      last.b = hit.b;
    }
  }
  return merged;
}

/**
 * Returns redacted text, counts and output offsets. Never returns the lookup
 * table or matched source values. Unrecognized data may remain in text.
 */
export function redact(input, { terms = [] } = {}) {
  if (typeof input !== 'string') throw new RedactionError('input');
  if (input.length > MAX_BYTES || encoder.encode(input).length > MAX_BYTES)
    throw new RedactionError('size');
  if (input.includes('\0')) throw new RedactionError('binary');
  if (
    !Array.isArray(terms) ||
    terms.length > MAX_TERMS ||
    terms.some(
      (t) => typeof t !== 'string' || !t.trim() || t.length > MAX_TERM_LENGTH || /[\r\n]/.test(t),
    )
  )
    throw new RedactionError('term');

  const normalized = input.replace(/\r\n?/g, '\n');
  // Discard ANSI CSI escapes and common invisible direction/zero-width marks.
  const stripFormatting = (text) =>
    text.replace(
      /\x1b\[[0-?]*[ -/]*[@-~]|[\x01-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,
      '',
    );
  const source = stripFormatting(normalized);
  const exact = terms.map(stripFormatting);
  if (exact.some((t) => !t.trim())) throw new RedactionError('term');
  if (source.split('\n').length > MAX_LINES) throw new RedactionError('lines');
  const candidates = [];
  function add(a, b, kind) {
    if (a >= b) return;
    if (candidates.length >= MAX_CANDIDATES) throw new RedactionError('complexity');
    candidates.push({ a, b, kind });
  }
  builtIns(latinDigits(source), add);
  customMatches(source, new Set(exact), add);

  const taken = new Set(source.match(/\[[A-Z]+_\d+\]/g) || []);
  const aliases = new Map();
  const serial = {};
  const counts = {};
  const marks = [];
  let text = '';
  let from = 0;
  for (const { a, b, kind } of unify(candidates)) {
    const key = kind + '\n' + source.slice(a, b);
    let label = aliases.get(key);
    if (!label) {
      do {
        serial[kind] = (serial[kind] || 0) + 1;
        label = '[' + kind + '_' + serial[kind] + ']';
      } while (taken.has(label));
      aliases.set(key, label);
    }
    text += source.slice(from, a);
    const start = text.length;
    text += label;
    marks.push({ start, end: text.length, kind });
    counts[kind] = (counts[kind] || 0) + 1;
    from = b;
  }
  text += source.slice(from);
  return { text, marks, counts, unique: aliases.size, normalized: normalized !== source };
}

// Use a fence longer than any run in the data. Never interpolate outside it.
export function markdown(text) {
  let length = 3;
  for (const m of text.matchAll(/`+/g)) length = Math.max(length, m[0].length + 1);
  const fence = '`'.repeat(length);
  return fence + 'text\n' + text + (text.endsWith('\n') ? '' : '\n') + fence + '\n';
}
