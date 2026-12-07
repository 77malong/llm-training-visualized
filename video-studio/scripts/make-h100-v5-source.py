from pathlib import Path

root = Path(__file__).resolve().parents[1]
prep = (root / 'scripts/prepare-h100-lesson-v4.mjs').read_text(encoding='utf-8')
prep = prep.replace('E02-H100-Lesson-v4', 'E02-H100-Lesson-v5').replace('h100-lesson-v4', 'h100-lesson-v5').replace('H100-lesson-v4', 'H100-lesson-v5')
prep = prep.replace("for(const s of scenes){if(['board','sm','network'].includes(s.id))for(const ext of ['mp3','json'])fs.copyFileSync(path.join(root,'public/generated/E02-H100-Lesson-v3',s.id+'.'+ext),path.join(dir,s.id+'.'+ext));}", "for(const s of scenes.filter(x=>!['intro','flow','cluster'].includes(x.id)))for(const ext of ['mp3','json']){const src=path.join(root,'public/generated/E02-H100-Lesson-v4',s.id+'.'+ext);if(fs.existsSync(src))fs.copyFileSync(src,path.join(dir,s.id+'.'+ext));}")
prep = prep.replace('这是一张 H 一百训练显卡。我们看看它有哪些部分，各自做什么，训练数据又是怎样被处理的。', '训练大模型时，显卡既要保存数据，也要用这些数据做计算。我们以 H 一百为例，看看它有哪些部分，数据又是怎么被处理的。')
prep = prep.replace('把这些部分连起来看。以一次读取为例，计算单元需要数据，先查看缓存。如果没有命中，再由显存控制器从 HBM 取回。计算时，线程可以使用寄存器，也可以利用共享内存复用数据。计算单元处理完之后，需要保留的结果可以写回显存。实际路径会随算子和缓存状态变化。', '把刚才这些部分连起来看。显存里放着输入和参数，计算时，GPU 取出当前需要的一小块数据。在这个例子里，一部分数据放进共享内存，供同一个线程块里的线程重复使用。Tensor Core 可以用输入和参数做矩阵计算。线程正在使用的临时值，可以放在寄存器中。计算完成后，需要保留的结果可以写入显存，供后续计算使用。实际数据路径会随算子实现和缓存状态变化。')
prep = prep.replace(" oldScene('network'),\n {id:'flow'", " {id:'flow'")
prep = prep.replace(" {id:'refs',title:", " oldScene('network'),\n {id:'cluster',title:'从单卡到四台服务器',narration:'一张卡内部的数据要流动，多张卡训练时也需要交换数据。一台服务器可以装八张 GPU，四台服务器就有三十二张卡。跨服务器传输通常还需要网卡和网络，具体路径取决于机器的连接方式。'},\n {id:'refs',title:")
prep = prep.replace("{kind:'flowread',start:time('flow','以一次读取'),end:time('flow','取回',true)},", "{kind:'flowread',start:time('flow','GPU 取出'),end:time('flow','一小块数据',true)},")
prep = prep.replace("{kind:'flowcompute',start:time('flow','计算时'),end:time('flow','复用数据',true)},", "{kind:'flowcompute',start:time('flow','在这个例子'),end:time('flow','重复使用',true)},\n {kind:'flowtensor',start:time('flow','Tensor Core'),end:time('flow','矩阵计算',true)},\n {kind:'flowregister',start:time('flow','线程正在使用'),end:time('flow','寄存器中',true)},")
prep = prep.replace("{kind:'flowwrite',start:time('flow','计算单元处理完'),end:time('flow','写回显存',true)}", "{kind:'flowwrite',start:time('flow','计算完成后'),end:time('flow','供后续计算使用',true)}")
prep = prep.replace("run(findPython(),[path.join(root,'scripts/tts-h100-v3.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});", "if(process.argv.includes('--silent-preview'))run(process.execPath,[path.join(root,'scripts/h100-v5-silent-preview.mjs'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});else run(findPython(),[path.join(root,'scripts/tts-h100-v3.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});")
prep = prep.replace('{fps:30,frames:from,scenes,events}', "{fps:30,frames:from,preview:process.argv.includes('--silent-preview'),scenes,events}")
prep = prep.replace("path.join(out,'H100-lesson-v5.srt')", "path.join(out,process.argv.includes('--silent-preview')?'H100-lesson-v5-estimated-preview.srt':'H100-lesson-v5.srt')")
(root / 'scripts/prepare-h100-lesson-v5.mjs').write_text(prep, encoding='utf-8')

source = (root / 'src/episodes/H100LessonV4.tsx').read_text(encoding='utf-8')
source = source.replace('h100-lesson-v4-timeline.json','h100-lesson-v5-timeline.json').replace('E02-H100-Lesson-v4','E02-H100-Lesson-v5').replace('H100LessonV4','H100LessonV5')
core_start=source.index('function Cores(')
core_end=source.index('function Storage(',core_start)
source=source[:core_start]+(root / 'scripts/h100-v5-cores.inc').read_text(encoding='utf-8')+'\n'+source[core_end:]
source = source.replace("['l2','controller','flow'].includes(s.id)?<Memory f={f} scene={s.id}/>", "s.id==='flow'?<DataFlow f={f}/>:s.id==='cluster'?<Cluster f={f}/>:['l2','controller'].includes(s.id)?<Memory f={f} scene={s.id}/>")
source = source.replace("s.id==='hbm'?<Hbm f={f}/>", "s.id==='intro'?<Introduction f={f}/>:s.id==='hbm'?<Hbm f={f}/>")
source = source.replace("<div style={{position:'absolute',left:0,right:0,bottom:0,height:112", "{timeline.preview&&['intro','flow','cluster'].includes(s.id)&&<div style={{position:'absolute',right:90,top:110,background:'#fff0d8',color:'#854d12',padding:'8px 15px',borderRadius:8,fontSize:19,fontWeight:700}}>预览：本段暂无配音，字幕时间为估算</div>}<div style={{position:'absolute',left:0,right:0,bottom:0,height:112")
marker='function Overview({f,id}'
assert marker in source
flow = (root / 'scripts/h100-v5-scenes.inc').read_text(encoding='utf-8')
source=source.replace(marker,flow+'\n'+marker)
(root / 'src/episodes/H100LessonV5.tsx').write_text(source,encoding='utf-8')
