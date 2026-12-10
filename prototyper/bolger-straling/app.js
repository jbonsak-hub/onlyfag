import {startCourse} from '../../naturfag/bolger-straling/app.js?v=20261210-radioaktiv-oving';
import {topics as radioTopics} from './radioactivity.js?v=20261210-radioaktiv-oving';
import {topics as atmosphereTopics} from './cosmos-environment.js?v=20261129-universet';
const publishedTopics = ['bolger', 'fenomener', 'em', 'atomer', 'universet', 'kommunikasjon'];
const anchors = {fenomener:['interferens', 'to-spalter'], kommunikasjon:['digital-koding', 'signalrekkevidde']};

function redirectPublishedTopic() {
  const [topic, view, section] = location.hash.slice(1).split('/');
  if (!publishedTopics.includes(topic)) return false;
  const safeView = ['fagstoff', 'oppgaver', 'begreper'].includes(view) ? view : 'fagstoff';
  const safeSection = safeView === 'fagstoff' && anchors[topic]?.includes(section) ? '/' + section : '';
  location.replace('../naturfag#waves/' + topic + '/' + safeView + safeSection);
  return true;
}

if (!redirectPublishedTopic()) {
  addEventListener('hashchange', redirectPublishedTopic);
  startCourse([...radioTopics,...atmosphereTopics],{prototype:true});
}
