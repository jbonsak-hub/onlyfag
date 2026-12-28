#!/usr/bin/env python3
"""Refresh awards.json and awards-sources.txt. Usage: python3 build_awards.py OUTPUT_DIR.

No API key or third-party Python packages required. Join by exact IMDb title ID,
including the tt prefix. Values [wins, nominations, picture, flags] count
competitive Oscars (wins included in nominations). Picture is 2 for Best
Picture winner, 1 for nominee, 0 otherwise. Flags are bitwise OR of OTHER.
"""
import argparse
from collections import defaultdict
import csv
import io
import json
from pathlib import Path
import re
from urllib.request import urlopen

OSCARS = "https://raw.githubusercontent.com/DLu/oscar_data/main/"
KOMETA = "https://raw.githubusercontent.com/Kometa-Team/IMDb-Awards/master/"
OTHER = {
    1: ("0223", "Primetime Emmy", {"primetime emmy"}),
    2: ("0292", "Golden Globe", {"golden globe"}),
    4: ("0123", "BAFTA", None),  # Film and television, omit interactive and games
    8: ("0147", "Gullpalmen", {"palme d'or"}),
    16: ("0245", "Filmfare", None),
}


def read(url):
    with urlopen(url, timeout=35) as response:
        return response.read().decode("utf-8-sig")


def other_winners(source, event, selected):
    # Kometa stores title IDs on single-line, YAML flow-style winner lists.
    # Match only those and the containing award name. Never execute source data.
    enabled = False
    for line in source.splitlines():
        if line.startswith("  ") and not line.startswith("   "):
            award = line.strip().rstrip(":").strip('"')
            enabled = selected is None or award in selected
            if event == "0123" and re.search("games|interactive|esports", award):
                enabled = False
        if enabled and line.startswith("      winner:"):
            match = re.fullmatch(r"      winner: \[([t0-9, ]*)\]\s*", line)
            if not match:
                raise ValueError(f"Unexpected Kometa format for {event}")
            yield from re.findall(r"tt[0-9]{7,}", match[1])


def build():
    out = defaultdict(lambda: [0, 0, 0, 0])
    ceremonies = set()
    for row in csv.DictReader(io.StringIO(read(OSCARS + "oscars.csv")), delimiter="\t"):
        if row["Class"] in {"SciTech", "Special"}:
            continue
        won = row["Winner"] == "True"
        # The Academy retains disqualified entries and some unofficial
        # write-ins. The second ceremony had winners but no official nominees.
        if not won and "NOT AN OFFICIAL NOMINATION" in (row["Note"] or ""):
            continue
        ceremonies.add(int(row["Ceremony"]))
        for imdb in set(row["FilmId"].split("|")):
            if not re.fullmatch(r"tt[0-9]{7,}", imdb):
                continue
            record = out[imdb]
            record[0] += int(won)
            record[1] += 1
            if row["CanonicalCategory"] == "BEST PICTURE":
                record[2] = 2 if won else 1

    for flag, (event, name, selected) in OTHER.items():
        raw = read(KOMETA + f"events/ev000{event}.yml")
        winners = set(other_winners(raw, event, selected))
        if len(winners) < (65 if flag == 8 else 550):
            raise ValueError(f"Incomplete data for {name}: {len(winners)}")
        for imdb in winners:
            out[imdb][3] |= flag
        print(f"{name}: {len(winners)}")

    # Do not replace good data when a source is missing or changed its format.
    expected = {
        "tt0111161": [0, 7, 1],  # The Shawshank Redemption
        "tt0120338": [11, 14, 2],  # Titanic
        "tt15398776": [7, 13, 2],  # Oppenheimer
        "tt27714581": [1, 9, 1],  # Affeksjonsverdi
        "tt31193180": [4, 16, 1],  # Sinners
        "tt30144839": [6, 13, 2],  # One Battle After Another
    }
    for imdb, counts in expected.items():
        if out.get(imdb, [])[:3] != counts:
            raise ValueError(f"Oscar data check failed for {imdb}")
    for imdb, flags in {"tt0903747": 3, "tt6751668": 12, "tt1187043": 16}.items():
        if out[imdb][3] & flags != flags:
            raise ValueError(f"Missing prize for {imdb}")
    if sum(row[2] == 2 for row in out.values()) < 98 or len(out) < 7000:
        raise ValueError("Incomplete award data")
    print(f"Oscar nominations: {sum(v[1] > 0 for v in out.values())} titles")
    print(f"Oscar wins: {sum(v[0] > 0 for v in out.values())} titles")
    print(f"Best picture wins: {sum(v[2] == 2 for v in out.values())} titles")
    print(f"Total: {len(out)} titles")
    notices = f"""Priser og nominasjoner

Oscar, utdeling nr. {min(ceremonies)}–{max(ceremonies)}
https://github.com/DLu/oscar_data
Vi teller ordinære konkurransekategorier. Vinnere inngår i nominasjonstallet.
Uoffisielle og trukne nominasjoner er utelatt, sammen med ærespriser og
vitenskapelige og tekniske spesialpriser. For utdelinger uten offisielle
nominasjoner er kun vinnerne med.

Andre priser
https://github.com/Kometa-Team/IMDb-Awards
Vi registrerer seire ved Primetime Emmy, Golden Globe, BAFTA (film og TV)
og Filmfare, og Gullpalmen for beste langfilm i Cannes. Prisene inkluderer
utmerkelser for individuelle bidrag til en film eller serie.

Alle koblinger bygger på identiske IMDb-ID-er. Data kan mangle dersom en
tittel ikke har en ID, en pris er knyttet til en enkelt episode, eller
utdelingen ennå ikke er komplett i kilden. Et manglende treff sier derfor
ikke sikkert om en film eller serie har vunnet en pris.

DLu/oscar_data
{read(OSCARS + "LICENSE").strip()}

Kometa-Team/IMDb-Awards
{read(KOMETA + "LICENSE").strip()}
"""
    if "BSD 2-Clause License" not in notices or "MIT License" not in notices:
        raise ValueError("Check updated source licences before publishing")
    return out, notices


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    folder = parser.parse_args().destination
    data, sources = build()
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "awards-sources.txt").write_text(sources, encoding="utf-8")
    (folder / "awards.json").write_text(
        json.dumps(data, separators=(",", ":"), sort_keys=True) + "\n", encoding="utf-8"
    )
