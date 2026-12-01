# Self-hosting

PhantomSeal is a folder of static files. You can build it yourself, host it anywhere, and even run it with no internet connection. If you do not want to trust a hosted copy, this is the way to avoid doing so.

## Build it

You need Node.js 22 or newer (Next.js 16 requires at least 20.9).

```bash
git clone https://github.com/Festuskipkoech/Phantom-Seal.git
cd Phantom-Seal
npm ci
npm run build
```

The finished site is in the `out` folder. That folder is everything you need to host.

## Try it on your own computer

```bash
npx serve@latest out
```

Open <http://localhost:3000>. `localhost` counts as a secure context, so sealing and checking work.

> [!NOTE]
> `next start` does not work with a static export. Serve the `out` folder with any static file server instead.

## Put it on a website

Any host that serves static files will do. Three things matter.

1. **Use HTTPS.** Sealing needs the browser's Web Crypto, which only exists on `https://` pages and on `localhost`. Over plain `http://` the app shows a warning and will not seal.
2. **Serve it from the root of a domain**, for example `seals.example.com`, not from a subfolder. The site links to its files with absolute paths. Hosting under a subfolder needs `basePath` set in `next.config.ts` and a rebuild; that setup has not been tested here.
3. **Allow clean addresses.** The build writes `protect.html` and `privacy.html`, and the site links to `/protect` and `/privacy`. Most static hosts map these automatically. If yours does not, add a rule as shown below.

### Examples

**Vercel, Netlify or Cloudflare Pages.** Connect the repository, set the build command to `npm run build` and the output folder to `out`. (Vercel detects Next.js and needs no settings.)

**nginx**

```nginx
server {
    listen 443 ssl;
    server_name seals.example.com;
    root /var/www/phantomseal;

    location / {
        try_files $uri $uri.html $uri/ =404;
    }
}
```

**Caddy**

```
seals.example.com {
    root * /var/www/phantomseal
    try_files {path} {path}.html {path}/index.html
    file_server
}
```

Copy the contents of `out` into the folder you point `root` at.

## Leave out the visit counter

The hosted site counts page visits with Vercel Web Analytics. On any other host the counter's script is not found and nothing is sent, so a self-hosted copy is not counted. To remove the code entirely:

1. In `app/layout.tsx`, delete the line `import { Analytics } from "@vercel/analytics/next"` and the `<Analytics />` element.
2. Run `npm uninstall @vercel/analytics`.
3. Rebuild.

## Make it your own

`lib/site.ts` holds the site name, the contact address and the link to the source code, which the footer shows when it is filled in. `app/privacy/page.tsx` holds the privacy and terms wording. If you host a copy for other people, review that text so it describes your setup, especially if you add analytics or logging.

## Run it with no internet

1. On a machine that is online, build the site (`npm ci`, then `npm run build`) and install a static file server that understands clean addresses, for example `npm install --global serve`.
2. Copy the `out` folder, and the file server if it is a separate install, to the offline machine.
3. On that machine, run `serve out` and open <http://localhost:3000>.

Everything the app needs is inside `out`, including the fonts. Nothing is fetched while you seal or check.

> [!NOTE]
> Simple servers that do not map `/protect` to `protect.html` (Python's `http.server`, for example) will show "not found" for the Seal and Check page. Use one that does, such as `serve`, nginx or Caddy.

## Check that nothing leaves your machine

Open your browser's developer tools, go to the Network tab, and seal and check a document. You should see no request that carries a document, a proof file or a name. If you see one, please [report it](../SECURITY.md).

## Testing on a phone while developing

`npm run dev` can be reached from a phone on the same network if you add the computer's address to `allowedDevOrigins` in `next.config.ts`. The page will load and the tabs will work, but sealing will show the secure-context warning, because the address is plain `http://`. To test sealing on a phone, use an `https://` address: a deployed preview, or a tunnel that provides HTTPS.
