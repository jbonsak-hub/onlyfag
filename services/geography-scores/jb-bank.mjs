import seed from '../../assets/geography/mapwiz-levels.json' with {type:'json'};
import states from '../../assets/geography/us-capitals.json' with {type:'json'};
import {data} from './mapwiz-live.mjs';
import '../../assets/geography/quiz-assets/place-pools.js';
import '../../assets/geography/jb-place-clues.js';
import '../../assets/geography/jb-city-clues.js';
import '../../assets/geography/jb-places.js';

export const jbBank=globalThis.JBPlaces.prepare(seed,data,states);
