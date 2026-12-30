import json,subprocess,sys
def q(s,**v):
    r=subprocess.run(['curl','-s','-m','55','https://atlas.hks.harvard.edu/api/graphql','-H','Content-Type: application/json','--data-binary','@-'],input=json.dumps({'query':s,'variables':v}).encode(),capture_output=True).stdout
    return json.loads(r)
if __name__=='__main__':
    for t in ['CountryYear','CountryProductYear','CountryCountryYear','Product','LocationCountry','ProductYear','CountryCountryProductYear','DataAvailability','Metadata','DataFlags']:
        d=q('{__type(name:"%s"){fields{name type{name kind ofType{name}}}}}'%t); print(t,[f['name'] for f in d['data']['__type']['fields']])
    print(q('{metadata{serverName ingestionDate ingestionCommit apiCommit}}'))
    print(str(q('{countryYear(countryId:578,productClass:HS92,yearMin:2021,yearMax:2025){year}}'))[:600])
    print(str(q('{countryProductYear(countryId:578,productClass:HS92,productLevel:4,yearMin:2024,yearMax:2024){productId exportValue}}'))[:300])
