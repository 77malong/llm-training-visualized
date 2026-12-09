import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {root,run,findPython,probe,ffmpeg} from '../lib.mjs';
const id='E02-SendRecv-v1',dir=path.join(root,'public/generated',id),out=path.join(root,'out/E02/send-recv-v1');
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(out,{recursive:true});
const scenes=[
 {id:'intro',title:'显卡之间怎样传数据？',narration:'这段视频讲显卡之间的发送和接收。我们先从四台机器中的一台开始，放大其中的两张卡。'},
 {id:'buffers',title:'发送缓冲区 → 接收缓冲区',narration:'零号卡的发送缓冲区里有两个数，三和六。一号卡准备了两个位置，用来接收这份数据。这里的空格表示还没收到。'},
 {id:'transfer',title:'GPU 0 发送，GPU 1 接收',narration:'零号卡向一号卡发送数组。一号卡从零号卡接收，把数据写进自己的接收缓冲区。两个数到齐以后，一号卡就能使用三和六；零号卡原来的数组也还在。'},
 {id:'match',title:'说清楚发给谁、从谁接收',narration:'这一次，发送方指定目标是一号，接收方指定来源是零号。两边还要约定一致的数据类型和数量。等接收完成，一号卡后面的计算才能使用这份数据。'},
 {id:'group',title:'八卡通信组里，只有 0 → 1 在传',narration:'把画面拉回八张卡。卡片上的编号是这次通信组里的编号，也叫 rank。刚才只演示零号发给一号，其他卡没有参与这条消息。画面的箭头表示逻辑通信，实际走哪条连接由系统决定。'},
 {id:'pipeline',title:'训练中：流水线阶段之间传激活',narration:'训练时，流水线可以把模型的不同层放在不同的卡上。前一阶段算出激活，发给后一阶段；后一阶段收到后，才能继续前向计算。画面里的两个数只是缩小的示例。'},
 {id:'refs',title:'参考资料',narration:'这一例参考流水线并行论文，以及固定版本的训练代码。它只说明一次发送和接收，不代表完整训练过程。'}
];
fs.writeFileSync(path.join(dir,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
if(process.argv.includes('--silent')){
 for(const s of scenes){let n=0;const words=[...s.narration].map(text=>{const startMs=n*190;n++;return {text,startMs,endMs:n*190};});fs.writeFileSync(path.join(dir,s.id+'.json'),JSON.stringify({words,estimated:true}));}
}else if(process.argv.includes('--offline')){
 const command=`Add-Type -AssemblyName System.Speech; $spec = Get-Content -Raw -Encoding UTF8 $env:SENDRECV_LESSON | ConvertFrom-Json; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice('Microsoft Kangkang'); $s.Rate=2; foreach($scene in $spec.scenes){$items=@();$i=0;foreach($c in [regex]::Matches($scene.narration,'[^，。！？；：]+[，。！？；：]?')){$f=Join-Path $env:SENDRECV_DIR ($scene.id+'-'+$i+'.wav');$s.SetOutputToWaveFile($f);$s.Speak($c.Value);$s.SetOutputToNull();$items+=@{text=$c.Value;file=$f};$i++};$items | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 (Join-Path $env:SENDRECV_DIR ($scene.id+'-clauses.json'))};$s.Dispose()`;
 run('powershell.exe',['-NoProfile','-Command',command],{stdio:'inherit',env:{...process.env,SENDRECV_LESSON:path.join(dir,'lesson.json'),SENDRECV_DIR:dir}});
 for(const s of scenes){const parts=JSON.parse(fs.readFileSync(path.join(dir,s.id+'-clauses.json'),'utf8').replace(/^\uFEFF/,''));let start=0;const words=[];
 for(const part of parts){const ms=Number(probe(part.file).format.duration)*1000;words.push({text:part.text,startMs:start,endMs:start+ms});start+=ms;}
 const list=path.join(dir,s.id+'-concat.txt');fs.writeFileSync(list,parts.map(p=>`file '${p.file.replaceAll('\\','/')}'`).join('\n'));
 run(ffmpeg,['-y','-f','concat','-safe','0','-i',list,'-codec:a','libmp3lame','-q:a','3',path.join(dir,s.id+'.mp3')]);
 fs.writeFileSync(path.join(dir,s.id+'.json'),JSON.stringify({voice:'Microsoft Kangkang (offline)',rate:2,words},null,2));
 }
}else run(findPython(),[path.join(root,'scripts/tts.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){const {words}=JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json')));assert.equal(norm(words.map(w=>w.text).join('')),norm(s.narration));const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));let offset=0;s.captions=[];
for(const clause of s.narration.match(/[^，。！？；：]+[，。！？；：]?/g))for(const text of clause.match(/.{1,22}/gu)){const n=[...norm(text)].length;if(!n)continue;s.captions.push({text,startMs:200+chars[offset].start,endMs:200+chars[offset+n-1].end,timestampMs:null,confidence:null});offset+=n;}
s.from=from;s.frames=process.argv.includes('--silent')?Math.ceil((words.at(-1).endMs/1000+.8)*30):Math.ceil((Number(probe(path.join(dir,s.id+'.mp3')).format.duration)+.8)*30);from+=s.frames;}
const transfer=scenes.find(s=>s.id==='transfer');const start=transfer.from+Math.round(transfer.captions[0].startMs*.03);const finish=transfer.from+Math.round(transfer.captions.find(c=>c.text.includes('两个数到齐')).startMs*.03);assert.ok(finish>start);
fs.writeFileSync(path.join(root,'content/E02/communication/send-recv-v1-timeline.json'),JSON.stringify({fps:30,frames:from,silent:process.argv.includes('--silent'),scenes,transfer:{start,finish,src:0,dst:1,values:[3,6]}},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};
const caps=scenes.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));
fs.writeFileSync(path.join(out,'SendRecv.srt'),caps.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));
fs.writeFileSync(path.join(out,'narration.md'),scenes.map(s=>`## ${s.title}\n\n${s.narration}`).join('\n\n'));
console.log(`Prepared ${from} frames / ${from/30}s`);
