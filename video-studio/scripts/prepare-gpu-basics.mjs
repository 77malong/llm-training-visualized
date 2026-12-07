import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {root,run,findPython,probe} from './lib.mjs';
const id='E02-GpuBasics-v1',dir=path.join(root,'public/generated',id),out=path.join(root,'out/E02/gpu-basics-v1');fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(out,{recursive:true});
const scenes=[
 {id:'intro',title:'一张训练显卡上有什么？',narration:'训练大模型时，我们经常说显卡在算。那一张显卡里，到底有哪些东西？我们先放大四台机器中的一张卡。'},
 {id:'overview',title:'显卡：GPU 芯片 + 显存 + 连接',narration:'先看两个主要部分。中间是 GPU 芯片，负责执行计算；旁边是显存，用来存放计算要用的数据。显卡还通过互连与其他设备交换数据。'},
 {id:'support',title:'供电和散热：让显卡稳定工作',narration:'显卡上还有供电和散热装置。供电部分给芯片和显存提供电力，散热装置把运行时产生的热量带走。不同服务器的散热方式可能不同。'},
 {id:'memory',title:'显存里存什么？',narration:'训练时，显存里可能放着模型参数、输入数据，还有前向计算产生的激活。反向传播时还会产生梯度。这个简单例子里，优化器状态也放在本卡显存。'},
 {id:'compute',title:'GPU 芯片：多个计算单元并行工作',narration:'GPU 芯片里有很多计算单元，可以同时处理不同的计算。以支持 Tensor Core 的英伟达显卡为例，这些单元可以加速矩阵乘法，这类计算在大模型里很常见。'},
 {id:'forward',title:'前向：读取输入和参数，算出激活',narration:'看一个缩小的例子。计算时，输入和参数从显存经过片上存储，送到计算单元。计算单元得到激活，结果再写回显存，供后面的计算使用。'},
 {id:'backward',title:'反向：利用激活计算梯度，再更新参数',narration:'到了反向传播，计算会用到前向保留的激活，算出参数对应的梯度。随后优化器根据梯度和自己的状态更新参数，下一步就可以使用更新后的参数。'},
 {id:'connect',title:'多卡训练：数据还要在卡之间传',narration:'当模型或数据分到多张卡上，卡之间还要交换数据。比如流水线训练中，一张卡把激活发给下一阶段。具体走什么连接，取决于机器和通信方案。'},
 {id:'refs',title:'参考资料',narration:'这是一张显卡的简化示意，实际结构和连接会随硬件型号变化。后面我们再回到四台机器，看看显卡之间怎样通信。'}
];
fs.writeFileSync(path.join(dir,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));run(findPython(),[path.join(root,'scripts/tts.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){const {words}=JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json')));assert.equal(norm(words.map(w=>w.text).join('')),norm(s.narration));const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));let offset=0;s.captions=[];for(const clause of s.narration.match(/[^，。！？；：]+[，。！？；：]?/g))for(const text of clause.match(/.{1,22}/gu)){const n=[...norm(text)].length;if(!n)continue;s.captions.push({text,startMs:200+chars[offset].start,endMs:200+chars[offset+n-1].end,timestampMs:null,confidence:null});offset+=n;}s.from=from;s.frames=Math.ceil((Number(probe(path.join(dir,s.id+'.mp3')).format.duration)+.8)*30);from+=s.frames;}
fs.writeFileSync(path.join(root,'content/E02/gpu-basics-v1-timeline.json'),JSON.stringify({fps:30,frames:from,scenes},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};const caps=scenes.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));
fs.writeFileSync(path.join(out,'GpuBasics.srt'),caps.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));fs.writeFileSync(path.join(out,'narration.md'),scenes.map(s=>`## ${s.title}\n\n${s.narration}`).join('\n\n'));console.log(`Ready ${from} frames / ${from/30}s`);
