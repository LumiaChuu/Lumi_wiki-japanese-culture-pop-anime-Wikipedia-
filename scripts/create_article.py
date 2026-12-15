#!/usr/bin/env python3
"""Create a new static encyclopedia article without overwriting existing files."""
from __future__ import annotations

import argparse
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ARTICLES_DIR = ROOT / "articles"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--slug", required=True, help="lowercase URL slug, e.g. budaya-kansai")
    parser.add_argument("--title", required=True)
    parser.add_argument("--description", required=True)
    parser.add_argument("--category", default="Umum")
    args = parser.parse_args()

    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", args.slug):
        parser.error("--slug must contain lowercase letters, numbers, and single hyphens")
    for value, label, limit in ((args.title, "--title", 100), (args.description, "--description", 170), (args.category, "--category", 60)):
        if not value.strip() or len(value.strip()) > limit:
            parser.error(f"{label} must be 1-{limit} characters")

    target = ARTICLES_DIR / f"{args.slug}.html"
    if target.exists():
        raise SystemExit(f"Refusing to overwrite existing article: {target.relative_to(ROOT)}")

    title = html.escape(args.title.strip())
    description = html.escape(args.description.strip(), quote=True)
    category = html.escape(args.category.strip(), quote=True)
    content = f"""<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="{description}">
<meta property="article:section" content="{category}">
<title>{title} — Lumi-chan</title>
<link rel="stylesheet" href="../css/style-retro.css">
</head>
<body>
<div id="wrapper">
  <header id="header">
    <div id="p-logo"><a href="../index.html" id="logo">Lumi-chan</a></div>
    <div id="search">
      <form action="#" id="searchform">
        <input type="search" id="searchInput" placeholder="Cari artikel..." aria-label="Cari artikel">
        <button type="submit" id="searchButton">Cari</button>
      </form>
      <div id="searchResults"></div>
    </div>
  </header>
  <div id="content">
    <nav id="mw-nav" aria-label="Navigasi utama"><ul id="p-navigation"></ul></nav>
    <main id="mw-content">
      <h1 class="firstHeading">{title}</h1>
      <div class="mw-parser-output">
        <p>Tulis pengantar artikel di sini.</p>
        <h2>Referensi</h2>
        <ol><li>Tambahkan sumber tepercaya dan tautan yang dapat diverifikasi.</li></ol>
      </div>
    </main>
  </div>
  <footer id="footer"><a href="../index.html">Beranda</a></footer>
</div>
<script src="../js/main.js"></script>
</body>
</html>
"""
    target.write_text(content, encoding="utf-8")
    print(f"Created {target.relative_to(ROOT)}")
    print("Next: run python scripts/build_catalog.py and add reliable references.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
