import fs from 'node:fs';
const base=fs.readFileSync('scripts/prepare-double-tree-v1.mjs','utf8');
const shared=base.slice(base.indexOf("fs.writeFileSync(path.join(out,'lesson.json')"),base.indexOf('const scene=id=>'));
const save=`
fs.writeFileSync(path.join(root,'content/E02/'+version+'-timeline.json'),JSON.stringify({fps:30,frames:from,scenes,events,parents},null,2));
const stamp=ms=>{const n=Math.round(ms);return [Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0');};
const srt=[];for(const s of scenes)for(const c of s.captions)srt.push((srt.length+1)+'\\n'+stamp(s.from/30*1000+c.startMs)+' --> '+stamp(s.from/30*1000+c.endMs)+'\\n'+c.text+'\\n');
fs.writeFileSync(path.join(delivery,name+'.srt'),srt.join('\\n'));
fs.writeFileSync(path.join(root,'content/E02/'+version+'-narration.md'),'# '+name+'\\n\\n'+scenes.map(s=>s.narration).join('\\n\\n'));
console.log(version+' '+from/30+'s');`;
const configs=[
{version:'tree-v3',id:'E02-Tree-v3',name:'Tree',scenes:[
['intro','这段视频讲树形全归约。八张卡，每张卡一个数。我们按固定版本的代码，把它们组织成一棵逻辑树。'],
['why','为什么组织成树？不同分支可以同时汇总，每一层只把部分和交给上层。这棵八卡树，最远经过三条边就到根节点；规模增大时，树的高度按对数增长。'],
['layout','这里的连法来自英伟达通信库的树生成函数。一号和三号接到二号，五号和七号接到六号；二号和六号接到四号，四号再接到零号。这是按编号生成的逻辑关系。'],
['leaf','先从叶子开始。二号卡收到二和四，加上自己的三，得到九。另一边同时计算，七加六加八，得到二十一。'],
['middle','四号卡接到九和二十一，加上自己的五，得到三十五。'],
['root','再把三十五交给零号卡，加上本地的一，得到三十六。'],
['down','总和再沿树向下分发，先到四号，再到二号和六号，最后到叶子。收到以后只保存和转发，八张卡都拿到三十六。'],
['end','树形组织让分支同时推进，缩短逐层等待的链条。至于实际运行快多少，还要看消息大小和硬件连接。'],
['refs','原理参考集体通信的期刊论文，连法和归约步骤对照这里的固定代码。画的是逻辑算法，不是机器里的物理接线。']
]},
{version:'ring-v4',id:'E02-Ring-v4',name:'Ring',scenes:[
['intro','这段视频讲环形全归约。八张卡按通信顺序组成逻辑环，每张卡从前一张接收，向后一张发送。'],
['why','为什么用环？把数组分成八块，让不同块同时沿环推进，各张卡就能分担发送、接收和累加。数据量大时，这有利于利用带宽；它不保证通信轮次最少。'],
['first','每个格子代表一个数据块，这里只放一个数。先看青色的第一块：一号卡把二交给二号卡，二号卡加上自己的三，得到五。其他卡也同时传递不同的块。'],
['middle','接着，每张卡把刚收到的部分和继续往前送，下一张卡再加上自己对应位置的数。不同块在环上同时推进，中间几轮加速看。'],
['last','第七轮，第一块传回零号卡。三十五加一，得到三十六。此时每张卡各持有一块完整结果，其余位置还没补齐。'],
['collect','再传七轮，这次只复制完整结果，不再相加。每收到一块，就放回对应位置并继续转发。最后，每张卡都有八块完整结果。'],
['end','先分块归约，再把结果补齐，就是这里的环形全归约。分担数据传输，是这种组织方式的主要考虑。'],
['refs','原理参考这里列出的期刊论文，传递次序对照这里的固定代码。环表示逻辑顺序，实际连接还要根据硬件拓扑安排。']
]}
];
const treeEvents=`const parents=[[-1,2,4,2,0,6,4,6]];const events=[];
const add=(id,sources,to,base,values,result,phrase)=>{const s=scenes.find(s=>s.id===id),end=s.from+Math.round((s.captions.find(c=>c.text.includes(phrase)).startMs/1000+.55)*30);events.push({phase:'reduce',col:0,sources,to,base,values,result,start:s.from+15,arrive:Math.min(s.from+85,end-24),end});};
add('leaf',[1,3],2,3,[2,4],9,'得到九');add('leaf',[5,7],6,7,[6,8],21,'得到二十一');add('middle',[2,6],4,5,[9,21],35,'得到三十五');add('root',[4],0,1,[35],36,'得到三十六');
const d=scenes.find(s=>s.id==='down');[[[0,4]],[[4,2],[4,6]],[[2,1],[2,3],[6,5],[6,7]]].forEach((edges,l)=>edges.forEach(([u,v])=>{const start=d.from+Math.floor(d.frames*(.04+l*.27)),end=d.from+Math.floor(d.frames*(.25+l*.27));events.push({phase:'copy',col:0,sources:[u],to:v,base:0,values:[36],result:36,start,arrive:end,end});}));`;
const ringEvents=`const parents=[];const events=[];const values=Array.from({length:8},(_,i)=>Array.from({length:8},(_,k)=>(i+1)*(k+1)));
for(let round=0;round<14;round++){const reducing=round<7,j=round%7,id=round===0?'first':round<6?'middle':round===6?'last':'collect',s=scenes.find(s=>s.id===id),n=id==='middle'?5:id==='collect'?7:1,step=id==='middle'?round-1:id==='collect'?j:0;
let start=s.from+Math.floor(s.frames*(.08+.82*step/n)),end=s.from+Math.floor(s.frames*(.08+.82*(step+.85)/n));
if(id==='first'){start=s.from+Math.round(s.captions.find(c=>c.text.includes('一号卡')).startMs/1000*30);end=s.from+Math.round((s.captions.find(c=>c.text.includes('得到五')).startMs/1000+.5)*30);}
if(id==='last'){start=s.from+10;end=s.from+Math.round((s.captions.find(c=>c.text.includes('得到三十六')).startMs/1000+.5)*30);}
const pending=[];for(let u=0;u<8;u++){const col=reducing?(u-j-1+16)%8:(u-j+8)%8,v=(u+1)%8,packet=values[u][col],base=values[v][col],result=reducing?packet+base:packet;events.push({phase:reducing?'reduce':'copy',round,col,sources:[u],to:v,base,values:[packet],result,start,arrive:reducing?Math.floor(start+(end-start)*.62):end,end});pending.push([v,col,result]);}for(const [v,k,result]of pending)values[v][k]=result;
}`;
for(const c of configs){const scenes=c.scenes.map(([id,narration])=>({id,narration}));const head=`import fs from 'node:fs';import path from 'node:path';import {root,run,findPython,probe} from './lib.mjs';\nconst version='${c.version}',id='${c.id}',name='${c.name}',out=path.join(root,'public/generated',id),delivery=path.join(root,'out/E02',version);fs.mkdirSync(out,{recursive:true});fs.mkdirSync(delivery,{recursive:true});const scenes=${JSON.stringify(scenes)};\n`;
fs.writeFileSync('scripts/prepare-'+c.version+'.mjs',head+shared+(c.name==='Tree'?treeEvents:ringEvents)+save);
}
// Double tree retains the already checked paths and narration except for the motivation and source scenes.
let double=base.replaceAll('double-tree-v1','double-tree-v2').replaceAll('E02-DoubleTree-v1','E02-DoubleTree-v2');
double=double.replace('两棵树还会交换分工。比如二号卡，在左边负责接收和转发，在右边就是叶子。这样，转发工作就分给了不同的卡。','为什么要两棵树？一棵树里，中间节点要接收和转发，叶子承担的工作较少。第二棵树把角色换过来，两棵树各处理一半数据。比如二号卡，在左边负责转发，在右边就是叶子。');
double=double.replace('\n];',',\n'+JSON.stringify({id:'refs',narration:'双树分工参考桑德斯等人的期刊论文。这组八卡连法按固定代码生成，第二棵树把编号镜像映射。这里展示逻辑关系，实际运行还会考虑硬件拓扑和通信通道。'})+'\n];');
fs.writeFileSync('scripts/prepare-double-tree-v2.mjs',double);
fs.mkdirSync('public/generated/E02-DoubleTree-v2',{recursive:true});for(const f of fs.readdirSync('public/generated/E02-DoubleTree-v1'))if(f!=='lesson.json')fs.copyFileSync('public/generated/E02-DoubleTree-v1/'+f,'public/generated/E02-DoubleTree-v2/'+f);
for(const [version,id,name]of [['tree-v3','E02-Tree-v3','Tree'],['ring-v4','E02-Ring-v4','Ring'],['double-tree-v2','E02-DoubleTree-v2','DoubleTree']]){let s=fs.readFileSync('scripts/render-double-tree-v1.mjs','utf8').replaceAll('double-tree-v1',version).replaceAll('E02-DoubleTree-v1',id).replaceAll('DoubleTree.mp4',name+'.mp4');fs.writeFileSync('scripts/render-'+version+'.mjs',s);}
