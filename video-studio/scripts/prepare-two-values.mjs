import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from './lib.mjs';
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};
const specs={
 tree:{base:'tree-v3',next:'tree-v5',name:'Tree',id:'E02-Tree-v5',text:{
 intro:'这段视频讲树形全归约。八张卡，每张卡两个数。第一列是一到八，第二列是十到八十。把显卡按固定代码组织成逻辑树，两个位置分别求和。',
 leaf:'先看二号卡。收到一号和三号的数组，按位置相加。第一格，三加二加四，得到九；第二格，三十加二十加四十，得到九十。另一条分支同时算出二十一、二百一十。',
 middle:'四号卡把自己的数组和两边传来的部分和相加，得到三十五、三百五十。',
 root:'最后传给零号卡。第一格，一加三十五，等于三十六；第二格，十加三百五十，等于三百六十。',
 down:'把完整数组沿树向下分发，先到四号，再到二号和六号，最后到叶子。收到以后保存并转发，不再相加。八张卡都拿到三十六、三百六十。',
 end:'两个位置的结果都齐了。这段一共做了十四次加法，完成十四次有效发送。每次传两个数，总共传了二十八个数。'}},
 ring:{base:'ring-v4',next:'ring-v6',name:'Ring',id:'E02-Ring-v6',text:{
 intro:'这段视频讲环形全归约。还是八张卡，每卡两个数。先排成两排，再按通信顺序组成逻辑环。',
 why:'这次数据很少，把两个数放在同一个数据块里，一起沿环传。实际的大数组可以拆成更多块，让不同的卡同时推进。我们先把这一组的传递看清楚。',
 first:'从一号卡开始，把二、二十传给二号卡。二号卡按对应位置相加：二加三，得到五；二十加三十，得到五十。算完，这一组再往后传。',
 middle:'接下来，每张卡接到部分和，都加上自己对应位置的数，再交给下一张卡。中间几次加快看。',
 last:'第七次传递，数组到达零号卡。一加三十五，等于三十六；十加三百五十，等于三百六十。两个位置的总和都算出来了。',
 collect:'从零号卡继续沿环分发。每张卡收到三十六、三百六十，就写回自己的两个位置，再传给下一张。这里不再相加，七次传递后，八张卡都有完整数组。',
 end:'这段也是十四次加法，十四次有效发送，每次两个数，共传二十八个数。这个小例子用来看懂路径，不用它判断大数组的带宽效率。'}}
};
async function prepare(scenes,dir){
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
 run(findPython(),[path.join(root,'scripts/tts.py'),path.join(dir,'lesson.json'),dir],{stdio:'inherit'});
 let from=0;
 for(const s of scenes){
  const seconds=Number(probe(path.join(dir,s.id+'.mp3')).format.duration),{words}=JSON.parse(fs.readFileSync(path.join(dir,s.id+'.json')));
  if(norm(words.map(w=>w.text).join(''))!==norm(s.narration))throw Error('TTS mismatch');
  const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));
  let offset=0;s.captions=[];
  for(const clause of s.narration.match(/[^，。！？；：]+[，。！？；：]?/g))for(const text of clause.match(/.{1,22}/gu)){
   const len=[...norm(text)].length;if(!len)continue;s.captions.push({text,startMs:200+chars[offset].start,endMs:200+chars[offset+len-1].end,timestampMs:null,confidence:null});offset+=len;
  }
  s.from=from;s.frames=Math.ceil((seconds+.65)*30);from+=s.frames;
  for(let i=0;i<s.captions.length-1;i++)s.captions[i].endMs=Math.min(s.captions[i].endMs,s.captions[i+1].startMs);
 }
 return from;
}
for(const [kind,spec]of Object.entries(specs)){
 const old=JSON.parse(fs.readFileSync(path.join(root,`content/E02/${spec.base}-timeline.json`)));
 const scenes=old.scenes.map(s=>({id:s.id,narration:spec.text[s.id]??s.narration}));
 const dir=path.join(root,'public/generated',spec.id);fs.mkdirSync(dir,{recursive:true});
 // Reuse unchanged voice assets with their existing cache keys.
 const oldId=kind==='tree'?'E02-Tree-v3':'E02-Ring-v4';
 for(const s of scenes)if(!spec.text[s.id])for(const ext of ['mp3','json'])fs.copyFileSync(path.join(root,'public/generated',oldId,s.id+'.'+ext),path.join(dir,s.id+'.'+ext));
 const frames=await prepare(scenes,dir);
 let events=[];
 if(kind==='tree'){
  events=old.events.map(e=>{const before=old.scenes.find(s=>e.start>=s.from&&e.start<s.from+s.frames),after=scenes.find(s=>s.id===before.id);const shift=x=>after.from+Math.round((x-before.from)/before.frames*after.frames);return {...e,width:2,start:shift(e.start),arrive:shift(e.arrive),end:shift(e.end)};});
  const leaf=scenes.find(s=>s.id==='leaf');
  for(const e of events.filter(e=>e.phase==='reduce')){
   const scene=scenes.find(s=>e.start>=s.from&&e.start<s.from+s.frames);
   const cue=scene.id==='leaf'&&e.to===2?leaf.captions.find(c=>c.text.includes('得到九十')):scene.captions[scene.captions.length-1];
   e.end=scene.from+Math.round((cue.endMs/1000+.1)*30);
   e.arrive=Math.min(e.arrive,e.end-10);
  }
 }else{
  const values=Array.from({length:8},(_,i)=>i+1);
  for(let round=0;round<14;round++){
   const reducing=round<7,j=round%7,id=round===0?'first':round<6?'middle':round===6?'last':'collect',s=scenes.find(s=>s.id===id),n=id==='middle'?5:id==='collect'?7:1,step=id==='middle'?round-1:id==='collect'?j:0;
   const start=s.from+Math.floor(s.frames*(.08+.82*step/n)),end=s.from+Math.floor(s.frames*(.08+.82*(step+.85)/n)),u=reducing?(j+1)%8:j,v=(u+1)%8,base=values[v],packet=values[u],result=reducing?packet+base:packet;
   events.push({phase:reducing?'reduce':'copy',round,col:0,width:2,sources:[u],to:v,base,values:[packet],result,start,arrive:reducing?Math.floor(start+(end-start)*.52):end,end});values[v]=result;
  }
 }
 fs.writeFileSync(path.join(root,`content/E02/${spec.next}-timeline.json`),JSON.stringify({fps:30,frames,scenes,events,parents:old.parents},null,2));
}
const comparisonScenes=[
 {id:'packets',narration:'现在，三个例子都是八张卡，每卡两个数。单树和这个单块环形，每次把两个数一起传，共十四次。双树把两格分开传，共二十八次，每次一个数。'},
 {id:'totals',narration:'所以，三种方式都传了二十八个数。两个位置各做七次加法，一共十四次。发送次数不同，不代表传输量不同。'},
 {id:'balance',narration:'还要看工作怎么分。树的不同分支可以同时推进，双树再把两格的转发任务分开。这个单块环形沿环走七次求和，再走七次分发。这里比较逻辑过程，不代表实际运行速度。'}
];
const extra=await prepare(comparisonScenes,path.join(root,'public/generated/E02-TwoValueCosts'));
fs.writeFileSync(path.join(root,'content/E02/two-value-cost-timeline.json'),JSON.stringify({frames:extra,fps:30,scenes:comparisonScenes},null,2));
for(const [version,base,name]of [['tree-v5','tree-v5','Tree'],['ring-v6','ring-v6','Ring'],['double-tree-v4','double-tree-v2','DoubleTree']]){
 const t=JSON.parse(fs.readFileSync(path.join(root,`content/E02/${base}-timeline.json`))),ref=t.scenes.find(s=>s.id==='refs');
 const all=[...t.scenes.filter(s=>s.id!=='refs'),...comparisonScenes.map(s=>({...s,from:ref.from+s.from})),{...ref,from:ref.from+extra}];
 const delivery=path.join(root,'out/E02',version);fs.mkdirSync(delivery,{recursive:true});
 const caps=all.flatMap(s=>s.captions.map(c=>({...c,startMs:s.from/30*1000+c.startMs,endMs:s.from/30*1000+c.endMs})));
 fs.writeFileSync(path.join(delivery,name+'.srt'),caps.map((c,i)=>`${i+1}\n${stamp(c.startMs)} --> ${stamp(c.endMs)}\n${c.text}\n`).join('\n'));
 fs.writeFileSync(path.join(root,`content/E02/${version}-narration.md`),'# 每卡两个数\n\n'+all.map(s=>s.narration).join('\n\n'));
 console.log(version+' '+(t.frames+extra)/30+'s');
}
