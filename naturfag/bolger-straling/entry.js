import {emTopic} from './em-spectrum.js?v=20261202-fotostrom';
import {atomTopic} from './atom-topic.js?v=20261203-bohr-markering';
import {universeTopic} from './universe-topic.js?v=20261215-planck';
import {topics as communicationTopics} from './communication.js?v=20261210-elektronboks';
import {startCourse} from './app.js?v=20261229-ra2';
import {topics as basicTopics} from './wave-basics.js?v=20261201-kompakte-introer';
import {topics as waveTopics} from './waves.js?v=20261201-kompakte-introer';
import {topics as radioTopics} from './radioactivity.js?v=20261229-ra2';
import {topics as radioLessonTopics} from './radioaktivitet2/topic.js?v=20261229-ra2';
const params=new URLSearchParams(location.search);
const topics=[...basicTopics,...waveTopics,emTopic,atomTopic,universeTopic,...communicationTopics,...radioTopics,...radioLessonTopics];
let topic=topics.some(item=>item.id===params.get('topic'))?params.get('topic'):'bolger';
const views=topics.find(item=>item.id===topic).views||['fagstoff','oppgaver','begreper'];
const view=views.includes(params.get('view'))?params.get('view'):'fagstoff';
let anchor=params.get('section');
if (view==='fagstoff' && anchor==='radon' && ['radioaktivitet','stralevern'].includes(topic)) {
 topic='stralevern';
 anchor='bakgrunnsstraling';
}
const section=view==='fagstoff'&&topics.find(item=>item.id===topic).sections.some(item=>item.anchor===anchor)?'/'+anchor:'';
if(params.get('embedded')!=='1'){location.replace('../naturfag#waves/'+topic+'/'+view+section);}else{
 // Keep bookmarks for the alpha-decay question now included in ra-q27.
 try {
  const key='onlyfag-bolger-straling-v1';
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.bookmarks?.['ra-q22']){
   saved.bookmarks['ra-q27']=true;
   delete saved.bookmarks['ra-q22'];
   localStorage.setItem(key,JSON.stringify(saved));
  }
 } catch {}
 history.replaceState(null,'','#'+topic+'/'+view+section);
 startCourse(topics,{embedded:true});
}
