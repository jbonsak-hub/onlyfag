import {createLesson} from '../lesson-kit.js?v=20261230-bf1';
import {styles} from './style.js?v=20261230-bf1';
import {coreChapter,isotopeChapter,stabilityChapter} from './chapters-nucleus.js?v=20261230-bf1';
import {mapChapter,decayChapter,pathChapter} from './chapters-map.js?v=20261230-bf1';
import {equationChapter} from './chapters-equations.js?v=20261230-bf1';
import {chargeChapter,halfLifeChapter,clockChapter} from './chapters-time.js?v=20261230-bf1';

export const startLesson=createLesson([
  coreChapter,isotopeChapter,stabilityChapter,mapChapter,decayChapter,
  equationChapter,pathChapter,chargeChapter,halfLifeChapter,clockChapter
],{styles,name:'radioaktivitet'});
