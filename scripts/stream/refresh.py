"""Refresh the oldest quarter at a respectful pace. Never publish partial downloads."""
from datetime import date
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

import build
import build_awards
import catalog
import languages
import netflix_no
import norsk

def read(path):
    return json.loads(path.read_text())

def update(previous,output,cache,offline=False):
    def old(name):
        path=previous/(name+'.json')
        return read(path if path.exists() else build.HERE/path.name)

    start=old('start')
    checked=start.get('checked',[start['stamp']]*4)
    lists_checked=start.get('listsChecked',start['stamp'])
    batch=min([3,0,1,2],key=lambda k:checked[k])
    stamp=build.NOW.isoformat(timespec='seconds')
    print('Batch',batch,'of 0–3',catalog.slices(batch),flush=True)
    items=[]
    for i in range(start['parts']):
        part=old('part-'+str(i))
        if part['stamp']!=start['stamp']:
            raise ValueError('Mixed base snapshots')
        items.extend(x for x in part['items'] if x['id'].startswith('t'))
    if len(items)!=start['count']-start['extras']:
        raise ValueError('Incomplete base snapshot')
    years={y for lo,hi in catalog.slices(batch) if lo for y in range(lo,hi+1)}
    rows=catalog.collect(cache,batch)
    affected=[x for x in items if x.get('y') in years]
    fresh=sum(r['content']['originalReleaseYear'] in years for r in rows.values())
    if fresh<len(affected)*.85:
        raise ValueError('Incomplete year range')
    preserved=[x for x in items if x.get('y') not in years and x['id'] not in rows]
    if batch==3:
        ranks={item['id']:n for n,item in enumerate(catalog.section(0,0,cache),1)}
    else:
        ranks={item['id']:item['rank'] for item in items if 'rank' in item}

    lists,lang,nb,prizes=map(old,['netflix','languages','norsk','awards'])
    if not offline and batch==3:
        try:
            new=netflix_no.collect()
            if len(new)<.65*len(lists):
                raise ValueError('Incomplete lists')
            lists,lists_checked=new,stamp
        except (OSError,ValueError) as exc:
            print('Netflix comparison postponed:',exc)
    if not offline:
        # Enrichment cannot make a complete offer update fail.
        sources=[('norsk',lambda:norsk.collect(rows),nb)]
        if date.today().day in (1,15):
            sources.append(('languages',lambda:languages.collect(rows),lang))
            if batch==3:
                sources.append(('awards',lambda:build_awards.build()[0],prizes))
        else:
            sources.append(('languages',lambda:languages.fill_wikidata(
                {k:v for k,v in rows.items() if k not in lang},{}),lang))
        for name,source,existing in sources:
            try:
                existing.update(source())
            except Exception as exc:
                print('Refresh postponed:',name,type(exc).__name__)
    build.NORWEGIAN=nb
    build.AWARDS=prizes
    checked[batch]=stamp
    build.generate(rows,lists,lang,output,preserved=preserved,ranks=ranks,
                   checked=checked,lists_checked=lists_checked)
    for name,data in [('languages',lang),('norsk',nb),('awards',prizes),('netflix',lists)]:
        (output/(name+'.json')).write_text(json.dumps(data,sort_keys=True,ensure_ascii=False,separators=(',',':'))+'\n')

if __name__=='__main__':
    with TemporaryDirectory() as cache:
        update(Path(sys.argv[1]),Path(sys.argv[2]),Path(cache))
