# XeeShield

**Share a useful error trace with less personal data.** Open one HTML file, paste a log and review the highlighted replacements. Works in English and Arabic, even offline.

[العربية](README.ar.md) · [Detection guide](LIMITATIONS.md) · [Contribute](CONTRIBUTING.md) · [Report a security issue](SECURITY.md)

## Try it in under a minute

1. Download [the standalone page](docs/index.html) using **Download raw file** on GitHub, or download the repository ZIP and open `docs/index.html`. Use a modern browser such as Chrome, Firefox or Safari with JavaScript enabled. No account, build step or API key is required.
2. Look at the included sign-in example. The same email and IP appear twice. **Next sample** shows Arabic data and a cookie. To start fresh, clear the input or paste over a sample.
3. Select an internal name in the original, choose **Mask selection**, then **Add**. This also masks repeats. Review the full result.
4. Use **Copy Markdown** to paste a fenced code block into an issue, **Copy result** for plain text, or the download icon for a text file. No issue is sent automatically.

A synthetic input:

```text
ERROR 401 user=dev@example.org ip=192.0.2.9:443
Authorization: Bearer example-token
at /Users/Demo/app/login.ts:42
retry user=dev@example.org
```

The result keeps the error, port, filename, line number and connection between the two attempts:

```text
ERROR 401 user=[EMAIL_1] ip=[IP_1]:443
Authorization: Bearer [SECRET_1]
at /Users/[USER_1]/app/login.ts:42
retry user=[EMAIL_1]
```

## Why this design?

- **One document, one set of labels.** Equal matches of the same type receive equal labels during a pass. The mapping stays in memory for that pass and is never exported.
- **Reviewable changes.** Colored spans identify what changed. A custom literal can cover details no pattern understands, such as a private project name.
- **No service required.** The downloadable file includes the rules, UI, icons and styles. A content security policy restricts scripts and styles by hash and blocks outgoing connections. There is no log history, analytics, remote AI call, or third-party runtime library.
- **Arabic support.** RTL controls, Arabic and Persian digits in phone and IP patterns, selected Arabic credential names, and LTR log panes for traces and code.
- **Same rules in the terminal.** Local checks, scripts and the UI use [one shared module](src/redact.mjs).

**Always review the result.** Unrecognized secrets, names and business information can remain. If credentials were exposed, revoke or rotate them. See [limits, examples and privacy boundaries](LIMITATIONS.md).

## Command line

Use Node.js 20 or later. From the unzipped repository, run:

```sh
node src/cli.mjs < examples/demo.txt
node src/cli.mjs --markdown < examples/rtl.txt
node src/cli.mjs --check < examples/demo.txt
```

The last command deliberately exits with status `1` for the sample. It prints **counts only**. Status `0` means no known match, `1` means a match, and `2` means processing failed. Plain text and Markdown modes exit with `0` after successful processing. Pipe input via stdin to avoid placing log contents in shell history. Never redirect output over the input file.

To use the engine in a local ES module:

```js
import { redact } from './src/redact.mjs';
const { text, counts } = redact('Atlas token=demo status=401', { terms: ['Atlas'] });
// text = "[CUSTOM_1] token=[SECRET_1] status=401"
```

## Verify and rebuild

No dependency installation is needed for the build or Node tests.

```sh
npm run verify
npm run build
```

`verify` runs the tests, compares the distributed HTML with a fresh in-memory build, and checks [30 synthetic examples](tests/cases.json) against their exact expected output. The cases include 20 examples that should change and 10 controls that should stay intact. They test specific behavior, not real-world detection rates. Run `npm run build` after editing the sources and commit the updated HTML. An [optional offline browser check](tests/browser.py) covers copying, downloads, invalid files, RTL layout and network requests. See [CONTRIBUTING](CONTRIBUTING.md).

## Add a privacy tip to your project

If you maintain a support forum or repository, link to a reviewed copy of the standalone file from your issue template. Example:

> Please remove credentials and identifying details from traces before posting. You can use XeeShield locally, add custom masks and review every line. Share only the smallest relevant excerpt.

Host the contents of `docs/` as static files if desired. The supported fragments are `#en` and `#ar`. Without one, the browser locale selects the initial language.

## License

[MIT](LICENSE). This project was developed with AI assistance. No affiliation with any model vendor or hosting provider is implied.
