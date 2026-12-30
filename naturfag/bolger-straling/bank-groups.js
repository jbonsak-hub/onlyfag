// The themes and the order of the exercises in the step-by-step banks. Topics
// that set the theme on the questions themselves are not listed here.
const groups={
  bolger:[
    ['Se på bølgen','bw-mal bw-sorter bw-band'],
    ['Fart og bølgelengde','bw-and bw-basseng wv-b14'],
    ['Lyd','bw-lyder bw-kapplop bw-flasker bw-torden bw-sonar'],
    ['Når bølgen endrer seg','bw-streng bw-tsunami wv-b17']
  ],
  fenomener:[
    ['Refleksjon','wf-speil wf-helspeil'],
    ['Brytning','wf-hegre wf-stoff wf-overgang'],
    ['Bøyning','wf-havn wf-dor'],
    ['Interferens','wf-stille wf-hoyttalere'],
    ['Resonans','wf-huske wf-vinglass'],
    ['Doppler','wf-sirene wf-ringer'],
    ['Alt sammen','wf-fenomener']
  ],
  em:[
    ['Spekteret','em-ting em-15 em-bilder'],
    ['Farger','em-kode em-piksel em-19'],
    ['Lys er fotoner','em-energi em-atom em-16'],
    ['Stråling i bruk','em-natt em-klokke em-ovn em-bil'],
    ['Regn med lys','em-03 em-04 em-17']
  ],
  atomer:[
    ['Elektroner skifter nivå','atom-01 atom-02 at-tegning atom-03 atom-08 atom-16 atom-17 atom-10 at-sti'],
    ['Spektrallinjer','atom-04 at-kilder atom-07 atom-18 atom-06 atom-15'],
    ['Lag lyset selv','at-rakett atom-21 atom-22 at-kopi'],
    ['Fotonenergi','at-duell atom-19 atom-20 at-stjerner'],
    ['Fysikk 1','atom-05 atom-13 atom-12 at-linje']
  ],
  universet:[
    ['Lys og avstand','un-sted un-avstand un-romvesen'],
    ['Farge og temperatur','ce-u-05 ce-u-17 ce-u-15'],
    ['Stjernelivet','un-kjerne un-liv'],
    ['Linjer i stjernelyset','ce-u-18 ce-u-07 ce-u-08 un-ferd'],
    ['Big Bang','un-utvid ce-u-16 un-antenne un-kalender un-spor']
  ],
  kommunikasjon:[
    ['Fra melding til bølge','ko-vei ko-data ko-les'],
    ['Radio og Wi-Fi','com-09 ko-kanal com-07 ko-ruter'],
    ['Dekning og støy','ko-mast ko-tur com-08 ko-rett'],
    ['Forsinkelse','ko-satellitt com-10']
  ]
};

// A question that is missing from the list keeps its place at the end.
export function arrangeQuestions({id,questions}) {
  if (!groups[id]) return questions;
  const theme=new Map(groups[id].flatMap(([title,ids])=>ids.split(' ').map(question=>[question,title])));
  const place=[...theme.keys()],at=({id})=>place.includes(id)?place.indexOf(id):place.length;
  return questions.map(q=>({...q,group:theme.get(q.id)??'Flere oppgaver'})).sort((a,b)=>at(a)-at(b));
}
