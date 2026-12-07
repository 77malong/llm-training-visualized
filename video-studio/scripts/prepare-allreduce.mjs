import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from './lib.mjs';
const out=path.join(root,'public/generated/E02-AllReduce');
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(path.join(root,'out/E02'),{recursive:true});
const scenes=[
 {id:'before',narration:'先看这八张卡。每张卡各有一个数，分别是一到八。我们希望把这些数加起来，而且每张卡都拿到结果。'},
 {id:'collect',narration:'现在做一次求和归约。八张卡的数都要参与，一个也不能少。这里展示的是数据之间的计算关系。'},
 {id:'sum',narration:'一加二，加三，加四，加五，加六，加七，再加八，结果是三十六。'},
 {id:'deliver',narration:'接下来，每张卡都拿到这个求和结果。注意，不只是零号卡，其他七张卡也都有一份。'},
 {id:'after',narration:'对照一下，通信前，每张卡的输入不同。通信后，每张卡收到的结果都是三十六。这就是求和形式的，全归约，也叫 All Reduce。'}
];
fs.writeFileSync(path.join(out,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'-5%',scenes},null,2));
run(findPython(),[path.join(root,'scripts/tts.py'),path.join(out,'lesson.json'),out],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();
let from=0;const fps=30;const srt=[];
const stamp=ms=>{const n=Math.round(ms);return `${String(Math.floor(n/3600000)).padStart(2,'0')}:${String(Math.floor(n/60000)%60).padStart(2,'0')}:${String(Math.floor(n/1000)%60).padStart(2,'0')},${String(n%1000).padStart(3,'0')}`;};
for(const scene of scenes){
 const seconds=Number(probe(path.join(out,scene.id+'.mp3')).format.duration);
 const {words}=JSON.parse(fs.readFileSync(path.join(out,scene.id+'.json'),'utf8'));
 if(norm(words.map(w=>w.text).join(''))!==norm(scene.narration))throw Error('TTS mismatch '+scene.id);
 const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));
 let offset=0;scene.captions=[];
 for(const clause of scene.narration.match(/[^，。！？]+[，。！？]?/g)){
  for(const text of clause.match(/.{1,22}/gu)){
   const len=[...norm(text)].length;if(!len)continue;
   const startMs=500+chars[offset].start,endMs=500+chars[offset+len-1].end;
   scene.captions.push({text,startMs,endMs,timestampMs:null,confidence:null});
   srt.push(`${srt.length+1}\n${stamp(from/fps*1000+startMs)} --> ${stamp(from/fps*1000+endMs)}\n${text}\n`);offset+=len;
  }
 }
 scene.from=from;scene.frames=Math.ceil((seconds+1.5)*fps);from+=scene.frames;
}
fs.writeFileSync(path.join(root,'content/E02/allreduce-timeline.json'),JSON.stringify({fps,frames:from,scenes},null,2));
fs.writeFileSync(path.join(root,'out/E02/AllReduce.srt'),srt.join('\n'));
console.log(`Ready ${from/fps}s`);
