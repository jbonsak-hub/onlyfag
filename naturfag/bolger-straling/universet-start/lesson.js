import {createLesson} from '../lesson-kit.js?v=20261230-ko2';
import {styles} from './style.js?v=20261230-ko2';
import {orionChapter,curveChapter} from './chapters-light.js?v=20261230-ko2';
import {yearChapter,lifeChapter} from './chapters-space.js?v=20261230-ko2';
import {motionChapter,expansionChapter,oldestChapter} from './chapters-motion.js?v=20261230-ko2';

export const universeLesson=createLesson([orionChapter,curveChapter,yearChapter,lifeChapter,motionChapter,expansionChapter,oldestChapter],{styles,name:'universet'});
