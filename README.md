# Teli Plaster Cornice Service: website

Static multi-page site (HTML, CSS, vanilla JS) plus one Cloudflare Pages Function that emails enquiries through Gmail.

## Structure
```
public/                      <- the website (deploy this folder)
  index.html  about.html  projects.html  gallery.html  contact.html
  services/index.html + one HTML file per service
  assets/css/styles.css      colours are variables at the top (:root)
  assets/js/config.js        business details, services, categories, image lists  (edit here first)
  assets/js/layout.js        shared header, footer, WhatsApp button, lightbox
  assets/js/gallery.js       project/gallery grids and filters
  assets/js/contact.js       contact form -> /api/contact
  assets/js/icons.js         SVG icons
  assets/images/             photo folders (see assets/images/README.txt)
  sitemap.xml robots.txt _headers
functions/api/contact.js     Gmail SMTP sender (secrets, see below)
scripts/dev-server.js         dependency-free local route-aware server
scripts/check-site.js         scans pages for placeholder deployment text
package.json                  local run and validation commands
wrangler.toml                Cloudflare Pages config
```

## Local development
```sh
npm run dev
npm run check
npm run generate:art
```

The local server supports extensionless routes such as `/about` and `/contact`.
The Cloudflare email endpoint is simulated with a configuration error locally; use `npm run dev:pages` for the Pages Function after creating `.dev.vars`.

## Before deploying
1. Confirm `https://teliplaster.com` is the final public domain in HTML metadata, `sitemap.xml` and `robots.txt`.
2. Add photos using the filenames in `public/assets/images/README.txt`. Until a file exists, the site shows a neutral "Photo coming soon" fallback.
3. The Facebook link is configured in `config.js` (`social`); add an Instagram URL there to show its icon too.
4. Full-size source images kept in `public/assets/images/New folder/` are excluded from Git; the optimized WebP copies in the named image folders are the files used by the website.

## Gmail enquiry setup
1. Google Account > Security > turn on 2-Step Verification > App passwords > create one (16 characters).
2. In Cloudflare: Workers & Pages > your project > Settings > Variables and Secrets (Production), add:
   - `GMAIL_USER` = teliplaster@gmail.com
   - `GMAIL_APP_PASSWORD` = the app password (as a Secret)
   - `TO_EMAIL` = inbox to receive enquiries (optional)
3. Redeploy. Test from /contact. If it fails, the form shows an error and the phone/WhatsApp fallback; it never reports success unless Gmail accepted the message.
Never put the app password in any file inside `public/`.

## Deploy to Cloudflare Pages
Functions are NOT supported by drag-and-drop upload. Use one of:
- **Git**: push this folder to GitHub, then Pages > Create > Connect to Git. Build command: none. Build output directory: `public`.
- **Wrangler**: `npx wrangler pages deploy public --project-name teli-plaster-website` (run from this folder).
Local test: copy `.dev.vars.example` to `.dev.vars`, then `npx wrangler pages dev public`.

## Editing
- Add a service: add it to `services` in config.js and copy a file in `public/services/` (change title, text, slug, canonical, banner/photo paths).
- Nav links: `NAV` in layout.js. Colours: `:root` in styles.css.
