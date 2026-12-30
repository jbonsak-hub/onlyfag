import {createLesson} from '../lesson-kit.js?v=20261230-at1';
import {styles} from './style.js?v=20261230-at1';
import {orionChapter,curveChapter} from './chapters-light.js?v=20261230-at1';
import {yearChapter,lifeChapter} from './chapters-space.js?v=20261230-at1';
import {motionChapter,expansionChapter,oldestChapter} from './chapters-motion.js?v=20261230-at1';

export const universeLesson=createLesson([orionChapter,curveChapter,yearChapter,lifeChapter,motionChapter,expansionChapter,oldestChapter],{styles,name:'universet'});
