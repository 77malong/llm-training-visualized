import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from '../lib.mjs';
const out=path.join(root,'public/generated/E02-AllReduce-v4');
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(path.join(root,'out/E02/allreduce-v4'),{recursive:true});
const scenes=[
  {
    "id": "intro",
    "narration": "八张卡各算出一份梯度，接下来要把它们加起来，而且每张卡都要拿到结果。这个操作就是全归约，也叫 All Reduce。我们用八个小数组来看。"
  },
  {
    "id": "first",
    "narration": "先看第一个位置。把这八个数取出来，一到八，相加得到三十六。再把三十六放回每张卡的第一个位置。"
  },
  {
    "id": "second",
    "narration": "接着取第二个位置。二、四，一直到十六，相加得到七十二，放回每张卡的第二个位置。"
  },
  {
    "id": "third",
    "narration": "最后取第三个位置。八个一相加得到八，放回第三个位置。现在，八张卡都拿到了完整数组。"
  },
  {
    "id": "tensor",
    "narration": "二维矩阵、更高维的张量，也都是按对应位置归约，结果形状不变。各卡的数据形状、类型和位置含义要一致。"
  },
  {
    "id": "ops",
    "narration": "除了求和，还可以取最大值、最小值或计算乘积。汇总梯度时，同一个位置对应同一个参数的梯度。"
  }
];
fs.writeFileSync(path.join(out,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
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
   const startMs=200+chars[offset].start,endMs=500+chars[offset+len-1].end;
   scene.captions.push({text,startMs,endMs,timestampMs:null,confidence:null});
   srt.push(`${srt.length+1}\n${stamp(from/fps*1000+startMs)} --> ${stamp(from/fps*1000+endMs)}\n${text}\n`);offset+=len;
  }
 }
 scene.from=from;scene.frames=Math.ceil((seconds+.55)*fps);from+=scene.frames;
}
fs.writeFileSync(path.join(root,'content/E02/communication/allreduce-v4-timeline.json'),JSON.stringify({fps,frames:from,scenes},null,2));
fs.writeFileSync(path.join(root,'out/E02/allreduce-v4/AllReduce.srt'),srt.join('\n'));
console.log(`Ready ${from/fps}s`);
run(process.execPath,[path.join(root,'scripts/communication/fix-caption-boundaries-v4.mjs')],{stdio:'inherit'});
