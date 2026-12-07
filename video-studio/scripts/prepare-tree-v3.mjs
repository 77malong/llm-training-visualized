import fs from 'node:fs';import path from 'node:path';import {root,run,findPython,probe} from './lib.mjs';
const version='tree-v3',id='E02-Tree-v3',name='Tree',out=path.join(root,'public/generated',id),delivery=path.join(root,'out/E02',version);fs.mkdirSync(out,{recursive:true});fs.mkdirSync(delivery,{recursive:true});const scenes=[{"id":"intro","narration":"这段视频讲树形全归约。八张卡，每张卡一个数。我们按固定版本的代码，把它们组织成一棵逻辑树。"},{"id":"why","narration":"为什么组织成树？不同分支可以同时汇总，每一层只把部分和交给上层。这棵八卡树，最远经过三条边就到根节点；规模增大时，树的高度按对数增长。"},{"id":"layout","narration":"这里的连法来自英伟达通信库的树生成函数。一号和三号接到二号，五号和七号接到六号；二号和六号接到四号，四号再接到零号。这是按编号生成的逻辑关系。"},{"id":"leaf","narration":"先从叶子开始。二号卡收到二和四，加上自己的三，得到九。另一边同时计算，七加六加八，得到二十一。"},{"id":"middle","narration":"四号卡接到九和二十一，加上自己的五，得到三十五。"},{"id":"root","narration":"再把三十五交给零号卡，加上本地的一，得到三十六。"},{"id":"down","narration":"总和再沿树向下分发，先到四号，再到二号和六号，最后到叶子。收到以后只保存和转发，八张卡都拿到三十六。"},{"id":"end","narration":"树形组织让分支同时推进，缩短逐层等待的链条。至于实际运行快多少，还要看消息大小和硬件连接。"},{"id":"refs","narration":"原理参考集体通信的期刊论文，连法和归约步骤对照这里的固定代码。画的是逻辑算法，不是机器里的物理接线。"}];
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
const parents=[[-1,2,4,2,0,6,4,6]];const events=[];
const add=(id,sources,to,base,values,result,phrase)=>{const s=scenes.find(s=>s.id===id),end=s.from+Math.round((s.captions.find(c=>c.text.includes(phrase)).startMs/1000+.55)*30);events.push({phase:'reduce',col:0,sources,to,base,values,result,start:s.from+15,arrive:Math.min(s.from+85,end-24),end});};
add('leaf',[1,3],2,3,[2,4],9,'得到九');add('leaf',[5,7],6,7,[6,8],21,'得到二十一');add('middle',[2,6],4,5,[9,21],35,'得到三十五');add('root',[4],0,1,[35],36,'得到三十六');
const d=scenes.find(s=>s.id==='down');[[[0,4]],[[4,2],[4,6]],[[2,1],[2,3],[6,5],[6,7]]].forEach((edges,l)=>edges.forEach(([u,v])=>{const start=d.from+Math.floor(d.frames*(.04+l*.27)),end=d.from+Math.floor(d.frames*(.25+l*.27));events.push({phase:'copy',col:0,sources:[u],to:v,base:0,values:[36],result:36,start,arrive:end,end});}));
fs.writeFileSync(path.join(root,'content/E02/'+version+'-timeline.json'),JSON.stringify({fps:30,frames:from,scenes,events,parents},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};
const srt=[];for(const s of scenes)for(const c of s.captions)srt.push((srt.length+1)+'\n'+stamp(s.from/30*1000+c.startMs)+' --> '+stamp(s.from/30*1000+c.endMs)+'\n'+c.text+'\n');
fs.writeFileSync(path.join(delivery,name+'.srt'),srt.join('\n'));
fs.writeFileSync(path.join(root,'content/E02/'+version+'-narration.md'),'# '+name+'\n\n'+scenes.map(s=>s.narration).join('\n\n'));
console.log(version+' '+from/30+'s');