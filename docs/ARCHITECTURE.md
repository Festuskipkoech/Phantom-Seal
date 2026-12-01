# Architecture

Why PhantomSeal is built the way it is, and what each choice costs. For how it works, see [Technical design](TECHNICAL_DESIGN.md). For what it can and cannot protect, see the [Security model](SECURITY_MODEL.md).

Each section follows the same shape: the decision, the reason, and the trade-off.

## The guiding principle

**The tool must never become a liability for the person using it.**

People use PhantomSeal because they do not fully trust the organisations they send documents to. It would be a poor answer to ask them to trust PhantomSeal with those same documents. So the design avoids needing that trust at all:

- Documents, proof files and the names people type never leave their device.
- There is no account, no database and no server-side code to compromise or to be compelled to hand over.
- The code is open, so the claim above can be checked rather than believed.

One honest footnote: the hosted site does count page visits, using Vercel Web Analytics, without cookies. That script never sees documents, proof files or names, and a self-hosted copy can leave it out. See [Self-hosting](SELF_HOSTING.md).

## A static site with no backend

**Decision.** Next.js is built as a static export (`output: "export"`). There are no API routes and no server rendering.

**Why.** A backend would be a target for attackers, a liability if data passed through it, and a thing users would have to trust. A static site only delivers HTML, CSS and JavaScript. Everything sensitive happens in the browser, and anyone can confirm it in their browser's Network tab.

**Trade-off.** Nothing that needs a server is possible: no accounts, no history, no shared links, no central register of seals. For this tool those are not losses, but they do close doors. It also means `next start` does not work; the built `out/` folder is served by any static host.

## AES-256-GCM with the Web Crypto API

**Decision.** Encrypt with AES-256-GCM, using the browser's built-in Web Crypto API.

**Why symmetric, not RSA.** The same person seals and checks. There is no second party to exchange keys with, so public-key cryptography would add friction (a key pair per recipient, public keys to distribute) with no benefit.

**Why GCM.** GCM is authenticated encryption. It adds a tag, and decryption fails if even one bit of the hidden data has changed. Modes without a tag, such as CBC or CTR, would quietly return garbage from a damaged seal. With GCM the app can say that it could not confirm the seal.

**Why 256 bits.** It costs nothing extra here and removes the question.

**Why Web Crypto, not a library.** It is built into every modern browser, needs no dependency to audit or update, runs as native code, and keeps secret-dependent operations out of JavaScript.

**Trade-off.** Web Crypto exists only in secure contexts (`https://` pages and `localhost`). Opening a development server by its network address from a phone, over plain `http://`, will not seal. The app detects this and says so.

## Hiding the seal in invisible characters

**Decision.** For text and Word files, encode the encrypted bytes as zero-width Unicode characters (U+200B, U+200C, U+200D, U+FEFF).

**Why not image techniques.** Hiding data in the least significant bits of pixels works on images. The documents people send (CVs, letters, contracts) are text.

**Why not spacing or font tricks.** Tiny changes to spacing or font size are lost on reformatting, can be seen by a careful reader, and do not survive copying.

**Why zero-width characters.** They are standard Unicode, render as nothing in every viewer, travel with the text when a file is copied or forwarded as it is, and need no image processing.

**Trade-off.** Some programs strip them, and anyone who looks for them can find them. The security model lists this plainly.

## Encrypt first, then hide

**Decision.** The seal is the AES-GCM ciphertext, not the plain name.

**Why.** The method is open source, so anyone can write a scanner for zero-width characters. If the plain name were hidden, a scanner would read it. With encryption, a scanner finds only bytes that mean nothing without the key.

The two layers do different jobs. Hiding makes the seal hard to notice. Encryption makes it unreadable and unforgeable against your proof file. It does not make it undeletable, so the two together are a speed bump for a careful recipient, and a solid mark against a careless leak.

## The proof file holds the key, the IV, the name and the date

**Decision.** The person downloads one small JSON file at sealing time. It contains the key, the IV, the name and the date.

**Why the IV is stored there.** Decryption needs the same IV as encryption. It is not secret, and keeping it in the proof file means a document only has to carry the ciphertext. One file contains everything needed to check.

**Why the name is also stored in plain text.** So that a check can confirm the decrypted name equals the name the person wrote down, and so the app can show which proof file matched.

**Trade-off.** Whoever has a proof file can create seals for that name. It must stay private, and if it is lost nothing can recover it. The app tells people both things.

## Only the name is sealed

**Decision.** The encrypted payload is the recipient's name only. The date is kept in the proof file.

**Consequence.** Every byte of payload costs nine invisible characters, so a short payload keeps documents clean. But the date is not inside the seal, so it is not proven by the document. The app says so wherever it shows a date, and the [Security model](SECURITY_MODEL.md) explains how to get an independent date.

## One seal, placed at the start

**Decision.** The seal is written once, right after the first word of a text file and at the end of the first text node of a Word file.

**Why.** It is simple, predictable, easy to test, and cannot disturb the layout of the document. Because there is only ever one seal, sealing a document that already has one removes the old seal first, instead of stacking two.

**Trade-off.** Copying only a later part of a document does not carry the seal, and heavy editing of the start can lose it. Spreading copies of the seal through the document is on the roadmap in the [README](../README.md#roadmap).

## Editing Word files directly

**Decision.** A `.docx` is a ZIP of XML files. PhantomSeal opens it with JSZip and appends the seal to one text node in `word/document.xml`. It does not rebuild the document. mammoth is used only to read plain text, to apply the 10-word minimum.

**Why.** Rebuilding a document from extracted text would lose formatting, images and styles. Editing one text node leaves everything else as it was.

**Trade-off.** The code depends on how Word lays out its XML. The tests build small Word files in memory; real files from Word, Google Docs and LibreOffice have not yet been covered by automated tests. See [Testing](TESTING.md).

## PDFs are different

**Decision.** For PDFs, the seal goes in the Keywords property as `ps:` followed by base64 text.

**Why.** PDFs store text as positioned drawing instructions, not as a flow of words. There is no dependable place to put invisible characters, and trying risks corrupting the file or having the characters dropped when it is rendered.

**Trade-off.** A property is easy to view and easy to remove. PDF sealing is therefore marked as limited everywhere in the app and the documents. Existing keywords are kept.

## Plain language in the app

**Decision.** The interface says "Seal a document", "Check a document" and "proof file". It avoids "upload" (nothing is uploaded) and file-format jargon.

**Why.** The people who most need this are not technical. Words like "upload" would also quietly contradict the main promise.

Results are worded to match what is actually proven: the name comes from the seal, the date comes from the proof file, and a match is technical evidence, not legal advice.

## Open source under the MIT license

**Decision.** The code is open, under the MIT license.

**Why.** Trust is the product. A closed tool that says it keeps no documents cannot be checked. An open one can be read, run offline and improved by anyone. Security researchers can look at it, and it can outlive its maintainer.

## Ideas that are not built

These are ideas, not commitments:

- **Repeat the seal** in several places so a partial copy can still carry it.
- **Tie the seal to the document's words** so it cannot be moved into another file.
- **A reusable package** (`phantomseal-core`) exposing seal and check functions for other JavaScript projects. The logic in `lib/` is already separate from the screens, which would make this a small step.
- **A Claude tool (MCP)** that seals documents Claude generates. This would need the sealing logic to run outside the browser, so it would be a separate project with its own security review, and it would have to keep the same promise that nothing is stored.
