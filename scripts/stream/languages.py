"""Index principal original language by exact TMDB ID + media type, then IMDb ID.

Usage: python3 languages.py /path/to/stream/pages/ languages.json [zip-cache-dir]
Refresh periodically, independently of the daily offer update. No titles, descriptions
or artwork are saved in this index, only the ID and the short language code.
"""
from collections import defaultdict
import csv
import io
import json
import re
import shutil
import sys
import tempfile
import time
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from zipfile import ZipFile

SOURCE = {
    'tm': 'asaniczka/tmdb-movies-dataset-2023-930k-movies',
    'ts': 'asaniczka/full-tmdb-tv-shows-dataset-2023-150k-shows',
}
WIKIDATA = """
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
SELECT DISTINCT ?id ?iso WHERE {
   VALUES ?id { IDS }
   ?item wdt:P345 ?id ; wdt:P364 ?lang .
   ?lang wdt:P218 ?iso .
}
"""


def normalize(language):
    if not re.fullmatch('[a-z]{2}', language) or language in ('xx', 'sh'):
        return ''
    return {'cn':'yue', 'nb':'no', 'nn':'no'}.get(language, language)


def fill_wikidata(nodes, languages):
    """Add a language only where a single unambiguous language was found."""
    need = defaultdict(list)
    for key, item in nodes.items():
        external = item['content'].get('externalIds') or {}
        imdb = external.get('imdbId') or ''
        if key not in languages and re.fullmatch('tt[0-9]{7,}', imdb):
            need[imdb].append(key)
    ids = sorted(need)
    for start in range(0, len(ids), 2000):
        batch = ids[start:start+2000]
        query = WIKIDATA.replace('IDS', ' '.join(json.dumps(i) for i in batch))
        req = Request('https://qlever.dev/api/wikidata',
                      data=urlencode({'query':query}).encode(),
                      headers={'User-Agent':'OnlyFag/1.0 (+https://onlyfag.no/stream/)',
                               'Accept':'application/sparql-results+json'})
        if start:
            time.sleep(1)
        with urlopen(req, timeout=45) as response:
            matches = json.load(response)['results']['bindings']
        found = defaultdict(set)
        for match in matches:
            found[match['id']['value']].add(normalize(match['iso']['value']))
        for imdb, codes in found.items():
            if len(codes) == 1 and '' not in codes:
                for key in need[imdb]:
                    languages[key] = next(iter(codes))
    return languages


def collect(nodes, cache=None):
    result = {}
    csv.field_size_limit(2**23)
    with tempfile.TemporaryDirectory() as td:
        for kind, dataset in SOURCE.items():
            need = defaultdict(list)
            for key, value in nodes.items():
                if not key.startswith(kind):
                    continue
                external = value['content'].get('externalIds') or {}
                if external.get('tmdbId'):
                    need[str(external['tmdbId'])].append(key)
            path = Path(cache or td) / (dataset.split('/')[-1] + '.zip')
            if not path.exists():
                url = 'https://www.kaggle.com/api/v1/datasets/download/' + dataset
                with urlopen(url, timeout=120) as src, path.open('wb') as dest:
                    shutil.copyfileobj(src, dest)
            with ZipFile(path) as archive:
                name, = [f for f in archive.namelist() if f.endswith('.csv')]
                with archive.open(name) as data:
                    rows = csv.reader(io.TextIOWrapper(data, encoding='utf-8-sig', newline=''))
                    header = next(rows)
                    id_col, lang_col = header.index('id'), header.index('original_language')
                    for row in rows:
                        if len(row) != len(header) or row[id_col] not in need:
                            continue
                        lang = normalize(row[lang_col])
                        if lang:
                            for key in need[row[id_col]]:
                                result[key] = lang
            print(dataset, sum(k.startswith(kind) for k in result), '/', len(need))
    return fill_wikidata(nodes, result)


if __name__ == '__main__':
    nodes = {i['id']: i for p in Path(sys.argv[1]).glob('*.json') for i in json.loads(p.read_text())}
    langs = collect(nodes, sys.argv[3] if len(sys.argv) > 3 else None)
    print('Total including Wikidata:', len(langs), '/', len(nodes))
    if not langs or len(langs) < len(nodes)*.65:
        raise RuntimeError('Language coverage unexpectedly low')
    Path(sys.argv[2]).write_text(json.dumps(langs, ensure_ascii=False, separators=(',', ':'), sort_keys=True) + '\n')
