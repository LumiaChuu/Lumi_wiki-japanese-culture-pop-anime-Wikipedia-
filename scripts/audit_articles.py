#!/usr/bin/env python3
"""Audit article structure and SEO metadata using only the Python standard library."""
from __future__ import annotations

from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
ARTICLES = ROOT / "articles"
UTILITY_PAGES = {
    "404.html",
    "about.html",
    "guestbook.html",
    "links.html",
    "under-construction.html",
}


class ArticleParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.description = ""
        self.h1_count = 0
        self._in_title = False
        self._title_parts: list[str] = []
        self.reference_heading = False
        self._heading_level: int | None = None
        self._heading_parts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if tag == "title":
            self._in_title = True
        elif tag == "meta" and values.get("name", "").lower() == "description":
            self.description = (values.get("content") or "").strip()
        elif tag == "h1":
            self.h1_count += 1
        elif tag in {"h2", "h3"}:
            self._heading_level = int(tag[1])
            self._heading_parts = []

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self._in_title = False
            self.title = " ".join("".join(self._title_parts).split())
        elif tag in {"h2", "h3"} and self._heading_level == int(tag[1]):
            heading = " ".join("".join(self._heading_parts).split()).casefold()
            if heading in {"referensi", "references", "sumber", "daftar pustaka"}:
                self.reference_heading = True
            self._heading_level = None

    def handle_data(self, data: str) -> None:
        if self._in_title:
            self._title_parts.append(data)
        if self._heading_level is not None:
            self._heading_parts.append(data)


def main() -> int:
    pages = sorted(ARTICLES.glob("*.html"))
    if not pages:
        raise SystemExit("No article pages found.")

    errors: list[str] = []
    warnings: list[str] = []
    titles: dict[str, list[str]] = defaultdict(list)

    for page in pages:
        parser = ArticleParser()
        parser.feed(page.read_text(encoding="utf-8"))
        relative = page.relative_to(ROOT).as_posix()

        if not parser.title:
            errors.append(f"{relative}: missing <title>")
        else:
            titles[parser.title.casefold()].append(relative)

        if not parser.description:
            errors.append(f"{relative}: missing meta description")
        elif len(parser.description) > 170:
            warnings.append(f"{relative}: meta description is longer than 170 characters")

        if parser.h1_count != 1:
            errors.append(f"{relative}: expected exactly one <h1>, found {parser.h1_count}")

        if page.name not in UTILITY_PAGES and not parser.reference_heading:
            warnings.append(f"{relative}: no References/Referensi section detected")

    for title, files in titles.items():
        if len(files) > 1:
            errors.append(f"duplicate title {title!r}: {', '.join(files)}")

    for warning in warnings:
        print(f"WARNING: {warning}")
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        raise SystemExit(f"Article audit failed with {len(errors)} error(s) and {len(warnings)} warning(s).")

    print(
        f"Article audit passed ({len(pages)} pages; "
        f"{len(warnings)} editorial warning(s))."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
