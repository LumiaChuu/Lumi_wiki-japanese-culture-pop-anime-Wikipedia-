#!/usr/bin/env python3
"""Lightweight checks for Lumi-chan's static site; uses only Python stdlib."""
from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE_ORIGIN = "https://lumiachuu.github.io"


class AssetParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.assets: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        for key in ("href", "src"):
            value = values.get(key)
            if value and tag in {"link", "script", "img", "source"}:
                self.assets.append(value)


def main() -> int:
    required = ["index.html", "js/main.js", "css/style-retro.css", "robots.txt", "sitemap.xml", "data/articles.json"]
    missing = [path for path in required if not (ROOT / path).is_file()]
    if missing:
        raise SystemExit("Missing required site files: " + ", ".join(missing))

    parser = AssetParser()
    parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    for asset in parser.assets:
        parsed = urlparse(asset)
        if parsed.scheme or parsed.netloc or asset.startswith(("#", "data:", "mailto:", "tel:", "javascript:")):
            continue
        local_path = unquote(parsed.path)
        if not local_path:
            continue
        target = (ROOT / local_path.lstrip("/")).resolve()
        if not target.is_relative_to(ROOT) or not target.is_file():
            raise SystemExit(f"Broken homepage asset reference: {asset}")

    sitemap = ET.parse(ROOT / "sitemap.xml")
    namespace = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locations = [node.text or "" for node in sitemap.findall(".//sm:loc", namespace)]
    if not locations:
        raise SystemExit("sitemap.xml contains no URLs")
    if len(locations) != len(set(locations)):
        raise SystemExit("sitemap.xml contains duplicate URLs")

    for location in locations:
        parsed = urlparse(location)
        if parsed.scheme != "https" or parsed.netloc != "lumiachuu.github.io":
            raise SystemExit(f"Unexpected sitemap URL: {location}")
        relative = unquote(parsed.path.split("Lumi_wiki-japanese-culture-pop-anime-Wikipedia-/", 1)[-1])
        if not relative:
            relative = "index.html"
        if not (ROOT / relative).is_file():
            raise SystemExit(f"Sitemap points to a missing file: {relative}")

    print(f"Static-site checks passed ({len(locations)} sitemap URLs).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
