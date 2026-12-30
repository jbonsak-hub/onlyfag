import {createLesson} from '../lesson-kit.js?v=20261230-ko2';
import {styles} from './style.js?v=20261230-ko2';
import {coreChapter,isotopeChapter,stabilityChapter} from './chapters-nucleus.js?v=20261230-ko2';
import {mapChapter,decayChapter,pathChapter} from './chapters-map.js?v=20261230-ko2';
import {equationChapter} from './chapters-equations.js?v=20261230-ko2';
import {chargeChapter,halfLifeChapter,clockChapter} from './chapters-time.js?v=20261230-ko2';

export const startLesson=createLesson([
  coreChapter,isotopeChapter,stabilityChapter,mapChapter,decayChapter,
  equationChapter,pathChapter,chargeChapter,halfLifeChapter,clockChapter
],{styles,name:'radioaktivitet'});
