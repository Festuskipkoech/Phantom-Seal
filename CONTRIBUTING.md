# Contributing to PhantomSeal

Thank you for helping. This project is small, so every bug report and test file that behaves oddly is useful.

## Ground rules

These keep the project trustworthy. A change that breaks one of them will not be merged.

1. **Nothing leaves the browser.** Documents, proof files and typed names are never sent to any server, service or log.
2. **No backend, accounts or tracking.** The site stays a static export. The only analytics is the existing cookieless visit counter.
3. **Say only what is true.** Wording in the app and the documents must match what the code does. If you add a limitation, add it to the [security model](docs/SECURITY_MODEL.md).
4. **Plain words for people.** The interface says "Seal a document", "Check a document" and "proof file". It avoids "upload" (nothing is uploaded) and technical terms such as file extensions in running text.

## Getting started

You need Node.js 22 or newer (Next.js 16 requires at least 20.9).

```bash
git clone https://github.com/Festuskipkoech/Phantom-Seal.git
cd Phantom-Seal
npm install
npm run dev
```

Open <http://localhost:3000>.

Sealing needs a secure context, so it works on `localhost` and on `https://` addresses, not on a network address over plain `http://`. See [Self-hosting](docs/SELF_HOSTING.md).

## Before you open a pull request

Run all four, and make sure they pass:

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

The same checks run automatically on every pull request.

Then:

- **Add or update tests** for any change to `lib/crypto`, `lib/watermark`, `lib/formats` or `lib/pipeline`. See [Testing](docs/TESTING.md).
- **Update the documents** if behaviour changes. The [technical design](docs/TECHNICAL_DESIGN.md) and the [security model](docs/SECURITY_MODEL.md) should never disagree with the code.
- **Keep it focused.** One change per pull request is easier to review than several.

## Code style

- TypeScript, with small files and clear names. Comments explain why, not what.
- **No emoji in code or comments.**
- **Write zero-width characters as escapes** (`"\u200B"`), never typed directly. They are invisible, and are lost when files are copied or reformatted.
- Icons come from Phosphor. Use the server import in server components and the client import in client components.
- Match the existing look: the colours and spacing live in `app/globals.css`.

## Good places to help

- **Test with real files.** Seal documents made by Word, Google Docs, LibreOffice and others, check them, and tell us what happens. Real-world coverage is the biggest gap in the tests.
- **Test other routes.** Does a seal survive a particular upload portal, email service or converter? Open an issue with what you found.
- **Screen and browser tests** for the Seal and Check screens.
- **Accessibility and phone testing.**
- **Wording.** If something in the app confused you, that is a bug.

## Reporting bugs

Open an issue and say what you did, what you expected and what happened. Please **do not attach real documents or proof files**: a made-up sample that shows the problem is enough.

To report a security problem, use the private route in [SECURITY.md](SECURITY.md), not a public issue.

## License

By contributing, you agree that your contribution is released under the [MIT license](LICENSE).
