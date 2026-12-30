import {createLesson} from '../lesson-kit.js?v=20261230-ko1';
import {styles} from './style.js?v=20261230-ko1';
import {benchChapter,bitChapter} from './chapters-message.js?v=20261230-ko1';
import {waveChapter,antennaChapter} from './chapters-wave.js?v=20261230-ko1';
import {noiseChapter,houseChapter} from './chapters-signal.js?v=20261230-ko1';

export const wirelessLesson=createLesson([benchChapter,bitChapter,waveChapter,antennaChapter,noiseChapter,houseChapter],{styles,name:'kommunikasjon'});
