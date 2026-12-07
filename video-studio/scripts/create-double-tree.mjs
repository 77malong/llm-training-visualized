import fs from 'node:fs';
const scenes=[
{id:'intro',narration:'这段视频讲双二叉树全归约。还是八张卡，这次每张卡有两个数。第一列从一到八，第二列从十到八十。'},
{id:'split',narration:'把第一列交给青色的树，第二列交给橙色的树。两棵都是逻辑树，都包含这八张卡。左右只是同一组显卡的两种通信视图。'},
{id:'roles',narration:'两棵树还会交换分工。比如二号卡，在左边负责接收和转发，在右边就是叶子。这样，转发工作就分给了不同的卡。'},
{id:'leaf',narration:'先看左边。一号和三号卡，把二和四发给二号卡，加上本地的三，得到九。右边同时处理第二列，六十加七十加五十，得到一百八十。'},
{id:'middle',narration:'其他分支也这样算。部分和继续向上，在接收卡里加上本地数。左边汇成三十五，右边汇成二百八十。'},
{id:'root',narration:'最后，零号卡算一加三十五，得到三十六。七号卡算八十加二百八十，得到三百六十。两个位置的总和，都算出来了。'},
{id:'down',narration:'再沿各自的树向下分发。青色的三十六，写回每张卡的第一个位置。橙色的三百六十，写回第二个位置。收到结果的卡继续转发，直到两棵树都传完。'},
{id:'end',narration:'回到这八张卡。现在，每张卡都拿到了完整数组，三十六、三百六十。两棵树各负责一部分数据，一起完成全归约。'}
];
let prep=fs.readFileSync('scripts/prepare-tree-v2.mjs','utf8').replaceAll('E02-Tree-v2','E02-DoubleTree-v1').replaceAll('tree-v2','double-tree-v1');
prep=prep.replace(/const scenes=\[[\s\S]*?\];/,`const scenes=${JSON.stringify(scenes,null,2)};`);
const a=prep.indexOf('const scene=id=>'),b=prep.indexOf('fs.writeFileSync(path.join(root,\'content/E02/',a);
prep=prep.slice(0,a)+`const scene=id=>scenes.find(s=>s.id===id);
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
for(const e of events){const s=scenes.find(s=>e.start>=s.from&&e.start<s.from+s.frames);const phrase=s.id==='leaf'?(e.col?'得到一百八十':'得到九'):s.id==='middle'?(e.col?'右边汇成':'左边汇成'):(e.col?'得到三百六十':'得到三十六');const cue=s.captions.find(c=>c.text.includes(phrase));e.end=s.from+Math.round((cue.startMs/1000+.55)*30);e.arrive=Math.min(e.arrive,e.end-30);}
levels.forEach((edges,level)=>edges.forEach(([source,to])=>[0,1].forEach(col=>{const u=col?7-source:source,v=col?7-to:to,start=d.from+Math.floor(d.frames*(.05+level*.28)),end=d.from+Math.floor(d.frames*(.27+level*.28));events.push({phase:'copy',col,sources:[u],to:v,base:0,values:[col?360:36],result:col?360:36,start,arrive:end,end});})));
`+prep.slice(b);
prep=prep.replace('{fps:30,frames:from,scenes,events}','{fps:30,frames:from,scenes,events,parents}').replace("'Tree.srt'","'DoubleTree.srt'").replace('Tree All-Reduce 八卡示例','Double Binary Tree 八卡双元素示例');
fs.writeFileSync('scripts/prepare-double-tree-v1.mjs',prep);
let render=fs.readFileSync('scripts/render-tree-v2.mjs','utf8').replaceAll('tree-v2','double-tree-v1').replaceAll('E02-Tree-v2','E02-DoubleTree-v1').replace("'Tree.mp4'","'DoubleTree.mp4'");
fs.writeFileSync('scripts/render-double-tree-v1.mjs',render);
