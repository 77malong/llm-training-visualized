import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from './lib.mjs';
const id='E02-Ring-v1',out=path.join(root,'public/generated',id),delivery=path.join(root,'out/E02/ring-v1');
fs.mkdirSync(out,{recursive:true});fs.mkdirSync(delivery,{recursive:true});
const scenes=[
{id:'intro',narration:'八张卡，各有一个数。我们把它们连成一个环，沿着箭头传递数据，让每张卡最后都得到总和。'},
{id:'first',narration:'零号卡把一发给一号卡。一号卡收到以后，在卡内算一加二，得到三。'},
{id:'second',narration:'接着，一号卡把三发给二号卡。二号卡加上自己的三，得到六。'},
{id:'reduce',narration:'这个部分和继续往前传。三号卡得到十，四号卡得到十五，五号卡得到二十一，六号卡得到二十八。最后，七号卡加上自己的八，得到三十六。'},
{id:'turn',narration:'现在，只有七号卡拿到了完整结果。接下来，把三十六继续沿环传下去。'},
{id:'broadcast',narration:'零号卡收到三十六，保存下来，再传给一号卡。一号卡也保存并转发。后面的卡依次接收。这一段只传结果，不再加上自己的原值。'},
{id:'end',narration:'这样，八张卡都得到三十六。这是环形全归约中，一个数据块的归约和传播过程。实际处理大数组时，会分成多个块，同时沿环推进。'}
];
fs.writeFileSync(path.join(out,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
run(findPython(),[path.join(root,'scripts/tts.py'),path.join(out,'lesson.json'),out],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){
 const seconds=Number(probe(path.join(out,s.id+'.mp3')).format.duration);
 const {words}=JSON.parse(fs.readFileSync(path.join(out,s.id+'.json'),'utf8'));
 if(norm(words.map(w=>w.text).join(''))!==norm(s.narration))throw Error('TTS mismatch');
 const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));
 let offset=0;s.captions=[];
 for(const clause of s.narration.match(/[^，。！？]+[，。！？]?/g))for(const text of clause.match(/.{1,22}/gu)){
 const len=[...norm(text)].length;s.captions.push({text,startMs:200+chars[offset].start,endMs:200+chars[offset+len-1].end,timestampMs:null,confidence:null});offset+=len;}
 s.from=from;s.frames=Math.ceil((seconds+.65)*30);from+=s.frames;
 for(let i=0;i<s.captions.length-1;i++)s.captions[i].endMs=Math.min(s.captions[i].endMs,s.captions[i+1].startMs);
}
const scene=id=>scenes.find(s=>s.id===id),at=(s,text)=>s.captions.find(c=>c.text.includes(text)).startMs/1000;
const events=[];const add=(s,a,b,start,end)=>events.push({phase:'reduce',from:a,to:b,start:s.from+Math.round(start*30),end:s.from+Math.round(end*30),input:b+1,packet:(a+1)*(a+2)/2,result:(b+1)*(b+2)/2});
add(scene('first'),0,1,.25,at(scene('first'),'得到三')+.5);
add(scene('second'),1,2,at(scene('second'),'一号卡把'),at(scene('second'),'得到六')+.5);
const s=scene('reduce'),ends=[at(s,'四号卡'),at(s,'五号卡'),at(s,'六号卡'),at(s,'最后'),s.frames/30-.4];
for(let n=0;n<5;n++)add(s,n+2,n+3,n===0?.25:ends[n-1],ends[n]);
const b=scene('broadcast');const end=b.frames/30-.6;
const boundaries=[.2,at(b,'一号卡也'),at(b,'后面的卡')];
for(let n=0;n<7;n++){
 const start=n<2?boundaries[n]:boundaries[2]+(end-boundaries[2])*(n-2)/5;
 const stop=n<2?boundaries[n+1]:boundaries[2]+(end-boundaries[2])*(n-1)/5;
 events.push({phase:'copy',from:(n+7)%8,to:n,start:b.from+Math.round(start*30),end:b.from+Math.round(stop*30),packet:36,result:36});
}
fs.writeFileSync(path.join(root,'content/E02/ring-v1-timeline.json'),JSON.stringify({fps:30,frames:from,scenes,events},null,2));
const stamp=ms=>{const n=Math.round(ms);return `${String(Math.floor(n/3600000)).padStart(2,'0')}:${String(Math.floor(n/60000)%60).padStart(2,'0')}:${String(Math.floor(n/1000)%60).padStart(2,'0')},${String(n%1000).padStart(3,'0')}`;};
const srt=[];for(const s of scenes)for(const c of s.captions)srt.push(`${srt.length+1}\n${stamp(s.from/30*1000+c.startMs)} --> ${stamp(s.from/30*1000+c.endMs)}\n${c.text}\n`);
fs.writeFileSync(path.join(delivery,'Ring.srt'),srt.join('\n'));
fs.writeFileSync(path.join(root,'content/E02/ring-v1-narration.md'),'# Ring All-Reduce 单块演示\n\n'+scenes.map(s=>s.narration).join('\n\n'));
console.log('Ready '+from/30+'s');
