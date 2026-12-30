// The seven topics. Each one loads its lesson, overview and exercises when it is opened.
const v='?v=20261230-ga1';
export const topics=[
  ['celler','Celler og DNA','M4 11C4 3 17 1 20.5 7S20 21 12 21 4 17 4 11ZM15 11.5a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0M17.5 7h.4M16 17h.4M7 8.5h.4'],
  ['protein','Proteinsyntesen','M2 19.5h20M4.5 16.5c-3-9 5.5-10.5 7.5-7.5s8.5-1 7.5 7.5ZM12 9V6l3.5-2.5L18.5 6 21 4.5'],
  ['deling','Celledeling','M9.5 12a5.5 6.5 0 1 1-6.5-6.3c3-.4 4.5 1.8 4.5 6.3M14.5 12a5.5 6.5 0 1 0 6.5-6.3c-3-.4-4.5 1.8-4.5 6.3M5.5 10v4M18.5 10v4'],
  ['mutasjon','Mutasjoner','M5 2c0 10 14 10 14 20M19 2q0 4-3.5 7M5 22q0-5 3.5-7M7 6h10M7 18h10M17.5 11.5l4 4m0-4-4 4'],
  ['arv','Arv og miljø','M4 3h6v6H4zM20.2 6a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0M10 6h3.8M12 6v6M6 16v-4h12v4M3 16h6v5H3zM21 18.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
  ['evolusjon','Evolusjon','M12 22V7m0 11-7-6V8m0 4 3.5-3.5M12 15l7-6V4m0 5 3-2.5M9 4l3 3 3-3'],
  ['biotek','Bioteknologi','M9 3h6m-5 0v7l-6.5 9q-1 2 1.5 2h14q2.5 0 1.5-2L14 10V3M7 15.5h10M10.5 12.5h.5M13 18.3h.5']
].map(([id,title,icon])=>({id,title,icon,
  start:()=>import(`./start/${id}.js${v}`).then(m=>m.lesson),
  overview:()=>import(`./fagstoff/${id}.js${v}`).then(m=>m.overview),
  bank:()=>import(`./bank/${id}.js${v}`).then(m=>m.questions)
}));
export const views=[['kom-i-gang','Kom i gang'],['fagstoff','Fagstoff'],['oppgaver','Oppgavebank'],['begreper','Begreper']];
