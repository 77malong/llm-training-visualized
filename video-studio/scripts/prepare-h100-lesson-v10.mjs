import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {root,run,findPython,probe} from './lib.mjs';
const id='E02-H100-Lesson-v10',dir=path.join(root,'public/generated',id),out=path.join(root,'out/E02/h100-lesson-v10');fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(out,{recursive:true});
const old=JSON.parse(fs.readFileSync(path.join(root,'content/E02/h100-lesson-v3-timeline.json'),'utf8'));
const oldScene=id=>{const s=old.scenes.find(s=>s.id===id);assert.ok(s);return {id,title:s.title,narration:s.narration};};
const scenes=[
 {id:'intro',title:'认识 H100 的各个模块',narration:'训练大模型时，显卡既要保存数据，也要用这些数据做计算。我们以 H 一百为例，看看它有哪些部分，数据又是怎么被处理的。'},
 {id:'hbm',title:'HBM 显存里放什么',narration:'这是 HBM 显存。这个版本有八十 GB，分成五组堆栈。训练时，HBM 显存通常用来存放模型参数，前向计算产生的激活，反向传播算出的梯度，输入数据，以及更新参数时使用的优化器状态。'},
 {id:'sm',title:'GPU 芯片与 SM',narration:'右边是 GPU 芯片。芯片里有一百三十二个 SM 计算单元，它们可以并行处理不同的计算任务。'},
 {id:'tensor',title:'Tensor Core：矩阵计算',narration:'放大一个 SM，里面有不同的计算单元。Tensor Core 擅长矩阵乘加。比如训练大模型时，输入和权重常常要做矩阵乘法，这类计算可以交给 Tensor Core 加速。'},
 {id:'cuda',title:'CUDA Core：逐个数值计算',narration:'CUDA Core 也是计算单元，但更适合处理通用的数值运算。比如两个数组对应位置逐个相加，就可以由 CUDA Core 来做。同一个模型里的计算可能用到两种单元，具体取决于算子实现。'},
 {id:'register',title:'寄存器：线程的临时数据',narration:'计算时，每个线程还需要暂存自己正在使用的数字。例如，一次计算还没结束的中间结果，可以放在寄存器里，供这个线程反复使用。寄存器在 SM 内，容量很小，通常由编译器分配。'},
 {id:'shared',title:'共享内存与 HBM',narration:'共享内存也在 SM 内。常见用法中，同一个线程块里的多个线程可以使用它。比如多个线程都要用到同一小块数据，可以先把数据放进共享内存，再一起读取。相比之下，HBM 容量大得多，可以保存参数和训练数据；共享内存容量小，通常只在当前线程块执行期间使用。'},
 {id:'l2',title:'L2 缓存：减少重复访问显存',narration:'GPU 芯片里还有 L 二缓存，多个 SM 可以通过它访问数据。比如一个 SM 刚读过一块数据，另一个 SM 又要用，如果这块数据还在 L 二里，就可以直接从缓存读取，不必再访问显存。缓存里的内容会变化，不保证每次都能命中。'},
 {id:'controller',title:'显存控制器：管理 HBM 读写',narration:'当需要访问 HBM 时，显存控制器负责管理对显存的读写。接到请求后，它根据地址定位显存数据，安排读写的先后。比如请求的数据没有在缓存里，就需要从 HBM 取回；写入显存时，控制器也会安排相应的访问。它负责数据进出显存，不负责替计算单元做乘法。'},
 {id:'flow',title:'把这些模块连起来',narration:'把刚才这些部分连起来看。显存里放着输入和参数，计算时，GPU 取出当前需要的一小块数据。在这个例子里，一部分数据放进共享内存，供同一个线程块里的线程重复使用。Tensor Core 可以用输入和参数做矩阵计算。线程正在使用的临时值，可以放在寄存器中。计算完成后，需要保留的结果可以写入显存，供后续计算使用。实际数据路径会随算子实现和缓存状态变化。'},
 {id:'nvlink',title:'八张 GPU 怎样通过 NVLink 连接',narration:'多张 GPU 训练时，还需要彼此交换数据。以 HGX H 一百八卡系统为例，八张 GPU 通过 NVLink 接入四颗 NVSwitch 交换芯片。比如 GPU 零发出的数据，可以先到一颗 NVSwitch，再转给 GPU 一。'},
 {id:'pcie',title:'PCIe 连接服务器中的设备',narration:'GPU 也要和服务器里的其他设备交换数据。比如 CPU 准备的训练数据，可以从主机内存经 PCIe 传到 GPU。在支持直接访问的配置下，网卡也可以通过 PCIe 从 GPU 显存读取数据，再发往服务器网络。图中是一种简化连接，实际路径取决于机器配置。'},
 {id:'cluster',title:'四台服务器怎样交换数据',narration:'把视角拉远，一共四台服务器，每台有八张 GPU。比如第一台的 GPU 要向第二台发送数据，可以经本机网卡送上服务器网络，再由对方网卡送到目标 GPU。实际路径取决于机器和网络配置。'},
 {id:'refs',title:'参考资料',narration:'硬件配置和模块作用参考英伟达的 H 一百架构资料与 CUDA 文档。图中的数据路径是简化示意，实际使用方式取决于系统和算子实现。'}
];
const v9=JSON.parse(fs.readFileSync(path.join(root,'content/E02/h100-lesson-v9-timeline.json'),'utf8'));
for(const s of scenes)if(v9.scenes.find(v=>v.id===s.id)?.narration===s.narration)for(const ext of ['mp3','json']){const src=path.join(root,'public/generated/E02-H100-Lesson-v9',s.id+'.'+ext);if(fs.existsSync(src))fs.copyFileSync(src,path.join(dir,s.id+'.'+ext));}
fs.writeFileSync(path.join(dir,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
if(process.argv.includes('--silent-preview'))run(process.execPath,[path.join(root,'scripts/h100-v10-silent-preview.mjs'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});else run(findPython(),[path.join(root,'scripts/tts-h100-v3.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){const {words}=JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json'),'utf8'));assert.equal(norm(words.map(w=>w.text).join('')),norm(s.narration),s.id);
 const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));let offset=0;s.captions=[];
 for(const text of s.narration.match(/[^，。！？；：]+[，。！？；：]?/g)){const n=[...norm(text)].length;if(!n)continue;const display=text.replaceAll('H 一百','H100').replaceAll('L 二','L2').replaceAll('GPU 零','GPU 0').replaceAll('GPU 一','GPU 1').replace(/(H100|L2)(?=[\u4e00-\u9fff])/gu,'$1 ');s.captions.push({text:display,startMs:200+chars[offset].start,endMs:200+chars[offset+n-1].end,timestampMs:null,confidence:null});offset+=n;}assert.equal(offset,chars.length);s.from=from;s.frames=Math.ceil((Number(probe(path.join(dir,s.id+'.mp3')).format.duration)+.8)*30);from+=s.frames;}
const time=(id,needle,end=false)=>{const s=scenes.find(v=>v.id===id),c=s.captions.find(v=>v.text.includes(needle));assert.ok(c,`${id}: ${needle}`);return s.from+Math.round((end?c.endMs:c.startMs)*.03);};
const events=[
 {kind:'tensor',start:time('tensor','输入和权重'),end:time('tensor','加速',true)},
 {kind:'cuda',start:time('cuda','两个数组'),end:time('cuda','CUDA Core 来做',true)},
 {kind:'reg',start:time('register','中间结果'),end:time('register','反复使用',true)},
 {kind:'shared',start:time('shared','先把数据'),end:time('shared','一起读取',true)},
 {kind:'l2miss',start:time('l2','一个 SM 刚读过'),end:time('l2','一个 SM 刚读过',true)},
 {kind:'l2hit',start:time('l2','如果这块数据'),end:time('l2','不必再访问显存',true)},
 {kind:'controller',start:time('controller','比如请求'),end:time('controller','取回',true)},
 {kind:'flowread',start:time('flow','GPU 取出'),end:time('flow','一小块数据',true)},
 {kind:'flowcompute',start:time('flow','在这个例子'),end:time('flow','重复使用',true)},
 {kind:'flowtensor',start:time('flow','Tensor Core'),end:time('flow','矩阵计算',true)},
 {kind:'flowregister',start:time('flow','线程正在使用'),end:time('flow','寄存器中',true)},
 {kind:'flowwrite',start:time('flow','计算完成后'),end:time('flow','供后续计算使用',true)}
 ,{kind:'nvlinks',start:time('nvlink','通过 NVLink'),end:time('nvlink','交换芯片',true)}
 ,{kind:'nvpacket',start:time('nvlink','比如 GPU 0'),end:time('nvlink','GPU 1',true)}
 ,{kind:'pcieinput',start:time('pcie','比如 CPU'),end:time('pcie','传到 GPU',true)}
 ,{kind:'pcienet',start:time('pcie','在支持直接访问'),end:time('pcie','服务器网络',true)}
 ,{kind:'clustertransfer',start:time('cluster','比如第一台'),end:time('cluster','目标 GPU',true)}
];for(const e of events)assert.ok(e.start<e.end,e.kind);
fs.writeFileSync(path.join(root,'content/E02/h100-lesson-v10-timeline.json'),JSON.stringify({fps:30,frames:from,preview:process.argv.includes('--silent-preview'),scenes,events},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};const caps=scenes.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));fs.writeFileSync(path.join(out,process.argv.includes('--silent-preview')?'H100-lesson-v10-estimated-preview.srt':'H100-lesson-v10.srt'),caps.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));fs.writeFileSync(path.join(out,'narration.md'),scenes.map(s=>`## ${s.title}\n\n${s.narration}`).join('\n\n'));console.log(`Prepared ${from} frames / ${(from/30).toFixed(2)}s`);
