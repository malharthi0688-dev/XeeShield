# Detection and privacy boundaries

XeeShield is a heuristic aid for a person reviewing diagnostic text. It does not certify that output is anonymous, valid JSON or safe to publish. Use invented data for testing, and share the minimum necessary information.

## What happens on one pass

1. Validate text and limits. Normalize CRLF/CR to LF. Remove common ANSI CSI sequences, control characters and some invisible direction/zero-width marks. This can change writing, especially in languages using joiners. Check the preview.
2. Match built-in rules against a temporary view where Arabic-Indic and Eastern Arabic-Indic digits map to ASCII. The output keeps unmatched original digits. Match custom literals against normalized text with case sensitivity.
3. Merge overlapping ranges to cover the entire union. A merged range counts once, attributed to the earliest match (longest first for equal starts). Adjacent ranges remain distinct.
4. Assign incremental labels by category and exact matched text. Skip existing labels when allocating new numbers. Repeats can reveal correlations. Labels do not provide global identity, consistency across edits, or cryptographic protection.
5. Return the resulting text, offsets into the output, and counts. Never return originals for the matched spans. Other parts of the text can still contain the same value if they lack a recognizable context.

| Label | Common matches | Limit to remember |
| --- | --- | --- |
| SECRET | Bearer credentials, selected token prefixes, assignment fields, selected URL parameters, database URL credentials | Unlabelled secrets, uncommon schemes, quoted nested structures and nonstandard separators may escape detection. A token-like value can be a false positive. |
| COOKIE | Cookie and Set-Cookie fields | A bare cookie header masks the rest of its line, possibly including useful text. |
| KEY | Recognized private key blocks | A missing end marker masks the remaining input. Split or differently encoded keys may be missed. |
| EMAIL | Common email forms including Unicode letters | Unusual local parts and encoded addresses may be missed or partially masked. |
| IP | IPv4 and common hexadecimal IPv6 forms | Version numbers can look like IP addresses. Unusual notation, IPv6 interface suffixes and hostnames may remain. |
| PHONE | Saudi mobile and common international forms starting with + | Not a worldwide phone parser. Spaced identifiers may resemble phone numbers. |
| USER | User segment of common macOS, Linux and Windows home paths | Other directories, project names and path formats can identify people. |
| CUSTOM | Exact literal occurrences, including overlaps and substrings | No fuzzy search or case folding. A short term can obscure a large amount of text. |

## Limits and failure behavior

- One plain UTF-8 input up to 524,288 bytes and 12,000 lines, including a trailing empty line. No PDFs, images, binary data or archives. The file reader rejects malformed UTF-8 and null bytes.
- Up to 24 custom terms, each 1–120 UTF-16 code units, one line each. Browser and library support these. The CLI uses built-in rules.
- More than 30,000 candidate spans prevents output. Large files may be slow on mobile. Split long logs locally. Re-check labels and any sensitive values crossing split points.
- Checks cover common formats, without decoding embedded payloads, inspecting external files or verifying any credential. Escaped, multiline, nested, truncated or adversarial inputs require special care. Unquoted fields with spaces or separators can be masked only in part. Structured input is processed as text. Do not execute or import the output as code, config or data.
- Markdown export chooses a backtick fence longer than any run in the output. Always preview the result in the target site, especially if pasting inside another Markdown block.
- **No known matches** means only that these rules found nothing. Always review the entire preview.

## Threat model

The standalone app has no remote assets, network API, saved preferences or log database. Content Security Policy restricts inline code by hash and forbids network connections. The page renders input as text. A malicious copy of the app could change its own policy. Check the source and asset before trusting it. Loading a hosted page still contacts its host. For sensitive data, open a verified local file offline in a trusted browser profile.

Custom terms are visible when managing them. They remain active across edits and new files until removed, cleared or a sample is loaded. The clear button resets the editors and terms. It does not securely wipe device memory, the system clipboard, synced clipboards, files, OS backups, terminal scrollback, browser restore data or extension activity. The original remains visible in the input. Never share a screenshot of the workspace containing confidential data.

If a credential has already been exposed, revoke or rotate it and follow your incident response process.
