import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {root,run,findPython,probe} from './lib.mjs';
const id='E02-H100-Lesson-v4',dir=path.join(root,'public/generated',id),out=path.join(root,'out/E02/h100-lesson-v4');fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(out,{recursive:true});
const old=JSON.parse(fs.readFileSync(path.join(root,'content/E02/h100-lesson-v3-timeline.json'),'utf8'));
const oldScene=id=>{const s=old.scenes.find(s=>s.id===id);assert.ok(s);return {id,title:s.title,narration:s.narration};};
const scenes=[
 {id:'intro',title:'认识 H100 的各个模块',narration:'这是一张 H 一百训练显卡。我们看看它有哪些部分，各自做什么，训练数据又是怎样被处理的。'},
 oldScene('board'),
 {id:'hbm',title:'HBM 显存里放什么',narration:'左边是 HBM 显存。这个版本有八十 GB，分成五组堆栈。训练时，显存里会放模型参数，也就是模型要学习的数字；还会放输入数据，以及前向计算得到的激活。反向算出的梯度，和更新参数用的优化器状态，也可以放在显存里。具体怎么存，要看训练方案。'},
 oldScene('sm'),
 {id:'tensor',title:'Tensor Core：矩阵计算',narration:'放大一个 SM，里面有不同的计算单元。Tensor Core 擅长矩阵乘加。比如训练大模型时，输入和权重常常要做矩阵乘法，这类计算可以交给 Tensor Core 加速。'},
 {id:'cuda',title:'CUDA Core：逐个数值计算',narration:'CUDA Core 也是计算单元，但更适合处理通用的数值运算。比如两个数组对应位置逐个相加，就可以由 CUDA Core 来做。同一个模型里的计算可能用到两种单元，具体取决于算子实现。'},
 {id:'register',title:'寄存器：线程的临时数据',narration:'计算时，每个线程还需要暂存自己正在使用的数字。例如，一次计算还没结束的中间结果，可以放在寄存器里，供这个线程反复使用。寄存器在 SM 内，容量很小，通常由编译器分配。'},
 {id:'shared',title:'共享内存与 HBM',narration:'共享内存也在 SM 内。常见用法中，同一个线程块里的多个线程可以使用它。比如多个线程都要用到同一小块数据，可以先把数据放进共享内存，再一起读取。相比之下，HBM 容量大得多，可以保存参数和训练数据；共享内存容量小，通常只在当前线程块执行期间使用。'},
 {id:'l2',title:'L2 缓存：减少重复访问显存',narration:'GPU 芯片里还有 L 二缓存，多个 SM 可以通过它访问数据。比如一个 SM 刚读过一块数据，另一个 SM 又要用，如果这块数据还在 L 二里，就可以直接从缓存读取，不必再访问显存。缓存里的内容会变化，不保证每次都能命中。'},
 {id:'controller',title:'显存控制器：管理 HBM 读写',narration:'当需要访问 HBM 时，显存控制器负责管理对显存的读写。接到请求后，它根据地址定位显存数据，安排读写的先后。比如请求的数据没有在缓存里，就需要从 HBM 取回；写入显存时，控制器也会安排相应的访问。它负责数据进出显存，不负责替计算单元做乘法。'},
 oldScene('network'),
 {id:'flow',title:'把这些模块连起来',narration:'把这些部分连起来看。以一次读取为例，计算单元需要数据，先查看缓存。如果没有命中，再由显存控制器从 HBM 取回。计算时，线程可以使用寄存器，也可以利用共享内存复用数据。计算单元处理完之后，需要保留的结果可以写回显存。实际路径会随算子和缓存状态变化。'},
 {id:'refs',title:'参考资料',narration:'硬件配置和模块作用参考英伟达的 H 一百架构资料与 CUDA 文档。图中的数据路径是简化示意，实际使用方式取决于系统和算子实现。'}
];
for(const s of scenes){if(['board','sm','network'].includes(s.id))for(const ext of ['mp3','json'])fs.copyFileSync(path.join(root,'public/generated/E02-H100-Lesson-v3',s.id+'.'+ext),path.join(dir,s.id+'.'+ext));}
fs.writeFileSync(path.join(dir,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
run(findPython(),[path.join(root,'scripts/tts-h100-v3.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){const {words}=JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json'),'utf8'));assert.equal(norm(words.map(w=>w.text).join('')),norm(s.narration),s.id);
 const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));let offset=0;s.captions=[];
 for(const text of s.narration.match(/[^，。！？；：]+[，。！？；：]?/g)){const n=[...norm(text)].length;if(!n)continue;const display=text.replaceAll('H 一百','H100').replaceAll('L 二','L2').replace(/(H100|L2)(?=[\u4e00-\u9fff])/gu,'$1 ');s.captions.push({text:display,startMs:200+chars[offset].start,endMs:200+chars[offset+n-1].end,timestampMs:null,confidence:null});offset+=n;}assert.equal(offset,chars.length);s.from=from;s.frames=Math.ceil((Number(probe(path.join(dir,s.id+'.mp3')).format.duration)+.8)*30);from+=s.frames;}
const time=(id,needle,end=false)=>{const s=scenes.find(v=>v.id===id),c=s.captions.find(v=>v.text.includes(needle));assert.ok(c,`${id}: ${needle}`);return s.from+Math.round((end?c.endMs:c.startMs)*.03);};
const events=[
 {kind:'tensor',start:time('tensor','输入和权重'),end:time('tensor','加速',true)},
 {kind:'cuda',start:time('cuda','两个数组'),end:time('cuda','CUDA Core 来做',true)},
 {kind:'reg',start:time('register','中间结果'),end:time('register','反复使用',true)},
 {kind:'shared',start:time('shared','先把数据'),end:time('shared','一起读取',true)},
 {kind:'l2miss',start:time('l2','一个 SM 刚读过'),end:time('l2','一个 SM 刚读过',true)},
 {kind:'l2hit',start:time('l2','如果这块数据'),end:time('l2','不必再访问显存',true)},
 {kind:'controller',start:time('controller','比如请求'),end:time('controller','取回',true)},
 {kind:'flowread',start:time('flow','以一次读取'),end:time('flow','取回',true)},
 {kind:'flowcompute',start:time('flow','计算时'),end:time('flow','复用数据',true)},
 {kind:'flowwrite',start:time('flow','计算单元处理完'),end:time('flow','写回显存',true)}
];for(const e of events)assert.ok(e.start<e.end,e.kind);
fs.writeFileSync(path.join(root,'content/E02/h100-lesson-v4-timeline.json'),JSON.stringify({fps:30,frames:from,scenes,events},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};const caps=scenes.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));fs.writeFileSync(path.join(out,'H100-lesson-v4.srt'),caps.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));fs.writeFileSync(path.join(out,'narration.md'),scenes.map(s=>`## ${s.title}\n\n${s.narration}`).join('\n\n'));console.log(`Prepared ${from} frames / ${(from/30).toFixed(2)}s`);
