import {emTopic} from './em-spectrum.js?v=20261202-fotostrom';
import {atomTopic} from './atom-topic.js?v=20261203-bohr-markering';
import {universeTopic} from './universe-topic.js?v=20261209-temperaturskyver';
import {topics as communicationTopics} from './communication.js?v=20261210-elektronboks';
import {startCourse} from './app.js?v=20261210-tradlos';
import {topics as basicTopics} from './wave-basics.js?v=20261201-kompakte-introer';
import {topics as waveTopics} from './waves.js?v=20261201-kompakte-introer';
const params=new URLSearchParams(location.search);
const topics=[...basicTopics,...waveTopics,emTopic,atomTopic,universeTopic,...communicationTopics];
const topic=topics.some(item=>item.id===params.get('topic'))?params.get('topic'):'bolger';
const view=['fagstoff','oppgaver','begreper'].includes(params.get('view'))?params.get('view'):'fagstoff';
const anchor=params.get('section');
const section=view==='fagstoff'&&topics.find(item=>item.id===topic).sections.some(item=>item.anchor===anchor)?'/'+anchor:'';
if(params.get('embedded')!=='1'){location.replace('../naturfag#waves/'+topic+'/'+view+section);}else{
 history.replaceState(null,'','#'+topic+'/'+view+section);
 startCourse(topics,{embedded:true});
}
