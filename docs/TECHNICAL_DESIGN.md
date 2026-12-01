# Technical design

How PhantomSeal works: the layers, the sealing and checking flows, the file formats, and the browser behaviour around them. For why each choice was made, see [Architecture](ARCHITECTURE.md). For what the result does and does not prove, see the [Security model](SECURITY_MODEL.md).

## Overview

PhantomSeal has two operations, and both run entirely in the browser:

- **Seal** (encode): encrypt a name, hide the encrypted bytes in a document, and produce a proof file.
- **Check** (decode): read the hidden bytes back out of a document and decrypt them with a proof file.

The site is a static export of a Next.js app. There is no API and no server-side code, so there is nowhere for a document to be sent.

## Layers

```
App            screens, hooks, wording          app/, components/, hooks/
Pipeline       encodeDocument, decodeDocument   lib/pipeline/
Formats        .txt, .docx and .pdf handlers    lib/formats/
Watermark      bytes <-> invisible characters   lib/watermark/
Crypto         keys, AES-256-GCM, proof file    lib/crypto/
```

Each layer only calls the one below it. The crypto layer knows nothing about documents. The watermark layer knows nothing about encryption: it turns bytes into invisible characters and back. The format handlers decide where in each file type the bytes go. The pipeline connects them.

## Sealing

```mermaid
sequenceDiagram
    actor P as Person
    participant S as Seal screen
    participant C as Crypto
    participant F as Format handler
    P->>S: Document and the name to seal it for
    S->>C: New key and IV
    S->>C: Encrypt the name
    C-->>S: Ciphertext
    S->>C: Export proof file (key, IV, name, date)
    S->>F: Hide ciphertext in the document
    F-->>S: Sealed copy
    S-->>P: Sealed copy and proof file
```

`encodeDocument(file, company)` in `lib/pipeline/encode.ts` does the work:

1. **Pick the format** from the file extension (`.txt`, `.docx`, `.pdf`), falling back to the file's MIME type. Anything else throws `Unsupported file type`.
2. **Generate a key and IV.** A fresh AES-256 key and a fresh 12-byte IV for every seal.
3. **Encrypt the name.** Only the name is encrypted. The result is the encrypted name followed by the 16-byte AES-GCM authentication tag.
4. **Export the proof file** as JSON (see [Proof file](#proof-file)).
5. **Hide the ciphertext** using the handler for the file type (see [File formats](#file-formats)).
6. **Return** the sealed copy as a `Blob`, the proof file's JSON text, the original file name, and `replacedSeal`, which is true when the chosen document already carried a seal. The check for an earlier seal is only informational and never blocks sealing.

The Seal screen checks the name before calling this: it is trimmed, repeated spaces are squeezed to one, and it must be 1 to 80 characters (`lib/company.ts`). Documents must be `.docx`, `.pdf` or `.txt`, not empty, and no larger than 25 MB (`lib/files.ts`). The old `.doc` format is refused with a message explaining how to save as `.docx`.

## Checking

```mermaid
sequenceDiagram
    actor P as Person
    participant K as Check screen
    participant F as Format handler
    participant W as Watermark
    participant C as Crypto
    P->>K: Document and one or more proof files
    K->>F: Read the document
    F->>W: Look for the hidden payload
    W-->>F: Bytes, or nothing
    K->>C: Import the proof file's key and IV
    K->>C: Decrypt the bytes
    C-->>K: Name, or a failure
    K->>K: Compare with the name in the proof file
    K-->>P: Match, or the reason it did not
```

`decodeDocument(file, proofJson)` in `lib/pipeline/decode.ts`, in outline:

1. Reads the hidden bytes with the handler for the file type. If there are none, it throws `No watermark found`.
2. Imports the proof file (`KeyFileError` if it is damaged, or was not made by PhantomSeal).
3. Decrypts the bytes (`DecryptionError` if the key is wrong or the data was altered).
4. Compares the decrypted name with the name in the proof file. If they differ, it throws a company-name mismatch error.
5. On success, returns `{ company, created }`. The `created` date comes from the proof file.

The Check screen accepts several proof files and tries them in turn, since a person may have sealed documents for many recipients. Proof files are limited to 64 KB each and validated before use (`lib/proof-file.ts`).

### How failures become outcomes

`classifyCheckError` in `lib/check-errors.ts` turns an error into one of the outcomes the person sees. Typed errors are checked first, then message patterns.

| Error | Outcome |
|---|---|
| `KeyFileError` | Proof file problem |
| `DecryptionError` | No match |
| Message begins `No watermark found` | No seal |
| Message begins `Unsupported file type` | Unsupported |
| Message contains `company name mismatch` | No match |
| `WatermarkDecodeError`, `DocxError`, `PdfError` | Cannot read |
| Anything else | Cannot read |

The matching tests are in `__tests__/check-errors.test.ts`.

## Proof file

A JSON file named after the recipient and the date, for example `acme-corp-2026-03-05.phantomseal.json`.

```json
{
  "version": "1.0",
  "algorithm": "AES-GCM",
  "keyLength": 256,
  "key": "<base64 of the 32 raw key bytes>",
  "iv": "<base64 of the 12-byte IV>",
  "company": "Acme Corp",
  "created": "2026-03-05T12:00:00.000Z",
  "tool": "PhantomSeal"
}
```

| Field | Purpose |
|---|---|
| `version` | Format version, for future changes |
| `algorithm`, `keyLength` | What the key is for |
| `key`, `iv` | Everything needed to decrypt the seal |
| `company` | The name that was sealed. A check passes only if the decrypted name equals this |
| `created` | When the proof file was made. Shown in results as coming from the proof file, never as something the document proves |
| `tool` | Must be `PhantomSeal`, otherwise the file is rejected |

The IV is not secret. It is stored here so that the document only has to carry the ciphertext.

## Invisible-character format

Defined in `lib/watermark/unicode.ts`. Four zero-width characters make up the alphabet:

| Character | Code point | Meaning |
|---|---|---|
| Zero Width Space | U+200B | bit 0 |
| Zero Width Non-Joiner | U+200C | bit 1 |
| Zero Width Joiner | U+200D | separator between bytes |
| Zero Width No-Break Space | U+FEFF | end of payload |

Each byte becomes eight characters, most significant bit first. Bytes are separated by U+200D. The whole payload starts with a U+200D and ends with U+FEFF.

Example: the single byte `0x41` (binary `01000001`) becomes

```
U+200D   U+200B U+200C U+200B U+200B U+200B U+200B U+200B U+200C   U+FEFF
 start        0      1      0      0      0      0      0      1     end
```

For `n` bytes the payload is `9n + 1` characters. A nine-character name such as `Acme Corp` gives 25 bytes (9 plus the 16-byte tag), so 226 invisible characters.

**Reading it back** (`zwcToBytes`):

1. Look for a seal: a run made only of U+200B, U+200C and U+200D that ends with U+FEFF. A U+FEFF anywhere else, such as a byte-order mark at the start of a file, is not part of a seal and is ignored.
2. Split the run on U+200D.
3. Keep only the groups that are exactly eight zero-or-one characters.
4. Turn each kept group back into a byte. The first run that gives at least one byte is the seal. If no run does, there is no seal.

Because bad groups are dropped rather than reported, a damaged payload usually still produces bytes, and the damage is caught later by the AES-GCM tag. That is why a damaged seal is reported as "no match" rather than "no seal".

`decodeWatermark` in `lib/watermark/decode.ts` wraps this and returns `null` when nothing is found. `encodeWatermark` in `lib/watermark/encode.ts` places the payload in plain text. `removeSeals` in `lib/watermark/unicode.ts` takes every seal out of a piece of text, and sealing always calls it first.

The characters in the source are written as escape sequences, and `__tests__/unicode.test.ts` compares exact code points, so a tool that mangles invisible characters would fail the tests instead of silently breaking sealing.

### Replacing an earlier seal

Sealing a document that already carries a seal replaces it. Before the new seal is written, every earlier seal is removed: with `removeSeals` for text and Word files, and by dropping the old `ps:` token for PDFs. The result always holds exactly one seal, and it is the new one. That copy then matches only the new proof file. Copies that were already sent are not affected.

When this happens, the Seal screen says so. `encodeDocument` reports it as `replacedSeal`, and the download panel shows a short notice at the top: the old seal was replaced, this copy is now sealed only for the new name, and copies sent earlier keep their old seal.

## File formats

### Text (`.txt`)

Handled in `lib/formats/txt.ts` and `lib/watermark/encode.ts`.

- The file is read as UTF-8 text. The text must contain at least 10 words, counted from whitespace-separated pieces, so the count can be off by one at the edges.
- The payload is attached to the end of the first word, after any earlier seal has been removed. Everything else is unchanged, and removing the four invisible characters gives back the original text exactly.
- The result is saved as UTF-8 with the type `text/plain`. A leading byte-order mark is dropped, and text saved in another encoding may show changed accented characters.

### Word (`.docx`)

Handled in `lib/formats/docx.ts`.

- A `.docx` is a ZIP archive. The file is opened with JSZip and the text of `word/document.xml` is edited directly. Nothing else in the archive is touched, so formatting, images and styles are unchanged.
- Any earlier seal is removed from the XML first. The payload is then appended to the content of the first `<w:t>` element, the first piece of text in the document. Elements such as `<w:tab/>` and `<w:tbl>` are not matched.
- mammoth is used only to read the plain text, so the 10-word minimum can be applied before anything is changed. mammoth ships separate browser and Node builds that accept different input names, so the helper tries the browser input first and falls back to the Node one.
- Checking scans the whole `document.xml` text for the payload.
- If the XML has no text node, sealing fails with a clear error.

### PDF (`.pdf`)

Handled in `lib/formats/pdf.ts` with pdf-lib.

- A PDF does not store text as words in a line, so there is no reliable place to put invisible characters. The payload is stored in the document's **Keywords** property as `ps:` followed by the base64 of the ciphertext.
- Any keywords already in the file are kept, and the token is added after them. A token from an earlier seal is removed first.
- Checking reads the Keywords, splits on whitespace and finds the token that starts with `ps:`.
- The PDF must have at least one page.
- This is weaker than the text approach: anyone can see the token in the file's properties, and it is lost if the properties are cleaned or the PDF is printed or saved to a new file. See the [Security model](SECURITY_MODEL.md).
- The page content is never read or changed, so a scanned PDF is sealed in exactly the same way as any other. The seal still lives only in the file's properties, so photographing or re-scanning the pages removes it.

## Seal screen behaviour

These details matter because the sealed copy and the proof file exist only in the browser's memory until the person saves them.

- **One button saves both files.** "Download both files" saves the proof file first, then the sealed copy about 350 ms later. A short gap is handled more reliably by browsers than two downloads at the same instant.
- **The person confirms.** After downloading, the screen asks whether both files arrived. If one did not, the person picks which one from a short list and it is downloaded on its own, then the question is asked again.
- **A leave guard** warns before the page is closed, reloaded or navigated away from, from the moment a seal exists until both files are confirmed. It covers the browser's own prompts, in-app links and the back button.
- **A short pause.** Sealing takes at least about 600 ms on screen even when it is faster, so people can see that something happened.
- **A secure-context check.** Web Crypto exists only on `https://` pages and on `localhost`. The app detects this (`lib/secure-context.ts`) and shows a warning, and sealing explains the reason rather than failing generically.

## Project layout

```
app/
  layout.tsx            Fonts, global styles, analytics
  page.tsx              Home
  protect/page.tsx      Seal and Check (the Check tab is /protect?mode=check)
  privacy/page.tsx      Privacy and terms
components/
  home/                 Landing page sections
  protect/              Seal and Check screens, download and result pieces
  site/                 Header, footer, logo
  ui/                   shadcn/ui building blocks
hooks/
  use-seal.ts           Seal state, downloads, confirmation
  use-check.ts          Check state and outcomes
  use-leave-guard.ts    The leave warning
lib/
  crypto/               keygen, encrypt, decrypt, keyfile
  watermark/            unicode, encode, decode
  formats/              txt, docx, pdf
  pipeline/             encode, decode
  check-errors.ts       Errors to outcomes
  seal-errors.ts        Seal failures to plain-language messages
  proof-file.ts         Proof file validation
  company.ts, files.ts  Input rules
  download.ts           Saving files from the browser
  result-text.ts        Text of a match, for copying
  site.ts               Site name, contact and repository link
__tests__/              Vitest suites (see TESTING.md)
docs/                   This documentation
```

## Routes and build

The build uses `output: "export"`, so `npm run build` writes plain files to `out/`:

| Route | File |
|---|---|
| `/` | `index.html` |
| `/protect` | `protect.html` |
| `/privacy` | `privacy.html` |

There are no environment variables. Images are not optimised at build time (`images.unoptimized`), because there is no server to do it.

## Dependencies

| Package | Used for |
|---|---|
| `next`, `react` | The app and the static export |
| `tailwindcss`, `@tailwindcss/turbopack` | Styling (the loader is referenced from `next.config.ts`) |
| `shadcn`, `tw-animate-css`, `@base-ui/react` | UI building blocks and their styles (imported from the stylesheet) |
| `@phosphor-icons/react` | Icons |
| `sonner` | Short on-screen messages |
| `jszip` | Reading and writing the Word file archive |
| `mammoth` | Reading the plain text of a Word file |
| `pdf-lib` | Reading and writing PDF properties |
| `@vercel/analytics` | Counting page visits on the hosted site |
| `vitest` | Tests |

Encryption uses the browser's built-in Web Crypto API, not a library.
