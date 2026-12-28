"""Build an atomic Norwegian snapshot. A failed source never erases the published index."""
from datetime import date
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from urllib.request import urlopen

import build
import build_awards
import catalog
import languages
import netflix_no
import norsk

BASE = 'https://raw.githubusercontent.com/jbonsak-hub/onlyfag/stream-data/'

def old(name, fallback):
    try:
        with urlopen(BASE+name+'.json',timeout=20) as res:
            return json.load(res)
    except (OSError,ValueError):
        return fallback

def update(output):
    with TemporaryDirectory() as folder:
        rows=catalog.collect(Path(folder))
    lists=netflix_no.collect()
    lang=old('languages',json.loads((build.HERE/'languages.json').read_text()))
    nb=old('norsk',build.NORWEGIAN)
    prizes=old('awards',build.AWARDS)
    if date.today().day in (1,15):
        for name,source,existing in [('languages',lambda:languages.collect(rows),lang),
                                     ('norsk',lambda:norsk.collect(rows),nb),
                                     ('awards',lambda:build_awards.build()[0],prizes)]:
            try:
                new=source()
                if len(new)>=.8*len(existing):
                    existing.update(new)
            except Exception as exc:
                print('Refresh postponed:', name, type(exc).__name__)
    else:
        # Check new additions without downloading the complete language tables.
        new={k:v for k,v in rows.items() if k not in lang}
        try:
            languages.fill_wikidata(new,lang)
        except (OSError, ValueError, KeyError):
            print('Could not enrich new records. Keeping known languages.')
    build.NORWEGIAN=nb
    build.AWARDS=prizes
    build.generate(rows,lists,lang,output)
    for name,data in [('languages',lang),('norsk',nb),('awards',prizes)]:
        (output/(name+'.json')).write_text(json.dumps(data,sort_keys=True,ensure_ascii=False,separators=(',',':'))+'\n')

if __name__=='__main__':
    update(Path(sys.argv[1]))
