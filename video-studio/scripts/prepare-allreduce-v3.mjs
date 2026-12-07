import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from './lib.mjs';
const out=path.join(root,'public/generated/E02-AllReduce-v3');
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(path.join(root,'out/E02/allreduce-v3'),{recursive:true});
const scenes=[
  {
    "id": "intro",
    "narration": "八张卡，每张卡上都有一个数组。我们想把这些数组按对应位置相加，再让每张卡都拿到完整的结果。这就是求和的全归约。"
  },
  {
    "id": "first",
    "narration": "先看第一个位置。把八张卡上这个位置的数相加，一加二，一直加到八，得到三十六。这个结果放在结果数组的第一个位置。"
  },
  {
    "id": "rest",
    "narration": "第二个位置也是一样，得到七十二。第三个位置得到八。三个位置分别算，结果数组就是三十六、七十二、八。"
  },
  {
    "id": "result",
    "narration": "操作完成后，八张卡都拿到这个完整的结果数组，数组的形状保持不变。"
  },
  {
    "id": "tensor",
    "narration": "换成二维矩阵，或者更高维的张量，规则也一样：都是把各张卡上对应位置的元素做归约。这里，各卡的数据形状和类型保持一致。"
  },
  {
    "id": "uses",
    "narration": "除了求和，也可以取最大值、最小值，或者计算乘积。数据并行训练中，就可以用全归约汇总各张卡的梯度，同一个位置对应同一个参数的梯度。"
  }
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
fs.writeFileSync(path.join(root,'content/E02/allreduce-v3-timeline.json'),JSON.stringify({fps,frames:from,scenes},null,2));
fs.writeFileSync(path.join(root,'out/E02/allreduce-v3/AllReduce.srt'),srt.join('\n'));
console.log(`Ready ${from/fps}s`);
