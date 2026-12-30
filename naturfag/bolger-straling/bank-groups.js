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
    ['Elektroner skifter nivå','atom-01 atom-02 atom-03 atom-08 atom-17 atom-16 atom-10'],
    ['Spektrallinjer','atom-04 atom-06 atom-07 atom-15 atom-18'],
    ['Lag lyset selv','atom-21 atom-22'],
    ['Fotonenergi','atom-19 atom-20'],
    ['Fysikk 1','atom-05 atom-12 atom-13']
  ],
  universet:[
    ['Lys og avstand','un-sted un-avstand un-romvesen'],
    ['Farge og temperatur','ce-u-05 ce-u-17 ce-u-15'],
    ['Stjernelivet','un-kjerne un-liv'],
    ['Linjer i stjernelyset','ce-u-18 ce-u-07 ce-u-08 un-ferd'],
    ['Big Bang','un-utvid ce-u-16 un-antenne un-kalender un-spor']
  ],
  kommunikasjon:[
    ['Fra melding til bølge','com-01 com-02 com-03 com-04 com-05'],
    ['Mobil og trådløst nett','com-06 com-09 com-07 com-08 com-10'],
    ['Dekning','com-12 com-11']
  ]
};

// A question that is missing from the list keeps its place at the end.
export function arrangeQuestions({id,questions}) {
  if (!groups[id]) return questions;
  const theme=new Map(groups[id].flatMap(([title,ids])=>ids.split(' ').map(question=>[question,title])));
  const place=[...theme.keys()],at=({id})=>place.includes(id)?place.indexOf(id):place.length;
  return questions.map(q=>({...q,group:theme.get(q.id)??'Flere oppgaver'})).sort((a,b)=>at(a)-at(b));
}
