<p align="center">
  <img src="docs/assets/banner.png" alt="PhantomSeal: know who a leaked document came from" width="100%">
</p>

<p align="center">
  <a href="https://github.com/Festuskipkoech/Phantom-Seal/actions/workflows/ci.yml"><img src="https://github.com/Festuskipkoech/Phantom-Seal/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-004643.svg" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/status-beta-0a7d77.svg" alt="Status: beta">
  <img src="https://img.shields.io/badge/runs%20in-your%20browser-004643.svg" alt="Runs in your browser">
</p>

<p align="center">
  <a href="https://REPLACE-WITH-YOUR-LIVE-URL"><b>Open the app</b></a>
  &nbsp;·&nbsp;
  <a href="#how-it-works">How it works</a>
  &nbsp;·&nbsp;
  <a href="docs/README.md">Documentation</a>
  &nbsp;·&nbsp;
  <a href="SECURITY.md">Security</a>
</p>

PhantomSeal hides a private, encrypted mark inside a document before you send it to someone. If that document ever turns up where it shouldn't, you check it and see who it was sealed for.

Everything happens in your browser. Your documents, and the names you seal them for, are never uploaded anywhere.

## Why it exists

When you send your CV, a contract or any personal document to a company, you lose control of it. If it leaks, through a breach or a careless employee, you usually have no way to show where it came from.

Most tools that do this are built for companies to track their own staff. PhantomSeal is built for the person sending the document.

## How it works

1. **Seal.** Choose your original document and type who you are sending it to. PhantomSeal gives you two files: a sealed copy that looks exactly like the original, and a proof file. If the document already carries a seal, the new one replaces it.
2. **Send.** Send the sealed copy. Keep the proof file somewhere safe, and never send it along.
3. **Check.** If a copy leaks, choose it together with your proof file. If it carries your seal, PhantomSeal tells you who it was sealed for.

```mermaid
flowchart LR
    A["Your document"] --> B["Seal"]
    B --> C["Sealed copy<br/>(looks identical)"]
    B --> D["Proof file<br/>(you keep this)"]
    C --> E["Send to Acme Corp"]
    E -. "leaks" .-> F["Leaked copy"]
    F --> G["Check"]
    D --> G
    G --> H["Sealed for: Acme Corp"]
```

Try it in a minute: save a few sentences as a `.txt` file, seal it for "Test", then check the sealed copy with the proof file you just downloaded. You should see a match.

## Why use it

- **Nothing is uploaded.** The site is static. There is no server that receives your files, so there is nothing to breach or subpoena.
- **You hold the proof.** The key is created on your device and saved to your computer. No one else has a copy.
- **No account, no cost.** Free and open source under the MIT license.
- **Plain evidence.** A match tells you which seal a document carries, and the encryption means nobody can make a seal that matches your proof file without your key.

## What it can seal

| File | Where the seal lives | How well it holds up |
|---|---|---|
| Word (`.docx`) | Invisible characters inside the text | Stays with the file when it is copied, emailed or uploaded as it is. Lost if the text is retyped or cleaned of invisible characters. |
| Text (`.txt`), at least 10 words | Invisible characters inside the text | Same as Word. |
| PDF | The file's properties (the Keywords field), not the page text | Limited. Removed by tools that clean file properties and by printing or re-saving to a new PDF. |

Not supported: image files such as screenshots, and the old Word format (`.doc`). A scanned PDF can be sealed like any other PDF, but a seal in its properties will not survive photographing or re-scanning the pages.

> [!IMPORTANT]
> PhantomSeal shows where a leak came from after the fact. It does not stop anyone from copying a document, and it is technical evidence, not legal advice. Retyping a document, taking a screenshot, or printing and scanning it removes the seal. Read the [security model](docs/SECURITY_MODEL.md) before relying on it for anything high-stakes.

## For developers

You need Node.js 22 or newer (Next.js 16 requires at least 20.9).

```bash
git clone https://github.com/Festuskipkoech/Phantom-Seal.git
cd Phantom-Seal
npm install
npm run dev
```

Open <http://localhost:3000>.

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm test` | Run the automated tests once |
| `npm run test:watch` | Re-run tests as you edit |
| `npm run lint` | Check the code style |
| `npm run build` | Build the static site into the `out` folder |
| `npx serve@latest out` | Preview the built site at <http://localhost:3000> |

Sealing needs the browser's Web Crypto, which is only available on `https://` pages and on `localhost`. Opening the dev server from a phone over a plain `http://` address on your network will show a warning instead of sealing. See [Self-hosting](docs/SELF_HOSTING.md) for details.

**Check it for yourself.** Open your browser's developer tools, go to the Network tab, then seal and check a document. You will see no request that carries your files.

<details>
<summary><b>Project layout</b></summary>

```
app/                 Pages: home (/), protect (/protect), privacy (/privacy)
components/
  home/              Landing page sections
  protect/           The Seal and Check screens
  site/              Header, footer and logo
  ui/                shadcn/ui building blocks
hooks/               use-seal, use-check, use-leave-guard
lib/
  crypto/            Key creation, AES-256-GCM, proof file
  watermark/         Invisible-character encoding and decoding
  formats/           Readers and writers for .txt, .docx and .pdf
  pipeline/          encodeDocument and decodeDocument
  ...                Small helpers: downloads, validation, wording
__tests__/           Automated tests (Vitest)
docs/                Documentation and images
```

</details>

<details>
<summary><b>Built with</b></summary>

- [Next.js](https://nextjs.org) 16 with a static export, React 19 and TypeScript
- [Tailwind CSS](https://tailwindcss.com) 4 and [shadcn/ui](https://ui.shadcn.com) on Base UI, with Phosphor icons
- The browser's Web Crypto API for AES-256-GCM
- [JSZip](https://stuk.github.io/jszip/) and [mammoth](https://github.com/mwilliamson/mammoth.js) for Word files, [pdf-lib](https://pdf-lib.js.org) for PDFs
- [Vitest](https://vitest.dev) for tests

</details>

## Documentation

| Read this | If you want to know |
|---|---|
| [Security model](docs/SECURITY_MODEL.md) | What a seal can and cannot do, and how to get the strongest evidence |
| [Technical design](docs/TECHNICAL_DESIGN.md) | How sealing and checking work, step by step, including the file formats |
| [Architecture](docs/ARCHITECTURE.md) | Why it is built this way, and what was traded off |
| [Testing](docs/TESTING.md) | What the tests cover, and a manual checklist for releases |
| [Self-hosting](docs/SELF_HOSTING.md) | How to run your own copy, even offline |

## Roadmap

These are ideas, not promises, and none of them exist yet:

- Repeat the seal in several places so copying part of a document can still carry it
- Tie the seal to the document's words, so it cannot be moved into another file
- A reusable package (`phantomseal-core`) for other JavaScript projects
- A tool for Claude (MCP) that seals documents it generates

## Contributing

Bug reports, test files that behave unexpectedly, and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem privately, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). Use it, fork it, improve it.

Built by [Festus Koech](https://www.linkedin.com/in/dev-festus-koech/).
