import {createLesson} from '../lesson-kit.js?v=20261230-ko2';
import {styles} from './style.js?v=20261230-ko2';
import {levelChapter,photonChapter,absorptionChapter} from './chapters-atom.js?v=20261230-ko2';
import {starlightChapter,auroraChapter} from './chapters-sky.js?v=20261230-ko2';
import {fingerprintChapter,readChapter} from './chapters-elements.js?v=20261230-ko2';
import {lineChapter,invisibleChapter,darkChapter} from './chapters-spectrum.js?v=20261230-ko2';

export const atomLesson=createLesson([starlightChapter,levelChapter,photonChapter,absorptionChapter,auroraChapter,lineChapter,invisibleChapter,fingerprintChapter,darkChapter,readChapter],{styles,name:'atomer'});
