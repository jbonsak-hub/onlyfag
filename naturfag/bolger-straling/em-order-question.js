import {createOrderFigure} from './order-question.js?v=20261129-atomovinger';

const bands = {
  radio:'Radiobølger',
  micro:'Mikrobølger',
  infrared:'Infrarød stråling',
  visible:'Synlig lys',
  ultraviolet:'Ultrafiolett stråling',
  xray:'Røntgenstråling',
  gamma:'Gammastråling'
};
const frequencyOrder = ['radio','micro','infrared','visible','ultraviolet','xray','gamma'];
const bankOrder = ['xray','radio','visible','gamma','infrared','ultraviolet','micro'];

export const emOrderQuestion = {
  id:'em-15',type:'sort',level:'Start',
  ...createOrderFigure({
    items:bands,solution:frequencyOrder,bankOrder,startLabel:'Lavest frekvens',endLabel:'Høyest frekvens',
    axisLabel:'Plasser fra lavest til høyest frekvens',countLabel:'sju'
  }),
  prompt:'Plasser de sju delene av det elektromagnetiske spekteret i rekkefølge fra lavest til høyest frekvens. Dra brikkene, eller velg en brikke og deretter en plass.',
  answer:'Frekvensen øker i rekkefølgen <strong>radiobølger → mikrobølger → infrarød stråling → synlig lys → ultrafiolett stråling → røntgenstråling → gammastråling</strong>. Bølgelengden blir kortere. Mikrobølger er en del av radiobølgeområdet og står som egen gruppe i denne oversikten.<br>Huskeregel fra høyest til lavest frekvens: <strong>GRUS I MIKRO-RADIO</strong>.'
};
