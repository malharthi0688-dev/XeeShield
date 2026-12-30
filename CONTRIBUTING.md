# Contributing

A reproducible example helps more than a copy of a full log. Use invented values such as `demo@example.org`, `192.0.2.1` and `token=fictional`. Keep reports free of private data. See [SECURITY](SECURITY.md).

## Small changes welcome

- Add a missing log format and a nearby harmless example. Keep ordinary error codes, paths and line numbers readable where possible.
- Improve a confusing English or Arabic message. Test a narrow screen and both directions.
- Report a false positive by showing what diagnostic detail was lost.

## Source map

| File | Purpose |
| --- | --- |
| `src/redact.mjs` | Shared local rule engine and Markdown formatter |
| `src/cli.mjs` | stdin-only CLI and exit status |
| `src/index.html`, `src/style.css`, `src/app.mjs` | Web template, design and interactions |
| `examples/` | Synthetic examples embedded in the page |
| `scripts/build.mjs` | Deterministic single-file build with CSP hashes |
| `docs/index.html` | Generated file used by browsers and Pages |

## Check a patch

Use Node.js 20 or later. No npm dependency install is required. Edit the sources, add a focused test, then regenerate the portable page and run the checks.

```sh
npm run build
npm run verify
```

Review the diff. Commit both the source and `docs/index.html`. Explain which behavior changed and where detection can still fail. Changes should preserve the offline use case, avoid slow regex backtracking and never log, upload, persist or execute user input. Tests must never contain genuine credentials.

For the optional browser suite use Python 3 with Playwright and Chromium in a development environment.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser.py
```

Set `CHROMIUM_PATH` if using an existing local Chromium executable. The suite opens the file in an offline context, intercepts clipboard writes, checks exported contents, and verifies that the UI makes no HTTP(S) requests. Manual checks should include a real copy/paste into a text editor, theme switching, keyboard navigation, mobile file selection and visual review of both languages.

## Maintaining a release

Reproduce the problem with a safe example, create a failing regression case, implement the fix, test and update the limitations and changelog. Review contributions even when suggested by an assistant. Publish only the verified build. Document known limitations and credit the people who actually contributed.
