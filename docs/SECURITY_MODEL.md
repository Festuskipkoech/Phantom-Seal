# Security model

What PhantomSeal protects against, what it does not, what a match really shows, and how to keep the strongest evidence.

PhantomSeal is a **leak attribution** tool. It helps you work out, afterwards, which copy of a document leaked. It is not a leak prevention tool.

> [!NOTE]
> This document describes the app as it works today. Where something has not been tested, it says so.

## The scenario it is built for

You send a personal document (a CV, a cover letter, a contract) to an organisation. Later the document is leaked, by the organisation, by one of its people, or through a breach. You want to show which organisation the leaked copy was sealed for.

You seal one copy per recipient. The copy you send to Acme Corp carries a seal that says "Acme Corp". If a copy turns up in the wrong hands, checking it tells you which recipient's copy it was.

## What a seal is

A seal is a short piece of encrypted data, hidden in the document:

- In **Word and text files**, it is stored as invisible Unicode characters at the very start of the document: right after the first word of a text file, and at the end of the first piece of text in a Word file.
- In **PDF files**, it is stored in the file's Keywords property, as a short piece of text starting with `ps:`.

The encrypted data is the recipient's name. The key that unlocks it is saved in the **proof file**, which only you receive. See [Technical design](TECHNICAL_DESIGN.md) for the exact format.

## What a match shows, and what it does not

A match means: this file contains a seal that was made with the key in this proof file, and the name it unlocks to is the one the proof file records.

| A match shows | A match does not show |
|---|---|
| The file carries a seal made with your proof file's key | When the document was sealed. The date comes from the proof file, which you created, not from the document |
| The name that seal was made for | That the words in the file are unchanged. The seal is not tied to the document's content |
| That nobody changed the hidden data after sealing (see below) | Who leaked it, or whether the recipient did it on purpose. Only that the copy was the one sealed for them |
| | That the proof file is genuine. Whoever holds a proof file made it themselves |

Two consequences are worth knowing:

1. **A seal can be moved.** Because it is not tied to the surrounding words, someone with a sealed copy could in principle copy the hidden characters into another file. A match shows the seal is present, not that the whole file is the one you sent.
2. **A proof file is a claim you make.** Anyone can seal any document for any name and produce a matching proof file. On its own, a match is persuasive to you, but a sceptical third party will want more. See [Keeping strong evidence](#keeping-strong-evidence).

The app words its results the same way: the company comes from the seal, the date comes from the proof file, and the result is technical evidence, not legal advice.

## What it protects against

| Situation | What to expect |
|---|---|
| The file is forwarded, posted or leaked exactly as you sent it | The seal is intact, so a check will match. |
| Someone exports a whole company folder, or a breach exposes stored files | Each sealed copy still carries its own seal. Bulk copying does not change the file's contents. |
| The text is copied and pasted into a new document | It might survive, but only if the copy includes the very start of the document, where the seal sits, and only if the program you paste into keeps invisible characters. Many do not. Treat this as unreliable. |
| A Word file is converted to PDF | The check will not find the seal. PhantomSeal reads a PDF's properties only, not its text, so a converted document should be treated as unsealed even if invisible characters came along. |
| A PDF is passed around untouched | The seal is intact. |

## What it does not protect against

| Situation | Why |
|---|---|
| Retyping the document | New text has no hidden characters. No text-based method survives retyping. |
| Printing and scanning, screenshots, photographs | These produce images with no text layer, so there is nothing to carry the seal. |
| Tools that strip invisible characters | Some editors, forms, converters and clean-up tools remove zero-width characters. Any such step removes the seal. |
| Cleaning a PDF's properties, or printing or saving it to a new PDF | The PDF seal lives in the file's properties and does not survive either. |
| Someone who finds and deletes the seal | The seal is encrypted, but its presence is not hidden. Anyone who scans a file for zero-width characters will see that something is there. Encryption stops them reading or forging it, not removing it. |
| Editing the start of the document | The seal sits at the very start. Deleting or rewriting the first words can remove it. |
| Taking only part of the document | A partial copy that leaves out the start of the document leaves the seal behind. |
| Re-saving in other programs | Not tested with real-world Word, Google Docs or LibreOffice files. Some programs may rewrite text and drop invisible characters. Test with your own files before relying on it. |

PhantomSeal is a text-layer technique. Image-based leaks need a different technique that this project does not have.

## Cryptographic properties

| Property | How it is met |
|---|---|
| Strong encryption | AES-256-GCM through the browser's Web Crypto API. There is no custom cryptography. |
| Unpredictable keys | A new 256-bit key is generated for every seal with `crypto.subtle.generateKey`, backed by the browser's secure random number generator. |
| No reuse of IVs | A new random 12-byte IV is generated for every seal. Because each seal also has a fresh key, a key and IV pair is never used twice. |
| Tamper detection | AES-GCM adds a 128-bit authentication tag. If any part of the hidden data changes, decryption fails. The check then reports that it could not confirm the seal. |
| Unreadable without the proof file | The hidden data decodes to bytes that look random. Without the key it does not reveal the name. |
| No forging against your proof file | Without your key, nobody can produce hidden data that decrypts correctly under it. |

What the encryption does not do: it does not hide that a seal exists, and it does not bind the seal to the document's words.

### The proof file

The proof file contains the key, the IV, the name and the date you sealed. Treat it like a receipt you keep for yourself:

- **Do not send it to the recipient.** If they hold it, they can create valid-looking seals for that name in other documents, which weakens your evidence.
- **Do not lose it.** It is the only thing that can read the seal back, it exists only on your device, and nobody can recover it for you.
- The name inside it is stored in plain text, so it is not a secret from whoever you share it with. Its job is to make your claim checkable.

### What the check can tell apart

When you check a document, the app sorts the result into a small set of outcomes so you are not left guessing:

| Outcome | Meaning |
|---|---|
| Match | A seal was found and it unlocks with your proof file to the name the proof file records. |
| No seal | No seal was found in the file. It may never have been sealed, or the seal was removed. |
| No match | A seal was found, but it does not unlock with this proof file. It may belong to a different seal, or the hidden data was altered or damaged. |
| Cannot read | The file could not be opened as a Word, text or PDF file, or the hidden data is damaged beyond reading. |
| Unsupported | The file type is not one PhantomSeal handles. |
| Proof file problem | The proof file is missing, damaged or not from PhantomSeal. |

Note that "no match" cannot tell the difference between "this is another recipient's seal" and "this seal was damaged". If you hold several proof files, the app tries each one.

## Known limitations

| Limitation | Impact | Notes |
|---|---|---|
| Retyping, screenshots and scans remove the seal | High | Accepted. No text method prevents this. |
| Invisible characters may be removed by other programs | High | Not yet tested across real-world editors and converters. |
| Seal sits at the start of the document | Medium | Partial copies and heavy edits of the start can lose it. Repeating the seal is on the [roadmap](../README.md#roadmap). |
| Seal is not tied to the document's words | Medium | It can in principle be moved to another file. |
| PDF seal is in the file's properties | Medium | Easy to remove, and visible to anyone who opens the file's properties. |
| Word-to-PDF conversion loses the check | Medium | The checker reads PDF properties only. |
| Re-sealing replaces the earlier seal | Low | If you seal a copy that already carries a seal, the old seal is removed and only the new one remains. That copy then matches only the new proof file. Copies you already sent are not affected. The Seal screen tells you when it happens. |
| Plain text is read and saved as UTF-8 | Low | Text saved in another encoding may show changed accented characters in the sealed copy. A leading byte-order mark is dropped. |
| Very short documents | Low | Documents under 10 words are refused. |
| Large files | Low | Files over 25 MB are refused, because they are read into memory in the browser. |
| Web Crypto needs `https://` or `localhost` | Low | The app detects this and tells you, instead of failing silently. |

## Keeping strong evidence

A seal on its own is a strong lead. These habits make it much stronger.

1. **Check before you send.** Run the sealed copy through Check with its proof file. If it does not match, do not send it. This also catches any file-type problem early.
2. **Seal one copy per recipient**, starting from your original each time. If you start from a copy that is already sealed, its old seal is replaced and that copy matches only the new proof file. Keep a note of who got which file and when (an email, a portal receipt).
3. **Keep the sealed copy you sent**, exactly as it was, with its proof file, somewhere safe.
4. **Get an independent date.** Email yourself the sealed copy (or a hash of it) when you send it. The timestamp on that email is a date nobody can say you made up.
5. **Keep proof files private**, and keep a backup, because nobody can recreate one.
6. **Test your route.** If you upload through a portal that converts or re-saves files, download what the portal stored and check it, to see whether the seal survived that path.

## What PhantomSeal is not

- **Not DRM.** It does not stop copying, printing or sharing.
- **Not a legal tool.** A match is technical evidence. How far it counts depends on where you live and the case. PhantomSeal makes no legal promises.
- **Not unbeatable.** A determined recipient who knows how it works can remove the seal. It raises the cost of careless leaks and gives you something concrete to point to.
- **Not a verified registry.** Checking happens entirely on your device. That protects your privacy, but it also means there is no central record of seals that were made, and nobody else can confirm a seal for you.

## Privacy

- Sealing and checking run in your browser. Your documents, proof files and the names you type are not sent anywhere.
- The Seal and Check screens keep everything in memory. Refreshing the page discards it, which is why the app warns you before you leave a page with files you have not saved.
- The hosted site counts page visits with Vercel Web Analytics, which does not use cookies and never sees your documents, proof files or names. Vercel also sees the usual technical details any host sees, such as an IP address. See the site's [privacy page](https://REPLACE-WITH-YOUR-LIVE-URL/privacy) for the full wording.
- You can check the claim above yourself with your browser's Network tab, and you can run your own copy with no analytics. See [Self-hosting](SELF_HOSTING.md).

## Reporting a problem

If you find a way to read a document or key off someone's device, to forge a seal against a proof file, or to run script on the site, please report it privately. See [SECURITY.md](../SECURITY.md).
