import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from '../lib.mjs';
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};
const content = path.join(root, 'content/E02/communication');
const specs = [
 {base:'tree-v5', version:'tree-v5', name:'Tree', id:'E02-Tree-v5'},
 {base:'ring-v6', version:'ring-v6', name:'Ring', id:'E02-Ring-v6'},
 {base:'double-tree', version:'double-tree-v4', name:'DoubleTree', id:'E02-DoubleTree-v2'},
];
const timelineFile = base => path.join(content, base + '-timeline.json');
async function prepare(scenes,dir){
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
 run(findPython(),[path.join(root,'scripts/tts.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});
 let from=0;
 for(const s of scenes){
  const seconds=Number(probe(path.join(dir,s.id+'.mp3')).format.duration),{words}=JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json')));
  if(norm(words.map(w=>w.text).join(''))!==norm(s.narration))throw Error('TTS mismatch');
  const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));
  let offset=0;s.captions=[];
  for(const clause of s.narration.match(/[^，。！？；：]+[，。！？；：]?/g))for(const text of clause.match(/.{1,22}/gu)){
   const len=[...norm(text)].length;if(!len)continue;s.captions.push({text,startMs:200+chars[offset].start,endMs:200+chars[offset+len-1].end,timestampMs:null,confidence:null});offset+=len;
  }
  s.from=from;s.frames=Math.ceil((seconds+.65)*30);from+=s.frames;
  for(let i=0;i<s.captions.length-1;i++)s.captions[i].endMs=Math.min(s.captions[i].endMs,s.captions[i+1].startMs);
 }
 return from;
}
for(const spec of specs){
 const old=JSON.parse(fs.readFileSync(timelineFile(spec.base)));
 const scenes=old.scenes.map(({id,narration})=>({id,narration}));
 const dir=path.join(root,'public/generated',spec.id);fs.mkdirSync(dir,{recursive:true});
 const frames=await prepare(scenes,dir);
 // Keep the current logical events and adjust their frame offsets to the new narration.
 const events=old.events.map(event=>{
  const before=old.scenes.find(scene=>event.start>=scene.from&&event.start<scene.from+scene.frames);
  const after=scenes.find(scene=>scene.id===before.id);
  const shift=frame=>after.from+Math.round((frame-before.from)/before.frames*after.frames);
  return {...event,start:shift(event.start),arrive:shift(event.arrive),end:shift(event.end)};
 });
 fs.writeFileSync(timelineFile(spec.base),JSON.stringify({fps:30,frames,scenes,events,parents:old.parents},null,2));
}
const comparisonScenes=JSON.parse(fs.readFileSync(timelineFile('two-value-cost'))).scenes
 .map(({id,narration})=>({id,narration}));
const extra=await prepare(comparisonScenes,path.join(root,'public/generated/E02-TwoValueCosts'));
fs.writeFileSync(timelineFile('two-value-cost'),JSON.stringify({frames:extra,fps:30,scenes:comparisonScenes},null,2));
for(const {version,base,name} of specs){
 const t=JSON.parse(fs.readFileSync(timelineFile(base))),ref=t.scenes.find(s=>s.id==='refs');
 const all=[...t.scenes.filter(s=>s.id!=='refs'),...comparisonScenes.map(s=>({...s,from:ref.from+s.from})),{...ref,from:ref.from+extra}];
 const delivery=path.join(root,'out/E02',version);fs.mkdirSync(delivery,{recursive:true});
 const caps=all.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));
 fs.writeFileSync(path.join(delivery,name+'.srt'),caps.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));
 fs.writeFileSync(path.join(root,`content/E02/communication/${version}-narration.md`),'# 每卡两个数\n\n'+all.map(s=>s.narration).join('\n\n'));
 console.log(version+' '+(t.frames+extra)/30+'s');
}
