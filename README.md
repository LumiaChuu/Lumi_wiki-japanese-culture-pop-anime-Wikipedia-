# Lumi-chan — Kawaii Jepang Corner

A static, fan-made Japanese-culture encyclopedia built with HTML, CSS, and vanilla JavaScript. The visual identity intentionally keeps its retro CRT / 1990s web aesthetic.

## Project structure

- `index.html` — homepage and article directory
- `articles/` — individual encyclopedia pages
- `data/articles.json` — generated catalog used by navigation, search, and homepage directory
- `scripts/build_catalog.py` — rebuilds or verifies the article catalog
- `scripts/create_article.py` — creates a new article from the standard template
- `css/style-retro.css` — shared responsive styles and visual theme
- `js/main.js` — shared navigation, search, language selector, and interactive features
- `robots.txt` and `sitemap.xml` — crawler guidance and public page discovery

## Run locally

Because the site is static, no build step or package manager is required.

1. Clone the repository.
2. Open the project directory in a terminal.
3. Start a local static server, for example:

   ```bash
   python -m http.server 8000
   ```

4. Visit [http://localhost:8000](http://localhost:8000).

Opening `index.html` directly also works for basic browsing, but a local server is recommended for consistent browser behavior.

## Current browser features

- Shared article navigation and title/keyword search
- Indonesian, English, and Japanese UI translations
- Automatically generated article table of contents
- Local article bookmarks
- Reading progress, back-to-top control, and optional chiptune audio
- CRT atmosphere controls and responsive layouts

## Data and privacy notes

- Bookmarks, language preference, guestbook entries, theme settings, and the visit counter are stored in the current browser via `localStorage`.
- These values are local to one browser/device. The visit counter is **not** a global analytics counter.
- Clearing browser site data removes locally stored bookmarks and guestbook entries.
- The guestbook is a local demonstration feature, not a shared public message service.

## Contributing

- Keep the site deployable as static files unless a concrete requirement justifies a build system or backend.
- Preserve the existing retro visual identity while maintaining keyboard accessibility and reduced-motion support.
- Follow [Pedoman Editorial](EDITORIAL_GUIDELINES.md) for structure, reliable references, accuracy, and metadata.
- Cite reliable sources for factual claims, especially historical and sensitive topics.
- Check internal links and test both the homepage and at least one nested article page after changes.

## Validation

A GitHub Actions workflow runs `node --check js/main.js` and `python scripts/validate_site.py` on pushes and pull requests. Run the Python check locally with:

```bash
python scripts/validate_site.py
python scripts/audit_articles.py
python scripts/build_catalog.py
python scripts/build_catalog.py --check
```

### Add a new article

Create a page without overwriting an existing file:

```bash
python scripts/create_article.py --slug contoh-artikel --title "Contoh Artikel" --description "Ringkasan singkat artikel." --category "Budaya"
```

Edit `articles/contoh-artikel.html`, add reliable references, then run `python scripts/build_catalog.py`. Commit the new page and regenerated `data/articles.json` together. The catalog is generated from each page's `<title>`, `<h1>`, description, and optional `article:section` / `keywords` metadata; do not edit the JSON manually.

## Deployment

The project is configured for GitHub Pages at:

https://lumiachuu.github.io/Lumi_wiki-japanese-culture-pop-anime-Wikipedia-/
