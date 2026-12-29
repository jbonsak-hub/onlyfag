import {startCourse} from '../../naturfag/bolger-straling/app.js?v=20261229-ra2';
import {topics as atmosphereTopics} from './cosmos-environment.js?v=20261129-universet';
const publishedTopics = ['bolger', 'fenomener', 'em', 'atomer', 'universet', 'kommunikasjon', 'radioaktivitet', 'radioaktivitet2', 'stralevern'];
const anchors = {
  fenomener:['interferens', 'to-spalter'],
  kommunikasjon:['digital-koding', 'signalrekkevidde'],
  radioaktivitet:['bygg-en-isotop', 'nuklidekart', 'ladning', 'halveringstid'],
  radioaktivitet2:['kjernen', 'isotoper', 'stabil', 'nuklidekart', 'henfall', 'veien', 'ladning', 'halveringstid', 'karbonklokka'],
  stralevern:['bakgrunnsstraling', 'straledoser', 'kjerneenergi', 'kjerneenergi2']
};

function redirectMovedContent() {
  let [topic, view, section] = location.hash.slice(1).split('/');
  if ((topic === 'radioaktivitet' || topic === 'stralevern') && view === 'fagstoff' && section === 'radon') {
    topic = 'stralevern';
    section = 'bakgrunnsstraling';
  }
  if (!publishedTopics.includes(topic)) return false;
  const safeView = ['fagstoff', 'oppgaver', 'begreper'].includes(view) ? view : 'fagstoff';
  const safeSection = safeView === 'fagstoff' && anchors[topic]?.includes(section) ? '/' + section : '';
  location.replace('../naturfag#waves/' + topic + '/' + safeView + safeSection);
  return true;
}

if (!redirectMovedContent()) {
  addEventListener('hashchange', redirectMovedContent);
  startCourse(atmosphereTopics,{prototype:true});
}
