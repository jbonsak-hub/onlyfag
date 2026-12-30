import {createLesson} from '../lesson-kit.js?v=20261230-at1';
import {styles} from './style.js?v=20261230-at1';
import {levelChapter,photonChapter,absorptionChapter} from './chapters-atom.js?v=20261230-at1';
import {starlightChapter,auroraChapter} from './chapters-sky.js?v=20261230-at1';
import {fingerprintChapter,readChapter} from './chapters-elements.js?v=20261230-at1';
import {lineChapter,invisibleChapter,darkChapter} from './chapters-spectrum.js?v=20261230-at1';

export const atomLesson=createLesson([starlightChapter,levelChapter,photonChapter,absorptionChapter,auroraChapter,lineChapter,invisibleChapter,fingerprintChapter,darkChapter,readChapter],{styles,name:'atomer'});
