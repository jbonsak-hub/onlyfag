import {createLesson} from '../lesson-kit.js?v=20261230-ko2';
import {styles} from './style.js?v=20261230-ko2';
import {ropeChapter,measureChapter,seaChapter} from './chapters-rope.js?v=20261230-ko2';
import {soundChapter,toneChapter,guitarChapter} from './chapters-sound.js?v=20261230-ko2';
import {practiceChapter} from './practice.js?v=20261230-ko2';

export const waveLesson=createLesson([ropeChapter,measureChapter,seaChapter,soundChapter,toneChapter,guitarChapter,practiceChapter],{styles,name:'bolger'});
