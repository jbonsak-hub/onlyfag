"""Rebuild the public Norway index. Only publish after a complete validation pass."""
import argparse
from collections import Counter
from datetime import datetime, timezone, timedelta
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit, urlunsplit
from zoneinfo import ZoneInfo

import catalog
import netflix_no

HERE = Path(__file__).resolve().parent
NOW = datetime.now(timezone.utc)
OSLO = ZoneInfo('Europe/Oslo')
AWARDS = json.loads((HERE/'awards.json').read_text())
NORWEGIAN = json.loads((HERE/'norsk.json').read_text())
PARTS = 16

def date_time(s):
    return datetime.fromisoformat(s) if s else None

def calendar(s):
    return s.astimezone(OSLO).date().isoformat() if s else ''

def compact(data):
    return {k:v for k,v in data.items() if v}

def clean_url(raw):
    if not raw:
        return ''
    u = urlsplit(raw)
    if u.scheme!='https' or not u.hostname:
        return ''
    # Keep playback parameters, remove referral, ad and campaign parameters.
    keep = {'gti','showId','playableId','contentId','asin','id','v','videoId','video','locale','season','episode'}
    query = '&'.join(s for s in u.query.split('&') if s.split('=')[0] in keep)
    return urlunsplit((u.scheme,u.netloc,u.path,query,''))

def language(code):
    return {'nb':'no','nn':'no'}.get(code,code)

def offers(row):
    result = {}
    for offer in row['offers']:
        p = offer['package']['shortName']
        if p not in catalog.PROVIDERS:
            continue
        start,end = map(date_time,[offer['availableFromTime'],offer['availableToTime']])
        if (start and start>NOW) or (end and end<=NOW):
            continue
        url = clean_url(offer['standardWebURL'])
        mode = {'ADS':'ads','FREE':'free'}.get(offer['monetizationType'],'')
        if p in ['cnt','fmt']:
            mode='lib'
        if p=='nrk':
            mode='free'
        if p not in result:
            result[p]=compact(dict(u=url,m=mode,f=calendar(start)))
            if end:
                result[p].update(until=int(end.timestamp()),e=calendar(end-timedelta(microseconds=1)))
        info=result[p]
        if not end:
            info.pop('until',None)
            info.pop('e',None)
        elif info.get('until') and end.timestamp()>info['until']:
            info.update(until=int(end.timestamp()),e=calendar(end-timedelta(microseconds=1)))
        if start and calendar(start)<info.get('f','z'):
            info['f']=calendar(start)
        if not info.get('u') and url:
            info['u']=url
        for key,field in [('a','audioLanguages'),('s','subtitleLanguages')]:
            tracks = {language(lang) for lang in offer[field] or [] if lang}
            if tracks:
                info[key]=sorted(tracks.union(info.get(key,[])))
    return result

def convert(row,langs):
    key = row['id']
    c = row['content']
    ids = c['externalIds'] or {}
    score = c['scoring'] or {}
    imdb = ids.get('imdbId')
    alt = [c['originalTitle'],row['en']['title'],NORWEGIAN.get(key)]
    providers = offers(row)
    if not providers or not c['title']:
        return
    alt = list(dict.fromkeys(i for i in alt if i and i.casefold()!=c['title'].casefold()))
    poster = re.search(r'/poster/(\d+)',c['posterUrl'] or '')
    return compact(dict(id=key,t=c['title'],alt=alt,y=c['originalReleaseYear'],
        date=c['originalReleaseDate'],g=[g['shortName'] for g in c['genres']],
        c=c['productionCountries'],l=language(langs.get(key)),r=c['runtime'],age=c['ageCertification'],
        i=imdb,s=score.get('imdbScore'),v=score.get('imdbVotes'),
        tm=round(score.get('tmdbScore') or 0,1),w=AWARDS.get(imdb),
        p=int(poster[1]) if poster else None,j=c['fullPath'],
        actors=[a['name'] for a in c['actors']],dir=[d['name'] for d in c['directors']],
        o=providers))

def generate(rows,nf,langs,output,*,preserved=None,ranks=None,checked=None,lists_checked=None):
    result,matched = [],set()
    for row in rows.values():
        entry=convert(row,langs)
        if entry:
            result.append(entry)
    if preserved:
        result.extend(preserved)
    if ranks is not None:
        result.sort(key=lambda item:ranks.get(item['id'],1000000))
    for item in result:
        item.pop('rank',None)
        item.pop('nf',None)
        match = re.search(r'/title/([0-9]+)',item['o'].get('nfx',{}).get('u',''))
        nf_id = match[1] if match else ''
        if nf_id in nf:
            en,nb,topics = nf[nf_id][:3]
            matched.add(nf_id)
            item['nf']=['both' if en and nb else 'en' if en else 'nb',topics]
            for alt in (en,nb):
                if alt and alt.casefold()!=item['t'].casefold() and alt not in item.get('alt',[]):
                    item.setdefault('alt',[]).append(alt)
    counts = Counter(p for item in result for p in item['o'])
    print('Norwegian titles:',len(result),'offers:',counts)
    print('Language data:',sum('l' in i for i in result),'Netflix list matches:',len(matched))
    print('With Oscar nominations:',sum(bool(i.get('w') and i['w'][1]) for i in result))
    if (len(result)<18000 or min(counts[p] for p in catalog.PROVIDERS[:9])<100
                        or len(matched)<150 or counts['nfx']<3000):
        raise ValueError('Incomplete update, keep last published edition')
    # Suggestions in a public Netflix list alone do not establish current playback.
    # Keep these separately identified and opt-in, never invent scores or dates.
    for key,(en,nb,topics,kind,*art) in nf.items():
        if key in matched:
            continue
        result.append(compact(dict(id=('xs' if kind=='SHOW' else 'xm')+key,t=nb or en,
            alt=[en] if en and nb and en!=nb else [],art=art[0] if art else None,
            nf=['both' if en and nb else 'en' if en else 'nb',topics],
            o={'nfx':{'u':'https://www.netflix.com/title/'+key}})))
    stamp = NOW.isoformat(timespec='seconds')
    # Deterministic partitions minimise changes between snapshots. The first
    # screen loads independently of the rest of the index.
    sections=[[] for _ in range(PARTS)]
    for index,item in enumerate(result):
        if index<1000:
            item['rank']=index+1
        sections[int(item['id'][2:])%PARTS].append(item)
    output.mkdir(exist_ok=True,parents=True)
    for num,part in enumerate(sections):
        part.sort(key=lambda i:i['id'])
        content = ',\n'.join(json.dumps(i,ensure_ascii=False,separators=(',',':')) for i in part)
        (output/f'part-{num}.json').write_text('{"stamp":"'+stamp+'","items":[\n'+content+'\n]}\n')
    start = dict(stamp=stamp,version=1,count=len(result),extras=len(nf)-len(matched),
                 parts=PARTS,items=result[:36],providers=counts,
                 checked=checked or [stamp]*4,listsChecked=lists_checked or stamp)
    (output/'start.json').write_text(json.dumps(start,ensure_ascii=False,separators=(',',':'))+'\n')

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path)
    parser.add_argument('--cache',type=Path)
    parser.add_argument('--lists',type=Path)
    parser.add_argument('--languages',type=Path,default=HERE/'languages.json')
    options=parser.parse_args()
    with TemporaryDirectory() as folder:
        rows=catalog.collect(options.cache or Path(folder))
    lists=json.loads(options.lists.read_text()) if options.lists else netflix_no.collect()
    langs=json.loads(options.languages.read_text()) if options.languages.exists() else {}
    generate(rows,lists,langs,options.output)

if __name__=='__main__':
    main()
