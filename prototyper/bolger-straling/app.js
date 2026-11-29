import {startCourse} from '../../naturfag/bolger-straling/app.js?v=20261129-kosmologi';
import {topics as commTopics} from './communication.js?v=20261125-atom-release';
import {topics as radioTopics} from './radioactivity.js?v=20261116-naturfag2';
import {topics as atmosphereTopics} from './cosmos-environment.js?v=20261129-universet';
function redirectPublishedTopic() {
  const [topic, view, section] = location.hash.slice(1).split('/');
  if (!['bolger', 'fenomener', 'em', 'atomer', 'universet'].includes(topic)) return false;
  const safeView = ['fagstoff', 'oppgaver', 'begreper'].includes(view) ? view : 'fagstoff';
  const safeSection = topic === 'fenomener' && safeView === 'fagstoff' && ['interferens', 'to-spalter'].includes(section) ? '/' + section : '';
  location.replace('../naturfag#waves/' + topic + '/' + safeView + safeSection);
  return true;
}

if (!redirectPublishedTopic()) {
  addEventListener('hashchange', redirectPublishedTopic);
  startCourse([...commTopics,...radioTopics,...atmosphereTopics],{prototype:true});
}
