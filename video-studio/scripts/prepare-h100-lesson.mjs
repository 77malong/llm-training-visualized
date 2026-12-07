import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {root,run,findPython,probe} from './lib.mjs';
const id='E02-H100-Lesson-v1',dir=path.join(root,'public/generated',id),out=path.join(root,'out/E02/h100-lesson-v1');fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(out,{recursive:true});
const scenes=[
 {id:'intro',title:'从一张 H100 开始',narration:'我们用这张图，认识一张 H 一百训练显卡。先看看各部分做什么，再跟着数据走一遍前向和反向计算。'},
 {id:'board',title:'供电与模块连接',narration:'最上面是供电电路，为芯片和显存供电。底部的 SXM 表示这张模块与服务器底板的连接方式，旁边是两种对外连接。'},
 {id:'hbm',title:'HBM：存放训练数据',narration:'左边是 HBM 显存。这个版本有八十 GB，分成五组堆栈。训练时，参数、输入、激活和梯度等数据都可能放在显存里。它们是数据，不是一块块独立的硬件。'},
 {id:'sm',title:'GPU 芯片与 SM',narration:'右边是 GPU 芯片。芯片里有一百三十二个 SM，也就是计算单元。图里画了几个作为代表，它们可以并行处理不同的计算任务。'},
 {id:'cores',title:'SM 里的计算与临时存储',narration:'放大一个 SM。Tensor Core 可以加速矩阵乘法，CUDA Core 等单元可以处理通用数值运算。计算时用到的临时数据，可以放在寄存器或共享内存中。'},
 {id:'cache',title:'缓存与显存控制器',narration:'芯片里还有 L 二缓存，能够暂存数据，减少重复访问显存。显存控制器负责管理芯片与 HBM 之间的数据读写。实际一次读取可能经过不同的缓存和片上存储。'},
 {id:'network',title:'显卡怎样与其他设备连接',narration:'多卡训练时，显卡还需要交换数据。NVLink 可以连接其他 GPU 或交换芯片；PCIe 可以连接服务器中的其他设备。跨服务器通信通常还需要网卡和网络。具体走哪条路径，要看机器拓扑。'},
 {id:'forward',title:'前向：从显存读取，算出激活',narration:'现在看一次前向计算。输入和参数从显存读出。数据经过缓存等存储层次，送到 SM 中的计算单元。计算得到激活，再写回显存。保留激活，可以让后面的反向计算用到它。'},
 {id:'backward',title:'反向：用激活计算参数梯度',narration:'反向时，后面的计算传来梯度。本例读取保存的激活，再结合传回的梯度，计算参数梯度。算出的梯度写回显存。不同算子需要保存或恢复的信息可能不同。'},
 {id:'update',title:'更新参数，进入下一步',narration:'如果训练方案需要跨卡汇总梯度，要先完成必要的通信。然后优化器根据梯度和自己的状态更新参数。更新后的参数留给下一步使用。这里展示的是一张卡上的简化过程。'},
 {id:'refs',title:'参考资料',narration:'图里的位置和数据路径是教学示意。H 一百的配置参考英伟达架构资料；流水线通信参考正式论文和固定版本的训练代码。'}
];
fs.writeFileSync(path.join(dir,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));run(findPython(),[path.join(root,'scripts/tts.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){const {words}=JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json')));assert.equal(norm(words.map(w=>w.text).join('')),norm(s.narration));const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));let offset=0;s.captions=[];for(const clause of s.narration.match(/[^，。！？；：]+[，。！？；：]?/g))for(const text of clause.match(/.{1,22}/gu)){const n=[...norm(text)].length;if(!n)continue;s.captions.push({text,startMs:200+chars[offset].start,endMs:200+chars[offset+n-1].end,timestampMs:null,confidence:null});offset+=n;}s.from=from;s.frames=Math.ceil((Number(probe(path.join(dir,s.id+'.mp3')).format.duration)+.8)*30);from+=s.frames;}
const time=(id,needle,atEnd=false)=>{const s=scenes.find(s=>s.id===id),c=s.captions.find(c=>c.text.includes(needle));assert.ok(c,`${id}: ${needle}`);return s.from+Math.round((atEnd?c.endMs:c.startMs)*.03);};
const events=[
 {scene:'forward',kind:'read',start:time('forward','输入和参数从显存读出'),end:time('forward','送到 SM',true)},
 {scene:'forward',kind:'activation',start:time('forward','计算得到激活'),end:time('forward','写回显存',true)},
 {scene:'backward',kind:'activationRead',start:time('backward','读取保存的激活'),end:time('backward','传回的梯度',true)},
 {scene:'backward',kind:'grad',start:time('backward','计算参数梯度'),end:time('backward','梯度写回显存',true)},
 {scene:'update',kind:'update',start:time('update','然后优化器'),end:time('update','更新参数',true)}
];for(const e of events)assert.ok(e.start<e.end);
fs.writeFileSync(path.join(root,'content/E02/h100-lesson-v1-timeline.json'),JSON.stringify({fps:30,frames:from,scenes,events},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};const caps=scenes.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));fs.writeFileSync(path.join(out,'H100-lesson.srt'),caps.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));fs.writeFileSync(path.join(out,'narration.md'),scenes.map(s=>`## ${s.title}\n\n${s.narration}`).join('\n\n'));console.log(`Prepared ${from} frames / ${from/30}s`);
