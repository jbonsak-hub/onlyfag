import {createLesson} from '../lesson-kit.js?v=20261230-ko1';
import {styles} from './style.js?v=20261230-ko1';
import {cameraChapter} from './chapters-camera.js?v=20261230-ko1';
import {sizeChapter,speedChapter} from './chapters-waves.js?v=20261230-ko1';
import {photonChapter,colorChapter,chocolateChapter} from './chapters-light.js?v=20261230-ko1';

export const spectrumLesson=createLesson([cameraChapter,sizeChapter,speedChapter,photonChapter,colorChapter,chocolateChapter],{styles,name:'em'});
