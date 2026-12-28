"""Compare Netflix Norway's public genre lists in English and Norwegian.

collect() returns {netflix_id: [en_title, nb_title, [topic,...], "MOVIE"|"SHOW", poster_url]}.
An empty title means absent from the sampled lists in that locale. Netflix
curates the lists. This is not proof of a restriction, audio or subtitle track.
Both URLs use Norway. Topic codes describe list membership, not origin.
"""

import gzip
import html
import json
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen

TOPICS = {
    "bollywood": 5480,   # Bollywood films
    "hi": 107461,        # Hindi films & TV
    "ta": 107469,        # Tamil films & TV
    "ml": 107463,        # Malayalam films & TV
    "south": 81404071,   # South Indian cinema
    "ko-film": 5685,     # Korean movies
    "ko-tv": 67879,      # Korean series
}
FORMATS = {"Movie": "MOVIE", "TVSeries": "SHOW"}
LD_JSON = re.compile(r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', re.I | re.S)
TITLE = re.compile(r"https://www\.netflix\.com/(?:no(?:-en)?/)?title/(\d+)/?(?:\?.*)?")
CARD = re.compile(r'<a\b[^>]*href="https://www\.netflix\.com/(?:no|no-en)/title/(\d+)"[^>]*>(.*?)</a>', re.S)
POSTER = re.compile(r'background-image:\s*url\((https://[a-z0-9.-]+\.nflxso\.net/dnm/[^)"<>\s]+)\)')


def _parse(page):
    posters = {}
    for key, card in CARD.findall(page):
        match = POSTER.search(card)
        if match:
            posters[key] = html.unescape(match[1])
    rows = {}
    for block in LD_JSON.findall(page):
        data = json.loads(block)
        if not isinstance(data, dict) or data.get("@type") != "ItemList":
            continue
        for entry in data.get("itemListElement", []):
            item = entry.get("item", {})
            match = TITLE.fullmatch(item.get("url", ""))
            title = (item.get("name") or "").strip()
            kind = FORMATS.get(item.get("@type"))
            if match and title and kind:
                rows[match[1]] = (title, kind, posters.get(match[1], ""))
    if not rows:
        raise ValueError("Missing Netflix genre list")
    return rows


def _fetch(locale, genre):
    url = f"https://www.netflix.com/{locale}/browse/genre/{genre}"
    request = Request(url, headers={"Accept-Encoding": "gzip"})
    for attempt in range(2):
        try:
            with urlopen(request, timeout=22) as response:
                if response.geturl().rstrip("/") != url:
                    raise ValueError(f"Unexpected Netflix redirect for {locale}/{genre}")
                page = response.read()
                if response.headers.get("Content-Encoding") == "gzip":
                    page = gzip.decompress(page)
            return _parse(page.decode("utf-8"))
        except (OSError, ValueError) as exc:
            if attempt or getattr(exc, "code", None) in (403, 404, 429):
                raise
            time.sleep(2)


def collect():
    """Always compare complete pairs. Fail if the two core Hindi lists are unavailable."""
    result = {}
    with ThreadPoolExecutor(max_workers=2) as pool:
        for code, genre in TOPICS.items():
            pair = [pool.submit(_fetch, locale, genre) for locale in ("no-en", "no")]
            try:
                lists = [job.result() for job in pair]
            except (OSError, ValueError) as exc:
                if code in ("bollywood", "hi") or getattr(exc, "code", None) in (403, 429):
                    raise
                print(f"Skipping both Netflix lists for {code}: {exc}", file=sys.stderr)
                continue
            for pos, titles in enumerate(lists):
                for key, (title, kind, poster) in titles.items():
                    row = result.setdefault(key, ["", "", [], kind, ""])
                    row[pos] = title
                    row[4] = row[4] or poster
                    if code not in row[2]:
                        row[2].append(code)
    return result


if __name__ == "__main__":
    print(json.dumps(collect(), ensure_ascii=False, separators=(",", ":")))
