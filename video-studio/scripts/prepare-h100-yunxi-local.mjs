import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {root,probe} from './lib.mjs';
const dir=path.join(root,'public/generated/E02-H100-YunxiLocal');
const out=path.join(root,'out/E02/h100-lesson-yunxi-local');fs.mkdirSync(out,{recursive:true});
const original=JSON.parse(fs.readFileSync(path.join(root,'public/generated/E02-H100-Lesson-v10/lesson.json'),'utf8'));
const scenes=original.scenes.map(({id,title,narration})=>({id,title,narration}));
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){
 const events=JSON.parse(fs.readFileSync(path.join(dir,s.id+'.progress.json'),'utf8'));
 const duration=Number(probe(path.join(dir,s.id+'.wav')).format.duration)*1000;
 const chars=[];let last=-1;
 for(let i=0;i<events.length;i++){
  const e=events[i],end=i+1<events.length?events[i+1].ms:duration-20;
  assert.equal(s.narration.slice(e.start,e.start+e.length),e.text,`${s.id}: source mismatch`);
  assert.ok(e.ms>=last&&e.ms<duration&&end>e.ms,`${s.id}: invalid local speech timing`);last=e.ms;
  const letters=[...norm(e.text)];for(let k=0;k<letters.length;k++)chars.push({char:letters[k],start:e.ms+(end-e.ms)*k/letters.length,end:e.ms+(end-e.ms)*(k+1)/letters.length});
 }
 assert.equal(chars.map(x=>x.char).join(''),norm(s.narration),`${s.id}: speech progress did not cover text`);
 let offset=0;s.captions=[];
 for(const text of s.narration.match(/[^，。！？；：]+[，。！？；：]?/g)){
  const n=[...norm(text)].length;if(!n)continue;
  const display=text.replaceAll('H 一百','H100').replaceAll('L 二','L2').replaceAll('GPU 零','GPU 0').replaceAll('GPU 一','GPU 1').replace(/(H100|L2)(?=[\u4e00-\u9fff])/gu,'$1 ');
  s.captions.push({text:display,startMs:200+chars[offset].start,endMs:200+chars[offset+n-1].end,timestampMs:null,confidence:null});offset+=n;
 }
 assert.equal(offset,chars.length);s.from=from;s.frames=Math.ceil((duration/1000+.8)*30);from+=s.frames;
}
const time=(id,needle,end=false)=>{const s=scenes.find(v=>v.id===id),c=s?.captions.find(v=>v.text.includes(needle));assert.ok(c,`${id}: ${needle}`);return s.from+Math.round((end?c.endMs:c.startMs)*.03)};
const definitions=[['tensor','tensor','输入和权重','加速'],['cuda','cuda','两个数组','CUDA Core 来做'],['reg','register','中间结果','反复使用'],['shared','shared','先把数据','一起读取'],['l2miss','l2','一个 SM 刚读过','一个 SM 刚读过'],['l2hit','l2','如果这块数据','不必再访问显存'],['controller','controller','比如请求','取回'],['flowread','flow','GPU 取出','一小块数据'],['flowcompute','flow','在这个例子','重复使用'],['flowtensor','flow','Tensor Core','矩阵计算'],['flowregister','flow','线程正在使用','寄存器中'],['flowwrite','flow','计算完成后','供后续计算使用'],['nvlinks','nvlink','通过 NVLink','交换芯片'],['nvpacket','nvlink','比如 GPU 0','GPU 1'],['pcieinput','pcie','比如 CPU','传到 GPU'],['pcienet','pcie','在支持直接访问','服务器网络'],['clustertransfer','cluster','比如第一台','目标 GPU']];
const events=definitions.map(([kind,id,start,end])=>({kind,start:time(id,start),end:time(id,end,true)}));for(const e of events)assert.ok(e.start<e.end,e.kind);
fs.writeFileSync(path.join(root,'content/E02/h100-lesson-yunxi-local-timeline.json'),JSON.stringify({fps:30,frames:from,preview:false,voice:'Microsoft Yunxi',rate:0,timing:'Windows SpeakProgress word starts, interpolated ends',scenes,events},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0')};
const caps=scenes.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));
fs.writeFileSync(path.join(out,'H100-lesson-yunxi-local.srt'),caps.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));
fs.writeFileSync(path.join(out,'narration.md'),scenes.map(s=>`## ${s.title}\n\n${s.narration}`).join('\n\n'));
console.log(`Local speech timeline: ${from} frames / ${(from/30).toFixed(2)} seconds`);
