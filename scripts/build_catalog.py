#!/usr/bin/env python3
"""Build a deterministic JSON catalog from static article HTML pages."""
from __future__ import annotations

import argparse
import json
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ARTICLES_DIR = ROOT / "articles"
OUTPUT = ROOT / "data" / "articles.json"
UTILITY_PAGES = {"404.html", "about.html", "guestbook.html", "links.html", "under-construction.html"}


class MetadataParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title_parts: list[str] = []
        self.h1_parts: list[str] = []
        self.description = ""
        self.keywords = ""
        self.category = ""
        self.in_title = False
        self.in_h1 = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if tag == "title":
            self.in_title = True
        elif tag == "h1":
            self.in_h1 = True
        elif tag == "meta":
            name = (values.get("name") or "").casefold()
            prop = (values.get("property") or "").casefold()
            if name == "description":
                self.description = (values.get("content") or "").strip()
            elif name == "keywords":
                self.keywords = (values.get("content") or "").strip()
            elif prop == "article:section":
                self.category = (values.get("content") or "").strip()

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self.in_title = False
        elif tag == "h1":
            self.in_h1 = False

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self.in_h1:
            self.h1_parts.append(data)


def clean(parts: list[str]) -> str:
    return " ".join(" ".join(parts).split())


def build_catalog() -> dict:
    records = []
    for page in sorted(ARTICLES_DIR.glob("*.html")):
        if page.name in UTILITY_PAGES:
            continue
        metadata = MetadataParser()
        metadata.feed(page.read_text(encoding="utf-8"))
        title = clean(metadata.h1_parts) or clean(metadata.title_parts)
        title = re.sub(r"\s*[—|]\s*Lumi-chan.*$", "", title, flags=re.IGNORECASE).strip()
        if not title or not metadata.description:
            raise ValueError(f"{page}: title/H1 and meta description are required")
        records.append({
            "title": title,
            "url": f"articles/{page.name}",
            "description": metadata.description,
            "keywords": metadata.keywords,
            "category": metadata.category or "Umum",
        })
    if not records:
        raise ValueError("No article pages found")
    return {"schemaVersion": 1, "articles": records}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail if the committed catalog is stale")
    args = parser.parse_args()
    payload = json.dumps(build_catalog(), ensure_ascii=False, indent=2) + "\n"
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    if args.check:
        if not OUTPUT.is_file() or OUTPUT.read_text(encoding="utf-8") != payload:
            raise SystemExit("Article catalog is missing or stale. Run: python scripts/build_catalog.py")
        print("Article catalog is up to date.")
        return 0
    OUTPUT.write_text(payload, encoding="utf-8")
    print(f"Generated {OUTPUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
