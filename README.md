# QA portfolio – Krzysztof Kiełb

Single-page static portfolio (Polish copy): plain HTML + CSS + vanilla JS, no build step. The only analytics is privacy-friendly GoatCounter (no cookies, no banner); remove the `data-goatcounter` script at the end of `index.html` and `404.html` to disable it.
All paths are relative, so it works both at a subpath (`https://<user>.github.io/portfolio/`) and at the root of a custom domain.

```
index.html          content and structure
styles.css          dark theme, single gold accent
main.js             SITE config (URL + contact data), scroll reveal, hero canvas animation
404.html            self-contained "not found" page (GitHub Pages serves it automatically)
robots.txt          crawler rules + sitemap location
sitemap.xml         single-page sitemap
.nojekyll           tells GitHub Pages to skip Jekyll processing
assets/             photo.jpg, cv.pdf, og.png, favicon.svg
scripts/set-domain.sh   sets the custom domain / site URL everywhere
```

## How to run locally

Any static server works. From the project folder:

```bash
npx serve .
# or
python -m http.server 8000
```

Open the printed address (for example http://localhost:3000). Opening `index.html` directly also works.

## Where to change contact data, photo and CV PDF

- **Contact data:** the `SITE` object at the top of `main.js` (email, phone, LinkedIn, GitHub, the LinkedIn recommendations URL and the course year). Every contact link on the page is filled from there. Do not edit `siteUrl` by hand; use `scripts/set-domain.sh` (see below).
- **Photo:** drop your photo into `assets/` as `photo.jpg` (portrait, about 800x1000). If the file is missing, a "KK" monogram is shown instead.
- **CV PDF:** drop your latest CV into `assets/` named exactly `cv.pdf`. The "Pobierz CV" buttons (hero and contact) point to `assets/cv.pdf` and download it as `Krzysztof-Kielb-CV.pdf`. The current file is the CV from 2026-12-16.
- **Social preview image:** `assets/og.png` (1200x630) is already generated; replace it if you like.
- **Example bugs and other open items:** search `index.html` for `TODO` and `PLACEHOLDER` (HTML comments, not visible on the page).

## Publishing on GitHub Pages

1. On GitHub create a new **empty public** repository named `portfolio` (no README, no .gitignore, no license).
2. In this folder add the remote and push `main`:
   ```bash
   git remote add origin https://github.com/<github-username>/portfolio.git
   git push -u origin main
   ```
3. In the repository go to **Settings -> Pages**. Under "Build and deployment" choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. After a minute the site is live at `https://<github-username>.github.io/portfolio/`.
5. Optional but recommended before sharing the link: set the real site URL so canonical and Open Graph tags are correct:
   ```bash
   scripts/set-domain.sh https://<github-username>.github.io/portfolio
   git commit -am "Set site URL" && git push
   ```

Note: before pushing, check which name and e-mail your commits carry (`git log --format='%an <%ae>'`). They become public.

## Custom domain at OVH

1. Run the script with your domain (apex form, without `www`). It writes the `CNAME` file and replaces the `https://example.com` placeholder in `main.js`, `index.html`, `404.html`, `sitemap.xml` and `robots.txt`. It is safe to run more than once.
   ```bash
   scripts/set-domain.sh yourdomain.pl
   git add -A && git commit -m "Set custom domain" && git push
   ```
2. In GitHub: **Settings -> Pages -> Custom domain**, enter the domain and save. Once DNS is working (step 3) and the certificate is issued, tick **Enforce HTTPS**.
3. In the OVH DNS zone of the domain:
   - add a **CNAME** record for `www` pointing to `<github-username>.github.io.`
   - add **A** records for the apex domain (empty subdomain) pointing to the four IP addresses listed in GitHub's current documentation: search for "Managing a custom domain for your GitHub Pages site" on docs.github.com. **Check that page for the current addresses**; they are intentionally not copied here because they can change. If you also want IPv6, the same page lists `AAAA` records.
   - remove any default OVH A/AAAA records on the apex that would conflict.
4. DNS changes can take from a few minutes to a few hours. GitHub shows the DNS check status on the Pages settings screen.

## After publishing

Add the site URL to your GitHub profile, your LinkedIn profile and the header of your CV.
