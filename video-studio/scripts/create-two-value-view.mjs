import fs from 'node:fs';
let s=fs.readFileSync('src/episodes/CollectiveCostUpgrade.tsx','utf8');
s=s.replace("import {TreeEvidence} from './TreeEvidence';","import {TreeTwoValueBase as TreeEvidence} from './TwoValueFlow';").replace("import {RingEvidence} from './RingEvidence';","import {RingTwoValueBase as RingEvidence} from './TwoValueFlow';");
s=s.replace('tree-v3-timeline','tree-v5-timeline').replace('ring-v4-timeline','ring-v6-timeline').replace('cost-upgrade-timeline','two-value-cost-timeline');
s=s.replace("import counts from '../../content/E02/algorithm-cost-counts.json';\n",'');
s=s.replace(/const rows=\[[\s\S]*?;\ntype Kind/,`const rows=[{name:'单树',n:14,size:2,stages:'3 层归约 + 3 层分发',sent:[2,2,6,2,6,2,6,2]},
 {name:'单块 Ring',n:14,size:2,stages:'7 次归约传递 + 7 次分发',sent:[2,4,4,4,4,4,4,2]},
 {name:'双二叉树',n:28,size:1,stages:'两树并行：各 3 层 + 3 层',sent:[2,4,4,4,4,4,4,2]}];
type Kind`);
s=s.replace(/\{s.id==='units'\?<\>[\s\S]*?<\/>:s.id==='packets'\?/,"{s.id==='packets'?");
s=s.replace("['单树沿','环里八','双树共']","['单树和','单树和','双树把']");
s=s.replaceAll('112','28').replace('8 张卡 × 每卡 8 个数','8 张卡 × 每卡 2 个数').replace('8 个位置 × 7 次 = 56 次加法','2 个位置 × 7 次 = 14 次加法').replace('n*4.1','n*16.4');
s=s.replace('generated/E02-Costs/','generated/E02-TwoValueCosts/');
s=s.replace('最忙卡发送','最多发送').replace('柱高：各卡总发送元素；阶段数假设分支 / 双树并行，不表示实测速度','同为每卡两个数；只统计有效载荷。单块环不代表大数组；阶段数不表示实测速度');
s=s.replace(`<div style={{position:'absolute',width:1920,height:1080,transform:'translateX(96px) scale(0.9)',transformOrigin:'top left'}}><Base/></div>
   <LiveCounters kind={kind}/>`,`{kind==='double'?<><div style={{position:'absolute',width:1920,height:1080,transform:'translateX(96px) scale(0.9)',transformOrigin:'top left'}}><Base/></div><LiveCounters kind={kind}/></>:<Base/>}`);
s=s.replaceAll('TreeCostUpgrade','TreeTwoValues').replaceAll('RingCostUpgrade','RingTwoValues').replaceAll('DoubleTreeCostUpgrade','DoubleTreeTwoValues').replace('costExtraFrames','twoValueExtraFrames');
fs.writeFileSync('src/episodes/TwoValueCollectives.tsx',s);
