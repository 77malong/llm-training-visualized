import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {root,run,findPython,probe} from './lib.mjs';

const id='E02-H100-Lesson-v3',dir=path.join(root,'public/generated',id),out=path.join(root,'out/E02/h100-lesson-v3');
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(out,{recursive:true});
const previous=JSON.parse(fs.readFileSync(path.join(root,'content/E02/h100-lesson-v1-timeline.json'),'utf8'));
const changed={
 board:'上方的供电电路，为芯片和显存供电。H100 SXM 模块连接到服务器底板，NVLink 和 PCIe 也通过模块接入服务器。',
 hbm:'左边是 HBM 显存。这个版本有八十 GB，分成五组堆栈。训练时，参数、输入、激活和梯度等数据都可能放在显存里。',
 forward:'我们用一个线性层，看数据怎样流动。上一层传来的输入激活 X，和这一层的参数 W，都在显存中。计算时，GPU 读取 X 和 W，送到计算单元，得到输出激活 Y。Y 会交给后面的层。本例还保留输入激活 X，后面算梯度时要用。图里经过 L 二的路径只是示意，实际访问要看算子和缓存状态。',
 backward:'后面的层计算出损失，反向时传回 Y 的梯度。计算参数梯度时，先读取保存的输入激活 X，再结合传回的梯度。算出的参数梯度写回显存。计算输入梯度时，要用参数 W 和传回的梯度，算出 X 的梯度，再传给前一层。不同算子需要的信息可能不同，也可以通过重计算恢复。',
 update:'如果训练方案需要跨卡汇总梯度，更新前要完成必要的通信。通信也可能和反向计算重叠。随后优化器使用参数、梯度和状态，计算更新后的参数。这里展示的是单卡的简化过程。',
 refs:'硬件配置参考英伟达的 H 一百架构资料。线性层反向计算参考 PyTorch 文档。图中的数据流是简化示意，实际路径取决于算子和系统配置。'
};
const scenes=previous.scenes.map(s=>({id:s.id,title:s.title,narration:changed[s.id]??s.narration}));
for(const s of scenes){if(!changed[s.id])for(const ext of ['mp3','json'])fs.copyFileSync(path.join(root,'public/generated/E02-H100-Lesson-v1',s.id+'.'+ext),path.join(dir,s.id+'.'+ext));}
fs.writeFileSync(path.join(dir,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
run(findPython(),[path.join(root,'scripts/tts-h100-v3.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){
 const {words}=JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json'),'utf8'));
 assert.equal(norm(words.map(w=>w.text).join('')),norm(s.narration),s.id);
 const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));
 let offset=0;s.captions=[];
 for(const text of s.narration.match(/[^，。！？；：]+[，。！？；：]?/g)){
  const n=[...norm(text)].length;if(!n)continue;
  const display=text.replaceAll('H 一百','H100').replaceAll('L 二','L2').replace(/(H100|L2)(?=[\u4e00-\u9fff])/gu,'$1 ');
  s.captions.push({text:display,startMs:200+chars[offset].start,endMs:200+chars[offset+n-1].end,timestampMs:null,confidence:null});offset+=n;
 }
 assert.equal(offset,chars.length);
 s.from=from;s.frames=Math.ceil((Number(probe(path.join(dir,s.id+'.mp3')).format.duration)+.8)*30);from+=s.frames;
}
const time=(id,needle,end=false)=>{const s=scenes.find(v=>v.id===id),c=s.captions.find(v=>v.text.includes(needle));assert.ok(c,`${id}: ${needle}`);return s.from+Math.round((end?c.endMs:c.startMs)*.03);};
const events=[
 {kind:'read',start:time('forward','计算时'),end:time('forward','送到计算单元',true)},
 {kind:'output',start:time('forward','得到输出激活'),end:time('forward','后面的层',true)},
 {kind:'dy',start:time('backward','反向时传回'),end:time('backward','反向时传回',true)},
 {kind:'dwRead',start:time('backward','先读取保存'),end:time('backward','再结合传回',true)},
 {kind:'dwWrite',start:time('backward','算出的参数梯度'),end:time('backward','算出的参数梯度',true)},
 {kind:'dxCalc',start:time('backward','要用参数 W'),end:time('backward','算出 X 的梯度',true)},
 {kind:'dxSend',start:time('backward','再传给前一层'),end:time('backward','再传给前一层',true)},
 {kind:'update',start:time('update','随后优化器'),end:time('update','计算更新后的参数',true)}
];
for(const e of events)assert.ok(e.start<e.end,`${e.kind} invalid`);
fs.writeFileSync(path.join(root,'content/E02/h100-lesson-v3-timeline.json'),JSON.stringify({fps:30,frames:from,scenes,events},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};
const caps=scenes.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));
fs.writeFileSync(path.join(out,'H100-lesson-v3.srt'),caps.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));
fs.writeFileSync(path.join(out,'narration.md'),scenes.map(s=>`## ${s.title}\n\n${s.narration}`).join('\n\n'));
console.log(`Prepared ${from} frames (${(from/30).toFixed(2)} seconds)`);
