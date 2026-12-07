import fs from 'node:fs';import path from 'node:path';import {root,run,findPython,probe} from './lib.mjs';
const version='ring-v4',id='E02-Ring-v4',name='Ring',out=path.join(root,'public/generated',id),delivery=path.join(root,'out/E02',version);fs.mkdirSync(out,{recursive:true});fs.mkdirSync(delivery,{recursive:true});const scenes=[{"id":"intro","narration":"这段视频讲环形全归约。八张卡按通信顺序组成逻辑环，每张卡从前一张接收，向后一张发送。"},{"id":"why","narration":"为什么用环？把数组分成八块，让不同块同时沿环推进，各张卡就能分担发送、接收和累加。数据量大时，这有利于利用带宽；它不保证通信轮次最少。"},{"id":"first","narration":"每个格子代表一个数据块，这里只放一个数。先看青色的第一块：一号卡把二交给二号卡，二号卡加上自己的三，得到五。其他卡也同时传递不同的块。"},{"id":"middle","narration":"接着，每张卡把刚收到的部分和继续往前送，下一张卡再加上自己对应位置的数。不同块在环上同时推进，中间几轮加速看。"},{"id":"last","narration":"第七轮，第一块传回零号卡。三十五加一，得到三十六。此时每张卡各持有一块完整结果，其余位置还没补齐。"},{"id":"collect","narration":"再传七轮，这次只复制完整结果，不再相加。每收到一块，就放回对应位置并继续转发。最后，每张卡都有八块完整结果。"},{"id":"end","narration":"先分块归约，再把结果补齐，就是这里的环形全归约。分担数据传输，是这种组织方式的主要考虑。"},{"id":"refs","narration":"原理参考这里列出的期刊论文，传递次序对照这里的固定代码。环表示逻辑顺序，实际连接还要根据硬件拓扑安排。"}];
fs.writeFileSync(path.join(out,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'+18%',scenes},null,2));
run(findPython(),[path.join(root,'scripts/tts.py'),path.join(out,'lesson.json'),out],{stdio:'inherit'});
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();let from=0;
for(const s of scenes){
 const seconds=Number(probe(path.join(out,s.id+'.mp3')).format.duration);
 const {words}=JSON.parse(fs.readFileSync(path.join(out,s.id+'.json'),'utf8'));
 if(norm(words.map(w=>w.text).join(''))!==norm(s.narration))throw Error('TTS mismatch');
 const chars=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));
 let offset=0;s.captions=[];
 for(const clause of s.narration.match(/[^，。！？]+[，。！？]?/g))for(const text of clause.match(/.{1,22}/gu)){
 const len=[...norm(text)].length;s.captions.push({text,startMs:200+chars[offset].start,endMs:200+chars[offset+len-1].end,timestampMs:null,confidence:null});offset+=len;}
 s.from=from;s.frames=Math.ceil((seconds+.65)*30);from+=s.frames;
 for(let i=0;i<s.captions.length-1;i++)s.captions[i].endMs=Math.min(s.captions[i].endMs,s.captions[i+1].startMs);
}
const parents=[];const events=[];const values=Array.from({length:8},(_,i)=>Array.from({length:8},(_,k)=>(i+1)*(k+1)));
for(let round=0;round<14;round++){const reducing=round<7,j=round%7,id=round===0?'first':round<6?'middle':round===6?'last':'collect',s=scenes.find(s=>s.id===id),n=id==='middle'?5:id==='collect'?7:1,step=id==='middle'?round-1:id==='collect'?j:0;
let start=s.from+Math.floor(s.frames*(.08+.82*step/n)),end=s.from+Math.floor(s.frames*(.08+.82*(step+.85)/n));
if(id==='first'){start=s.from+Math.round(s.captions.find(c=>c.text.includes('一号卡')).startMs/1000*30);end=s.from+Math.round((s.captions.find(c=>c.text.includes('得到五')).startMs/1000+.5)*30);}
if(id==='last'){start=s.from+10;end=s.from+Math.round((s.captions.find(c=>c.text.includes('得到三十六')).startMs/1000+.5)*30);}
const pending=[];for(let u=0;u<8;u++){const col=reducing?(u-j-1+16)%8:(u-j+8)%8,v=(u+1)%8,packet=values[u][col],base=values[v][col],result=reducing?packet+base:packet;events.push({phase:reducing?'reduce':'copy',round,col,sources:[u],to:v,base,values:[packet],result,start,arrive:reducing?Math.floor(start+(end-start)*.62):end,end});pending.push([v,col,result]);}for(const [v,k,result]of pending)values[v][k]=result;
}
fs.writeFileSync(path.join(root,'content/E02/'+version+'-timeline.json'),JSON.stringify({fps:30,frames:from,scenes,events,parents},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};
const srt=[];for(const s of scenes)for(const c of s.captions)srt.push((srt.length+1)+'\n'+stamp(s.from/30*1000+c.startMs)+' --> '+stamp(s.from/30*1000+c.endMs)+'\n'+c.text+'\n');
fs.writeFileSync(path.join(delivery,name+'.srt'),srt.join('\n'));
fs.writeFileSync(path.join(root,'content/E02/'+version+'-narration.md'),'# '+name+'\n\n'+scenes.map(s=>s.narration).join('\n\n'));
console.log(version+' '+from/30+'s');