"""Norwegian search aliases from Wikidata's Bokmål labels via QLever.
Usage: python3 norsk.py /path/to/stream/pages/ norsk.json
"""
from collections import defaultdict
import json
from pathlib import Path
import re
import sys
import time
from urllib.parse import urlencode
from urllib.request import Request, urlopen

WIKIDATA = """
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT DISTINCT ?id ?title WHERE {
   VALUES ?id { IDS }
   ?item wdt:P345 ?id ; rdfs:label ?title .
   FILTER (LANG(?title) = "nb")
}
"""


def collect(nodes):
    need = defaultdict(list)
    result = {}
    for key, item in nodes.items():
        external = item['content'].get('externalIds') or {}
        imdb = external.get('imdbId') or ''
        if re.fullmatch('tt[0-9]{7,}', imdb):
            need[imdb].append(key)
    ids = sorted(need)
    for start in range(0, len(ids), 3500):
        batch = ids[start:start+3500]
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
            found[match['id']['value']].add(match['title']['value'])
        for imdb, titles in found.items():
            if len(titles) == 1:
                title = next(iter(titles))
                for key in need[imdb]:
                    content = nodes[key]['content']
                    known = [content['title'],content['originalTitle'],nodes[key]['en']['title']]
                    if title.casefold() not in [s.casefold() for s in known if s]:
                        result[key] = title
    return result


if __name__ == '__main__':
    nodes = {i['id']:i for p in Path(sys.argv[1]).glob('*.json') for i in json.loads(p.read_text())}
    norsk = collect(nodes)
    print('Alternative titles:', len(norsk), '/', len(nodes))
    if not norsk or len(norsk) < len(nodes)*.03:
        raise RuntimeError('Norwegian alias coverage unexpectedly low')
    Path(sys.argv[2]).write_text(json.dumps(norsk, ensure_ascii=False, separators=(',', ':'), sort_keys=True) + '\n')
