import {startCourse} from '../../naturfag/bolger-straling/app.js?v=20261212-isotopoppsett';
import {topics as radioTopics} from './radioactivity.js?v=20261213-isotopforklaring';
import {topics as atmosphereTopics} from './cosmos-environment.js?v=20261129-universet';
const publishedTopics = ['bolger', 'fenomener', 'em', 'atomer', 'universet', 'kommunikasjon'];
const anchors = {fenomener:['interferens', 'to-spalter'], kommunikasjon:['digital-koding', 'signalrekkevidde']};

function redirectMovedContent() {
  const [topic, view, section] = location.hash.slice(1).split('/');
  if ((topic === 'radioaktivitet' || topic === 'stralevern') && view === 'fagstoff' && section === 'radon') {
    history.replaceState(history.state, '', '#stralevern/fagstoff/bakgrunnsstraling');
  }
  if (!publishedTopics.includes(topic)) return false;
  const safeView = ['fagstoff', 'oppgaver', 'begreper'].includes(view) ? view : 'fagstoff';
  const safeSection = safeView === 'fagstoff' && anchors[topic]?.includes(section) ? '/' + section : '';
  location.replace('../naturfag#waves/' + topic + '/' + safeView + safeSection);
  return true;
}

if (!redirectMovedContent()) {
  addEventListener('hashchange', redirectMovedContent);
  startCourse([...radioTopics,...atmosphereTopics],{prototype:true});
}
