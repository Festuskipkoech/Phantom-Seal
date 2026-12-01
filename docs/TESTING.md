# Testing

What the automated tests cover, what they do not, and a manual checklist to run before a release.

## Running the tests

```bash
npm test                                   # run everything once
npm run test:watch                         # re-run on every save
npx vitest run __tests__/formats.test.ts   # one file
npx vitest run --reporter=verbose          # list every test by name
```

Tests run in Node with [Vitest](https://vitest.dev), using Node's own Web Crypto, `File` and `Blob`, so no browser is needed.

> [!TIP]
> `vitest` is not installed as a global command, so typing `vitest run` on its own fails with "command not found". Use `npm test` or put `npx` in front.

If Vitest prints a warning about the config file using ES module syntax, it is harmless. Renaming `vitest.config.ts` to `vitest.config.mts` removes it.

## What is covered

At the time of writing there are 48 tests in 6 files.

| File | Tests | What it proves |
|---|---|---|
| `unicode.test.ts` | 8 | The four invisible characters are exactly U+200B, U+200C, U+200D and U+FEFF. Only those characters are ever produced. Every byte value from 0 to 255 survives a round trip. Visible text around a payload is ignored, and so are stray U+FEFF characters elsewhere in the text. Text without a payload returns nothing. `removeSeals` removes a seal and leaves a lone byte-order mark and ordinary joiners alone. |
| `roundtrip.test.ts` | 14 | The building blocks together: bytes to invisible characters and back; encrypt and decrypt; a wrong key and a tampered ciphertext both raise `DecryptionError`; the proof file exports and re-imports, and rejects bad JSON and files from other tools; sealing text leaves it visually identical; texts under 10 words are refused; clean text has no seal; sealing already-sealed text replaces the first seal; two full encrypt, hide, extract and decrypt round trips. |
| `formats.test.ts` | 13 | Each format on its own (`.txt`, `.docx`, `.pdf`): the hidden bytes come back exactly; a clean file returns nothing; text files keep their visible text; Word files under 10 words are refused; PDFs keep their existing keywords. Sealing an already-sealed file replaces the first seal in all three formats, and a Word file whose XML starts with a byte-order mark can still be read back. |
| `pipeline.test.ts` | 7 | The real `encodeDocument` and `decodeDocument` for text, Word and PDF files recover the company name; a proof file from a different seal fails; a file with no seal says "No watermark found"; an unsupported file type is refused; sealing a sealed file for someone else matches only the new proof file. |
| `check-errors.test.ts` | 3 | Every kind of failure maps to the right outcome the person sees; the proof file validator rejects `null`, arrays, bad JSON and incomplete files, and accepts a complete one. |
| `result-text.test.ts` | 3 | Dates are formatted and bad ones rejected; the copyable result names the company, says the date comes from the proof file and not the document, and says it is not legal advice; a missing date reads "Not recorded". |

Word and PDF test files are built in memory with JSZip and pdf-lib, so the repository holds no fixture files.

## What is not covered

Be aware of these gaps when you change something near them.

- **No screen or browser tests.** The React screens, the download and confirmation flow, the leave guard and the clipboard button are checked by hand.
- **Real-world files.** Word files are tiny synthetic ones. Files saved by Word, Google Docs and LibreOffice, with headers, tables, tracked changes and many runs of text, are not tested.
- **The browser build of mammoth.** Tests run against mammoth's Node build. The browser build, which takes a different input, is only exercised by hand (see the checklist).
- **Unusual files.** Very large files, and Word files with unusual structure (text boxes, content controls, fields), have no tests.
- **Other programs.** Whether a seal survives being opened and saved in another program is not tested.

Contributions that close these gaps are especially welcome.

## Writing tests

- **Test behaviour you can name**, such as "a wrong key raises `DecryptionError`", not how it is implemented.
- **Put zero-width characters in as escapes** (for example `"\u200B"`), or compare code points as `unicode.test.ts` does. Invisible characters typed into source files are lost when a file is copied, pasted or reformatted, and no one can see it happen.
- **Build files in memory.** See the `makeDocx` and `makePdf` helpers in `formats.test.ts` and `pipeline.test.ts`.
- **Any change to `lib/crypto`, `lib/watermark`, `lib/formats` or `lib/pipeline` needs a test.**

## Manual checklist before a release

Run on a real deployment (`https://`), and on a phone as well as a computer. Use short sample files you can recreate.

### Sealing

| Do this | You should see |
|---|---|
| Seal a `.txt` with a few sentences for "Test" | Both files download. The sealed copy looks identical in a text editor |
| Seal a `.docx` | Both files download. The sealed copy opens in Word with no visible change |
| Seal a `.pdf` | Both files download. The sealed copy opens normally |
| Seal a `.txt` with fewer than 10 words | A friendly message that the document is too short |
| Choose a `.doc`, a `.png`, an empty file | A clear message for each |
| Choose a file over 25 MB | A message that it is too large |
| Leave the name empty, or type over 80 characters | A message asking for a shorter or non-empty name |
| Try to close or reload the tab after sealing, before confirming | A warning before you leave |
| Say "A file is missing" and pick one | Only that file downloads again |

### Checking

| Do this | You should see |
|---|---|
| Check each sealed copy with its own proof file | A match, naming the company, with the date marked as coming from the proof file |
| Check an unsealed copy of the same file | "No seal" |
| Check a sealed copy with a proof file from a different seal | "No match" |
| Check a sealed copy with several proof files, one of them right | A match |
| Use a text file that is not a proof file | A message about the proof file |
| Choose a `.png` as the document | A message that this kind of file is not supported |
| Copy the result text | The text pastes cleanly and mentions it is not legal advice |

### Privacy and platform

| Do this | You should see |
|---|---|
| Open developer tools, go to Network, then seal and check | No request carries a document, a proof file or a name |
| With the Seal page already open, turn on airplane mode, then seal; do the same on the Check page | Both still work |
| Open the site over plain `http://` on a network address | A clear warning, not a vague error |
| Open the site in a narrow window and with the keyboard only | Everything reachable and readable |

## Continuous integration

`.github/workflows/ci.yml` runs on every push to the main branch and on every pull request. It installs dependencies with `npm ci`, then runs the linter, the type checker, the tests and the production build. A pull request should be green before it is merged.

Run the same four steps locally before you push:

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```
