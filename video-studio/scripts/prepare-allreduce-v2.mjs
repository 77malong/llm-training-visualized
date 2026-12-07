import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from './lib.mjs';
const out=path.join(root,'public/generated/E02-AllReduce-v2');
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(path.join(root,'out/E02/allreduce-v2'),{recursive:true});
const scenes=[
 {id:'intro',narration:'八张卡，各有一个数。我们用三轮交换，让每张卡都算出总和。先看零号卡和一号卡。'},
 {id:'send',narration:'零号卡把一发给一号卡，一号卡同时把二发回来。发出去的是副本，自己的数还留着。'},
 {id:'add',narration:'数据收到以后，就在各自的卡里相加。零号卡算一加二，一号卡算二加一，两边都得到三。'},
 {id:'round1',narration:'其他卡也两两交换。第一轮结束，每张卡都合并了两张卡的数据。'},
 {id:'round2',narration:'第二轮，换个伙伴。零号卡和二号卡交换，把三和七相加，得到十。其他卡也一样。现在，每张卡都有四张卡的合计。'},
 {id:'round3',narration:'第三轮，上下两排交换。零号卡把十发出去，收到四号卡的二十六，在卡里相加，得到三十六。其他卡也都得到三十六。'},
 {id:'end',narration:'你看，结果是在每张卡里算出来的。三轮之后，八张卡都包含全部输入的贡献。这种做法叫递归倍增，是实现全归约的一种算法。'}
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
fs.writeFileSync(path.join(root,'content/E02/allreduce-v2-timeline.json'),JSON.stringify({fps,frames:from,scenes},null,2));
fs.writeFileSync(path.join(root,'out/E02/allreduce-v2/AllReduce.srt'),srt.join('\n'));
console.log(`Ready ${from/fps}s`);
