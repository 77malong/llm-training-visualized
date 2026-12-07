import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from './lib.mjs';
const out=path.join(root,'public/generated/E02-Costs');
fs.mkdirSync(out,{recursive:true});
const scenes=[
 {id:'units',narration:'最后算一笔账。为了公平比较，统一成八张卡，每卡八个数。一次发送，是把一块数据从一张卡交给另一张卡。块里有几个数，也要一起算。'},
 {id:'packets',narration:'单树沿七条边，向上和向下各传一次，共十四次，每次八个数。环里八张卡各发十四次，共一百一十二次，每次一个数。双树共发二十八次，每次四个数。'},
 {id:'totals',narration:'乘起来，三种方式都传了一百一十二个数。每个位置把八个数合成一个，需要七次加法。八个位置，一共五十六次。分发结果时不用再加。'},
 {id:'balance',narration:'真正的区别，是谁来传、要等几轮。环里每张卡传得一样多；单树的中间节点更忙，双树把这部分工作分开。轮次少，也不等于一定更快，还要看每轮的数据量和硬件。'},
];
fs.writeFileSync(path.join(out,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
run(findPython(),[path.join(root,'scripts/tts.py'),path.join(out,'lesson.json'),out],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){
 const seconds=Number(probe(path.join(out,s.id+'.mp3')).format.duration);
 const {words}=JSON.parse(fs.readFileSync(path.join(out,s.id+'.json')));
 if(norm(words.map(w=>w.text).join(''))!==norm(s.narration))throw Error('TTS mismatch');
 const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));
 let offset=0;s.captions=[];
 for(const clause of s.narration.match(/[^，。！？]+[，。！？]?/g))for(const text of clause.match(/.{1,22}/gu)){
 const len=[...norm(text)].length;s.captions.push({text,startMs:200+chars[offset].start,endMs:200+chars[offset+len-1].end,timestampMs:null,confidence:null});offset+=len;}
 s.from=from;s.frames=Math.ceil((seconds+.65)*30);from+=s.frames;
 for(let i=0;i<s.captions.length-1;i++)s.captions[i].endMs=Math.min(s.captions[i].endMs,s.captions[i+1].startMs);
}
fs.writeFileSync(path.join(root,'content/E02/cost-upgrade-timeline.json'),JSON.stringify({frames:from,fps:30,scenes},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};
for(const [base,next,name] of [['tree-v3','tree-v4','Tree'],['ring-v4','ring-v5','Ring'],['double-tree-v2','double-tree-v3','DoubleTree']]){
 const t=JSON.parse(fs.readFileSync(path.join(root,`content/E02/${base}-timeline.json`))),ref=t.scenes.find(s=>s.id==='refs');
 const all=[...t.scenes.filter(s=>s.id!=='refs'),...scenes.map(s=>({...s,from:s.from+ref.from})),{...ref,from:ref.from+from}];
 const delivery=path.join(root,'out/E02',next);fs.mkdirSync(delivery,{recursive:true});
 const captions=all.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));
 fs.writeFileSync(path.join(delivery,name+'.srt'),captions.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));
 fs.writeFileSync(path.join(root,`content/E02/${next}-narration.md`),'# '+name+'：计数与比较版\n\n'+all.map(s=>`## ${s.id}\n\n${s.narration}`).join('\n\n'));
 console.log(next+': '+(t.frames+from)/30+' seconds');
}
