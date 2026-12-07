import fs from 'node:fs';
const scenes=[
{id:'intro',narration:'这段视频，我们用八张卡，看看树形全归约怎样汇总数据，再把结果交给每张卡。每张卡还是一个数，从一到八。'},
{id:'leaf',narration:'先看最下面。七号卡把八发给三号卡。三号卡收到以后，加上自己的四，得到十二。'},
{id:'branches',narration:'接下来，两边可以同时汇总。左边，一号卡把自己的二、收到的十二和五相加，得到十九。右边，二号卡把三、六、七相加，得到十六。'},
{id:'root',narration:'两边再把十九和十六发给零号卡。零号卡收到后，再加上本地的一。一加十九加十六，得到三十六。现在，根节点拿到了总和。'},
{id:'down',narration:'接着反过来，沿树往下传。零号卡把三十六发给一号和二号卡，两边继续向下转发，最后传到七号卡。收到结果就保存，这一段不再做加法。'},
{id:'end',narration:'这样，八张卡都得到三十六。树形方法先向上汇总，再向下分发，不同分支可以同时推进。这里演示的是一棵树，双树的分工后面再讲。'}
];
let p=fs.readFileSync('scripts/prepare-ring-v2.mjs','utf8').replaceAll('E02-Ring-v2','E02-Tree-v1').replaceAll('ring-v2','tree-v1').replaceAll('Ring.srt','Tree.srt').replace('Ring All-Reduce 单块演示','Tree All-Reduce 八卡示例');
p=p.replace(/const scenes=\[[\s\S]*?\n\];/,'const scenes='+JSON.stringify(scenes,null,2)+';');
const a=p.indexOf('const scene=id=>'),b=p.indexOf('fs.writeFileSync(path.join(root,',a);
const eventCode=`const scene=id=>scenes.find(s=>s.id===id);
const events=[];
const reduce=(id,sources,to,base,values,result)=>{const s=scene(id),phrase={12:'得到十二',19:'得到十九',16:'得到十六',36:'得到三十六'}[result],cue=s.captions.find(c=>c.text.includes(phrase)).startMs/1000;events.push({phase:'reduce',sources,to,base,values,result,start:s.from+(id==='leaf'?50:12),arrive:s.from+Math.round((id==='leaf'?3.9:id==='branches'?3.2:3.1)*30),end:s.from+Math.round((cue+.65)*30)});};
reduce('leaf',[7],3,4,[8],12);
reduce('branches',[3,4],1,2,[12,5],19);
reduce('branches',[5,6],2,3,[6,7],16);
reduce('root',[1,2],0,1,[19,16],36);
const d=scene('down'),cue=text=>d.from+Math.round(d.captions.find(c=>c.text.includes(text)).startMs/1000*30),bounds=[cue('零号卡把'),cue('两边继续'),cue('最后传到'),cue('收到结果')];
const levels=[[[0,1],[0,2]],[[1,3],[1,4],[2,5],[2,6]],[[3,7]]];
levels.forEach((edges,i)=>edges.forEach(([from,to])=>events.push({phase:'copy',sources:[from],to,base:0,values:[36],result:36,start:bounds[i],arrive:bounds[i+1],end:bounds[i+1]})));
`;
p=p.slice(0,a)+eventCode+p.slice(b);
fs.writeFileSync('scripts/prepare-tree-sample.mjs',p);
fs.writeFileSync('scripts/render-tree-sample.mjs',fs.readFileSync('scripts/render-ring-v2.mjs','utf8').replaceAll('E02-Ring-v2','E02-Tree-v1').replaceAll('ring-v2','tree-v1').replaceAll('Ring.mp4','Tree.mp4'));
