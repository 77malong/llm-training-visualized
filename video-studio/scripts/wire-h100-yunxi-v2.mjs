import fs from 'node:fs';
const file='src/episodes/H100LessonYunxiV2.tsx';let s=fs.readFileSync(file,'utf8');
const replace=(oldText,newText)=>{if(!s.includes(oldText))throw Error('Missing code to wire: '+oldText);s=s.replace(oldText,newText)};
replace("import {H100ComputeV10} from './H100ComputeV10';", "import {H100ComputeV10} from './H100ComputeV10';\nimport {L2ExampleV2,SharedExampleV2} from './H100StorageV2';");
replace("={board:[['','供电电路'", "={l2:[['','L2 缓存',365,558,420,155]],controller:[['','显存控制器',789,558,444,155]],board:[['','供电电路'");
replace("['register','shared'].includes(s.id)?<Storage f={f} scene={s.id}/>","s.id==='shared'?<SharedExampleV2 load={event('sharedload',f)} store={event('sharedstore',f)} sync={event('sharedsync',f)} read={event('sharedread',f)}/>:s.id==='register'?<Storage f={f} scene={s.id}/>");
replace("['l2','controller'].includes(s.id)?<Memory f={f} scene={s.id}/>","s.id==='l2'?(f<s.from+Math.round((s.captions.find(c=>c.text.includes('比如'))?.startMs??0)*fps/1000)?<Overview f={f} id='l2'/>:<L2ExampleV2 request={event('l2request',f)} miss={event('l2miss',f)} fill={event('l2fill',f)} request2={event('l2req2',f)} hit={event('l2hit',f)}/>):s.id==='controller'?(f<s.from+Math.round((s.captions.find(c=>c.text.includes('接到请求后'))?.startMs??0)*fps/1000)?<Overview f={f} id='controller'/>:<Memory f={f} scene={s.id}/>)");
fs.writeFileSync(file,s);
