import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from './lib.mjs';
const id='E02-DoubleTree-v2',out=path.join(root,'public/generated',id),delivery=path.join(root,'out/E02/double-tree-v2');
fs.mkdirSync(out,{recursive:true});fs.mkdirSync(delivery,{recursive:true});
const scenes=[
  {
    "id": "intro",
    "narration": "这段视频讲双二叉树全归约。还是八张卡，这次每张卡有两个数。第一列从一到八，第二列从十到八十。"
  },
  {
    "id": "split",
    "narration": "把第一列交给青色的树，第二列交给橙色的树。两棵都是逻辑树，都包含这八张卡。左右只是同一组显卡的两种通信视图。"
  },
  {
    "id": "roles",
    "narration": "为什么要两棵树？一棵树里，中间节点要接收和转发，叶子承担的工作较少。第二棵树把角色换过来，两棵树各处理一半数据。比如二号卡，在左边负责转发，在右边就是叶子。"
  },
  {
    "id": "leaf",
    "narration": "先看左边。一号和三号卡，把二和四发给二号卡，加上本地的三，得到九。右边同时处理第二列，六十加七十加五十，得到一百八十。"
  },
  {
    "id": "middle",
    "narration": "其他分支也这样算。部分和继续向上，在接收卡里加上本地数。左边汇成三十五，右边汇成二百八十。"
  },
  {
    "id": "root",
    "narration": "最后，零号卡算一加三十五，得到三十六。七号卡算八十加二百八十，得到三百六十。两个位置的总和，都算出来了。"
  },
  {
    "id": "down",
    "narration": "再沿各自的树向下分发。青色的三十六，写回每张卡的第一个位置。橙色的三百六十，写回第二个位置。收到结果的卡继续转发，直到两棵树都传完。"
  },
  {
    "id": "end",
    "narration": "回到这八张卡。现在，每张卡都拿到了完整数组，三十六、三百六十。两棵树各负责一部分数据，一起完成全归约。"
  },
{"id":"refs","narration":"双树分工参考桑德斯等人的期刊论文。这组八卡连法按固定代码生成，第二棵树把编号镜像映射。这里展示逻辑关系，实际运行还会考虑硬件拓扑和通信通道。"}
];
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
const scene=id=>scenes.find(s=>s.id===id);
const parents=[[-1,2,4,2,0,6,4,6],[1,3,1,7,5,3,5,-1]];
const events=[];
const add=(id,col,sources,to,base,values,result,lo=.05,hi=.88)=>{const s=scene(id);events.push({phase:'reduce',col,sources,to,base,values,result,start:s.from+Math.floor(s.frames*lo),arrive:s.from+Math.floor(s.frames*(lo+(hi-lo)*.48)),end:s.from+Math.floor(s.frames*hi)});};
add('leaf',0,[1,3],2,3,[2,4],9,.03,.43);
add('leaf',0,[5,7],6,7,[6,8],21,.03,.43);
add('leaf',1,[6,4],5,60,[70,50],180,.03,.88);
add('leaf',1,[2,0],1,20,[30,10],60,.03,.88);
add('middle',0,[2,6],4,5,[9,21],35);
add('middle',1,[5,1],3,40,[180,60],280);
add('root',0,[4],0,1,[35],36,.03,.43);
add('root',1,[3],7,80,[280],360,.03,.82);
const levels=[[[0,4]],[[4,2],[4,6]],[[2,1],[2,3],[6,5],[6,7]]];
const d=scene('down');
// Land each narrated sum at its spoken result; the other branch can finish alongside it.
for(const e of events){const s=scenes.find(s=>e.start>=s.from&&e.start<s.from+s.frames);const phrase=s.id==='leaf'?(e.col?'得到一百八十':'得到九'):s.id==='middle'?(e.col?'右边汇成':'左边汇成'):(e.col?'得到三百六十':'得到三十六');const cue=s.captions.find(c=>c.text.includes(phrase));e.end=s.from+Math.round((cue.startMs/1000+.55)*30);e.arrive=Math.min(e.arrive,e.end-30);}
levels.forEach((edges,level)=>edges.forEach(([source,to])=>[0,1].forEach(col=>{const u=col?7-source:source,v=col?7-to:to,start=d.from+Math.floor(d.frames*(.05+level*.28)),end=d.from+Math.floor(d.frames*(.27+level*.28));events.push({phase:'copy',col,sources:[u],to:v,base:0,values:[col?360:36],result:col?360:36,start,arrive:end,end});})));
fs.writeFileSync(path.join(root,'content/E02/double-tree-v2-timeline.json'),JSON.stringify({fps:30,frames:from,scenes,events,parents},null,2));
const stamp=ms=>{const n=Math.round(ms);return `${String(Math.floor(n/3600000)).padStart(2,'0')}:${String(Math.floor(n/60000)%60).padStart(2,'0')}:${String(Math.floor(n/1000)%60).padStart(2,'0')},${String(n%1000).padStart(3,'0')}`;};
const srt=[];for(const s of scenes)for(const c of s.captions)srt.push(`${srt.length+1}\n${stamp(s.from/30*1000+c.startMs)} --> ${stamp(s.from/30*1000+c.endMs)}\n${c.text}\n`);
fs.writeFileSync(path.join(delivery,'DoubleTree.srt'),srt.join('\n'));
fs.writeFileSync(path.join(root,'content/E02/double-tree-v2-narration.md'),'# Double Binary Tree 八卡双元素示例\n\n'+scenes.map(s=>s.narration).join('\n\n'));
console.log('Ready '+from/30+'s');
