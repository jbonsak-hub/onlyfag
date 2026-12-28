"""Collect a current index of Norwegian subscription and free offers. No credentials."""
import json
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

PROVIDERS = ['nfx','dnp','mxx','prv','atp','vip','nrk','st2','sst','bbo','mbi',
             'cru','fmt','ptv','str','hay','snx','hoc','cts','cnt']
QUERY = """
{ popularTitles(country:NO,first:100,after:CURSOR,filter:{
    packages:PROVIDERS,monetizationTypes:[FLATRATE,FREE,ADS] RANGE
}) { totalCount pageInfo { endCursor hasNextPage }
    edges { node { id ... on MovieOrShow {
        content(country:NO,language:"nb") {
          title originalTitle originalReleaseYear originalReleaseDate genres {shortName}
          fullPath posterUrl scoring {imdbScore imdbVotes tmdbScore}
          runtime ageCertification productionCountries externalIds {imdbId tmdbId}
          actors:credits(role:ACTOR,first:4) {name}
          directors:credits(role:DIRECTOR,first:2) {name}
        }
        en:content(country:NO, language:"en"){title}
        offers(country:NO,platform:WEB,filter:{monetizationTypes:[FLATRATE,FREE,ADS]}) {
           package {shortName} standardWebURL monetizationType audioLanguages
           subtitleLanguages availableFromTime availableToTime
        }
    } } }
} }
""".replace('PROVIDERS',json.dumps(PROVIDERS))

def fetch(where, cursor):
    query = QUERY.replace('CURSOR', json.dumps(cursor)).replace('RANGE',where)
    req = Request('https://apis.justwatch.com/graphql',json.dumps({'query':query}).encode(),
                  {'Content-Type':'application/json','User-Agent':'OnlyFag/1.0 (+https://onlyfag.no/stream/)'})
    for attempt in range(5):
        try:
            time.sleep(.45)
            with urlopen(req,timeout=50) as resp:
                result = json.load(resp)
            if result.get('errors'):
                raise ValueError(str(result['errors'])[:250])
            return result['data']['popularTitles']
        except (URLError, TimeoutError, ValueError, ConnectionError) as err:
            if attempt == 4 or isinstance(err,HTTPError) and err.code in (401,403):
                raise
            time.sleep(30 if isinstance(err,HTTPError) and err.code == 429 else 2**(attempt+1))

def section(lo,hi,cache,kind=''):
    key = f'{lo}-{hi}{kind}'
    path = cache / (key+'.json')
    if path.exists():
        return json.loads(path.read_text())
    where = f',releaseYear:{{min:{lo},max:{hi}}}' if lo else ''
    if kind:
        where += ',objectTypes:['+kind+']'
    page = fetch(where, None)
    total = page['totalCount']
    # The popularity chart is limited. Partition the full index by premiere year.
    if total>2000 and lo:
        if lo < hi:
            mid = (lo+hi)//2
            return section(lo,mid,cache)+section(mid+1,hi,cache)
        if not kind:
            return section(lo,hi,cache,'MOVIE')+section(lo,hi,cache,'SHOW')
        raise RuntimeError(f'Year {lo} needs a smaller section')
    print(key, total, flush=True)
    items = []
    # The global chart gives the first 1000 titles their Norwegian popularity order.
    limit = total if lo else min(1000,total)
    while True:
        items.extend(edge['node'] for edge in page['edges'])
        if len(items)>=limit or not page['pageInfo']['hasNextPage'] or not page['edges']:
            break
        page = fetch(where, page['pageInfo']['endCursor'])
    if len(items) < .98*limit:
        raise RuntimeError(f'Incomplete section {key}: {len(items)}/{limit}')
    path.write_text(json.dumps(items,ensure_ascii=False))
    return items

def collect(cache):
    cache.mkdir(exist_ok=True,parents=True)
    slices = [(0,0),(1870,1979),(1980,1994),(1995,2003),(2004,2008),(2009,2011),
              (2012,2013),(2014,2015)] + [(y,y) for y in range(2016,date.today().year+1)]
    with ThreadPoolExecutor(max_workers=2) as pool:
        groups = pool.map(lambda years: section(*years,cache),slices)
        return {row['id']:row for group in groups for row in group}

if __name__=='__main__':
    import sys
    print(len(collect(Path(sys.argv[1]))))
