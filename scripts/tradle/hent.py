"""Henter handelsdata fra Harvards Atlas of Economic Complexity (HS92, fire siffer, varer og tjenester) til raa/."""
import json,os,time,concurrent.futures as cf
from typer import q
AAR=[1995,2000,2005,2010,2015,2020]
def lagre(n,d): json.dump(d,open('raa/'+n+'.json','w'),separators=(',',':'))
def forsok(s):
    for i in range(5):
        try:
            d=q(s)
            if d.get('data') and all(v is not None for v in d['data'].values()): return d['data']
            feil=str(d.get('errors'))[:160]
            if 'No objects' in feil: return None
        except Exception as e: feil=str(e)[:100]
        time.sleep(3*(i+1))
    print('FEIL',feil,s[:120],flush=True)
if __name__=='__main__':
    P=forsok('{a:productHs92(productLevel:1){productId code nameEn nameShortEn} b:productHs92(productLevel:2){productId code nameEn nameShortEn topParent{productId}} c:productHs92(productLevel:4){productId code nameEn nameShortEn productType naturalResource topParent{productId nameShortEn} parent{productId code}}}'); lagre('varer',P)
    L=forsok('{locationCountry{countryId iso3Code iso2Code nameEn nameShortEn formerCountry isTrusted inCp reportedServ}}'); lagre('land',L)
    lagre('verden',forsok('{productYear(productClass:HS92,productLevel:4,yearMin:2024,yearMax:2024){productId exportValue importValue}}'))
    def ett(l):
        i=l['countryId'].split('-')[1]
        if os.path.exists(f'raa/l{i}.json'): return
        d=forsok('{'+f'n:countryProductYear(countryId:{i},productClass:HS92,productLevel:4,yearMin:2024,yearMax:2024){{productId exportValue importValue}} p:countryCountryYear(countryId:{i},productClass:HS92,yearMin:2024,yearMax:2024){{partnerCountryId exportValue importValue}} y:countryYear(countryId:{i},productClass:HS92,yearMin:1995,yearMax:2024){{year exportValue importValue population gdp gdppc eci}}'+'}')
        h={}
        for a in AAR:
            r=forsok(f'{{t:countryProductYear(countryId:{i},productClass:HS92,productLevel:4,yearMin:{a},yearMax:{a}){{productId exportValue}}}}'); h[a]=[[x['productId'],x['exportValue']] for x in r['t'] if x['exportValue']] if r else []
        lagre(f'l{i}',{'id':i,'iso':l['iso3Code'],'d':d,'h':h}); return 1
    LL=[l for l in L['locationCountry'] if not l['formerCountry']]; t=time.time(); n=0
    with cf.ThreadPoolExecutor(4) as ex:
        for r in ex.map(ett,LL):
            n+=1
            if n%20==0: print(n,len(LL),round(time.time()-t),flush=True)
    print('FERDIG',flush=True)
