# Security policy

PhantomSeal exists to protect people's documents, so security reports are taken seriously.

## Reporting a vulnerability

Please report problems **privately**, not in a public issue.

1. Open the [private report form](https://github.com/Festuskipkoech/Phantom-Seal/security/advisories/new). You can also reach it from the **Security** tab, under **Report a vulnerability**.
2. Describe what you found and how to reproduce it.
3. Submit it. Only the maintainer can see it.

I will do my best to reply within 7 days, keep you updated while I work on a fix, and credit you when it is published if you would like that.

This is a small project maintained by one person. There is no bug bounty.

## What is in scope

- Any way for a document, proof file or typed name to leave the user's device
- Any way to read a seal without the proof file, or to forge one that passes a check against someone else's proof file
- Script injection or other attacks through the site
- Weak randomness, key reuse or other mistakes in how keys, IVs and encryption are used
- Dependencies with known vulnerabilities that affect the built site

## What is not a vulnerability

The [security model](docs/SECURITY_MODEL.md) lists limits that are known and accepted. These are not vulnerabilities on their own:

- A seal being removed by retyping, screenshots, printing and scanning, or by a tool that strips invisible characters
- A PDF seal being removed by cleaning the file's properties
- Someone scanning a file and seeing that invisible characters are present

If you think one of those limits is worse than the document says, or you have an idea for reducing it, please open a normal issue. They are good discussions to have in public.

## Supported versions

Only the latest version on the main branch, and the hosted site built from it, receive fixes.

## Checking the privacy claim yourself

Open your browser's developer tools, go to the Network tab, then seal and check a document. You should see no request that carries a document, a proof file or a name. If you do, that is a vulnerability, and I would like to know.
