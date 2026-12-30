import {createLesson} from '../lesson-kit.js?v=20261230-bf1';
import {styles} from './style.js?v=20261230-bf1';
import {echoChapter,mirrorChapter} from './chapters-bounce.js?v=20261230-bf1';
import {coinChapter,wheelsChapter,rainbowChapter} from './chapters-bend.js?v=20261230-bf1';
import {bassChapter,meetChapter,bubbleChapter} from './chapters-meet.js?v=20261230-bf1';
import {quakeChapter,passChapter} from './chapters-rhythm.js?v=20261230-bf1';
import {harbourChapter} from './chapters-harbour.js?v=20261230-bf1';

export const phenomenaLesson=createLesson([echoChapter,mirrorChapter,coinChapter,wheelsChapter,rainbowChapter,bassChapter,meetChapter,bubbleChapter,quakeChapter,passChapter,harbourChapter],{styles,name:'fenomener'});
