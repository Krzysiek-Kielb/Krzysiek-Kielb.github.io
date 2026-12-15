# QA portfolio – Krzysztof Kiełb

Single-page static portfolio (Polish copy): plain HTML + CSS + vanilla JS, no build step, no trackers.

```
index.html   content and structure
styles.css   dark theme, single gold accent
main.js      CONFIG (contact data), scroll reveal, hero canvas animation
assets/      photo.jpg, cv.pdf, og.png, favicon.svg (placeholders)
```

## Run locally

Any static server works, for example:

```bash
npx serve .
# or
python -m http.server 8000
```

Then open the printed address. (Opening `index.html` directly also works.)

## What to change

- **Contact data:** the `CONFIG` object at the top of `main.js` (email, phone, LinkedIn, GitHub, LinkedIn of the recommendation author). Every contact link on the page is filled from there.
- **Photo:** drop your photo into `assets/` as `photo.jpg` (portrait, about 800x1000). If the file is missing, a "KK" monogram is shown instead.
- **CV:** drop your latest CV PDF into `assets/` named exactly `cv.pdf` (it replaces the placeholder; the "Pobierz CV" button points to `assets/cv.pdf`).
- **Social preview:** replace `assets/og.png` (1200x630) and, after deploying, change `og:image` in `index.html` to an absolute URL.
- **Example bugs:** search `index.html` for `TODO` (HTML comments inside project cards) and add real examples.

## Deploy to GitHub Pages

1. Push the repository to GitHub.
2. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The site will be available at `https://<user>.github.io/<repo>/`.
