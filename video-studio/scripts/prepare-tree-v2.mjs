import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from './lib.mjs';
const id='E02-Tree-v2',out=path.join(root,'public/generated',id),delivery=path.join(root,'out/E02/tree-v2');
fs.mkdirSync(out,{recursive:true});fs.mkdirSync(delivery,{recursive:true});
const scenes=[
  {
    "id": "intro",
    "narration": "这段视频讲树形全归约。八张卡，每张卡一个数。它把参与通信的显卡，按汇总和分发关系组织成一棵逻辑树。数据沿树向上求和，再向下分发结果。"
  },
  {
    "id": "leaf",
    "narration": "先看最下面。七号卡把八发给三号卡。三号卡收到以后，加上自己的四，得到十二。"
  },
  {
    "id": "branches",
    "narration": "接下来，两边可以同时汇总。左边，一号卡把自己的二、收到的十二和五相加，得到十九。右边，二号卡把三、六、七相加，得到十六。"
  },
  {
    "id": "root",
    "narration": "两边再把十九和十六发给零号卡。零号卡收到后，再加上本地的一。一加十九加十六，得到三十六。现在，根节点拿到了总和。"
  },
  {
    "id": "down",
    "narration": "接着反过来，沿树往下传。零号卡把三十六发给一号和二号卡，两边继续向下转发，最后传到七号卡。收到结果就保存，这一段不再做加法。"
  },
  {
    "id": "end",
    "narration": "这样，八张卡都得到三十六。树形方法先向上汇总，再向下分发，不同分支可以同时推进。这里演示的是一棵树，双树的分工后面再讲。"
  }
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
const scene=id=>scenes.find(s=>s.id===id);
const events=[];
const reduce=(id,sources,to,base,values,result)=>{const s=scene(id),phrase={12:'得到十二',19:'得到十九',16:'得到十六',36:'得到三十六'}[result],cue=s.captions.find(c=>c.text.includes(phrase)).startMs/1000;events.push({phase:'reduce',sources,to,base,values,result,start:s.from+(id==='leaf'?50:12),arrive:s.from+Math.round((id==='leaf'?3.9:id==='branches'?3.2:3.1)*30),end:s.from+Math.round((cue+.65)*30)});};
reduce('leaf',[7],3,4,[8],12);
reduce('branches',[3,4],1,2,[12,5],19);
reduce('branches',[5,6],2,3,[6,7],16);
reduce('root',[1,2],0,1,[19,16],36);
const d=scene('down'),cue=text=>d.from+Math.round(d.captions.find(c=>c.text.includes(text)).startMs/1000*30),bounds=[cue('零号卡把'),cue('两边继续'),cue('最后传到'),cue('收到结果')];
const levels=[[[0,1],[0,2]],[[1,3],[1,4],[2,5],[2,6]],[[3,7]]];
levels.forEach((edges,i)=>edges.forEach(([from,to])=>events.push({phase:'copy',sources:[from],to,base:0,values:[36],result:36,start:bounds[i],arrive:bounds[i+1],end:bounds[i+1]})));
fs.writeFileSync(path.join(root,'content/E02/tree-v2-timeline.json'),JSON.stringify({fps:30,frames:from,scenes,events},null,2));
const stamp=ms=>{const n=Math.round(ms);return `${String(Math.floor(n/3600000)).padStart(2,'0')}:${String(Math.floor(n/60000)%60).padStart(2,'0')}:${String(Math.floor(n/1000)%60).padStart(2,'0')},${String(n%1000).padStart(3,'0')}`;};
const srt=[];for(const s of scenes)for(const c of s.captions)srt.push(`${srt.length+1}\n${stamp(s.from/30*1000+c.startMs)} --> ${stamp(s.from/30*1000+c.endMs)}\n${c.text}\n`);
fs.writeFileSync(path.join(delivery,'Tree.srt'),srt.join('\n'));
fs.writeFileSync(path.join(root,'content/E02/tree-v2-narration.md'),'# Tree All-Reduce 八卡示例\n\n'+scenes.map(s=>s.narration).join('\n\n'));
console.log('Ready '+from/30+'s');
