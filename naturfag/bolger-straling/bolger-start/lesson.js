import {createLesson} from '../lesson-kit.js?v=20261230-em1';
import {styles} from './style.js?v=20261230-em1';
import {ropeChapter,measureChapter,seaChapter} from './chapters-rope.js?v=20261230-em1';
import {soundChapter,toneChapter,guitarChapter} from './chapters-sound.js?v=20261230-em1';
import {practiceChapter} from './practice.js?v=20261230-em1';

export const waveLesson=createLesson([ropeChapter,measureChapter,seaChapter,soundChapter,toneChapter,guitarChapter,practiceChapter],{styles,name:'bolger'});
