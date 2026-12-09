import {AbsoluteFill,Sequence,useCurrentFrame} from 'remotion';
import {OptionalAudio} from '../../components/OptionalAudio';
import {GpuCard} from '../../components/GpuCard';
import {ReferenceScreen,SourceRibbon} from '../../components/CollectiveReferences';
import tree from '../../../content/E02/communication/tree-v5-timeline.json';
import ring from '../../../content/E02/communication/ring-v6-timeline.json';
const ink='#203347',teal='#009c9b',orange='#e88936',muted='#78889a';
const clamp=(x:number)=>Math.max(0,Math.min(1,x)),ease=(x:number)=>x*x*(3-2*x);
const trees=[{x:750,y:245},{x:210,y:760},{x:385,y:580},{x:560,y:760},{x:750,y:410},{x:940,y:760},{x:1115,y:580},{x:1290,y:760}];
const rp=(i:number)=>({x:960+670*Math.cos(-Math.PI/2+i*Math.PI/4),y:510+260*Math.sin(-Math.PI/2+i*Math.PI/4)});
const pair=(v:number)=>`[${v}, ${v*10}]`;
function Flow({kind}:{kind:'tree'|'ring'}){
 const f=useCurrentFrame(),t=kind==='tree'?tree:ring,s=t.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??t.scenes[t.scenes.length-1],sec=(f-s.from)/30;
 const cap=s.captions.find(c=>sec*1000>=c.startMs&&sec*1000<c.endMs)?.text;
 if(s.id==='refs')return <ReferenceScreen kind={kind} caption={cap}/>;
 const values=Array.from({length:8},(_,i)=>i+1),ready=new Set<number>();
 for(const e of t.events)if(f>=e.end){values[e.to]=e.result;if(e.phase==='copy'||e.to===0&&e.result===36)ready.add(e.to);}
 const layoutCue=s.captions.find(c=>c.text.includes(kind==='tree'?'把显卡':'再按通信顺序'))?.startMs??3000;
 const active=t.events.filter(e=>f>=e.start&&f<e.end),down=['down','collect','end'].includes(s.id),morph=s.id==='intro'?ease(clamp((sec-layoutCue/1000)/2)):1;
 const point=(i:number)=>kind==='tree'?trees[i]:rp(i);
 const geom=(i:number)=>{const p=point(i),x=275+(i%4)*450,y=i<4?285:730;return {x:x+(p.x-x)*morph,y:y+(p.y-y)*morph,w:330+((kind==='tree'?215:252)-330)*morph,h:150-16*morph};};
 const sends=t.events.filter(e=>f>=e.arrive).reduce((n,e)=>n+e.sources.length,0),adds=t.events.filter(e=>e.phase==='reduce'&&f>=e.end).reduce((n,e)=>n+2*e.sources.length,0);
 const titles:Record<string,string>=kind==='tree'?{intro:'单树 All-Reduce：八卡，每卡两个数',why:'不同分支同时汇总，两个位置分别相加',layout:'按固定代码建立逻辑树',leaf:'传整个数组，在接收卡内按位置相加',middle:'四号卡合并两侧的部分和',root:'零号卡得到完整结果 [36, 360]',down:'沿树分发完整数组，不再相加',end:'八张卡都得到 [36, 360]'}:{intro:'Ring All-Reduce：八卡，每卡两个数',why:'两个数放在同一个有效块里，整组传递',first:'第一次传递：GPU 1 → GPU 2',middle:'部分和沿环推进，中间几次加快看',last:'第七次传递：GPU 7 → GPU 0',collect:'再沿环传七次，每卡写回完整数组',end:'八张卡都得到 [36, 360]'};
 const leafSwitch=s.captions.find(c=>c.text.includes('另一条分支'))?.startMs??Infinity;
 const focus=kind==='tree'&&s.id==='leaf'?t.events.find(e=>e.phase==='reduce'&&e.to===(sec*1000<leafSwitch?2:6)):(active[0]??t.events.filter(e=>f>=e.end).slice(-1)[0]);
 const line=focus?focus.phase==='copy'?`${pair(focus.result)} → GPU ${focus.to}`:`GPU ${focus.to}：${pair(focus.base)} + ${focus.values.map(pair).join(' + ')}`:'';
 const result=focus&&f>=focus.end?pair(focus.result):'按对应位置相加';
 return <AbsoluteFill style={{background:'#f5f7fb',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}>
 <div style={{position:'absolute',left:65,top:25,fontSize:20,color:muted}}>大模型训练 · {kind==='tree'?'Tree':'Ring'} All-Reduce</div>
 <div style={{position:'absolute',right:65,top:25,fontSize:18,color:muted}}>4 台 × 8 卡 / 放大 8 个逻辑参与者 · 每卡 2 个数</div>
 <div style={{position:'absolute',left:65,top:78,fontSize:37,fontWeight:800}}>{titles[s.id]}</div>
 <svg width="1920" height="1080">
 <defs><marker id="two-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={down?orange:teal}/></marker></defs>
 <g opacity={morph}>{kind==='tree'?tree.parents[0].map((p,i)=>{if(p<0)return null;const u=down?p:i,v=down?i:p,a=point(u),b=point(v),dx=b.x-a.x,dy=b.y-a.y,k=Math.min(110/Math.abs(dx),67/Math.abs(dy)),on=active.some(e=>e.to===v&&e.sources.includes(u));return <path key={i} d={`M${a.x+dx*k},${a.y+dy*k} L${b.x-dx*k},${b.y-dy*k}`} stroke={on?(down?orange:teal):'#c3d1df'} strokeWidth={on?5:3} fill="none" markerEnd="url(#two-arrow)"/>;}):Array.from({length:8},(_,i)=>{const a=rp(i),b=rp((i+1)%8);return <path key={i} d={`M${a.x},${a.y} A670,260 0 0 1 ${b.x},${b.y}`} stroke="#c3d1df" strokeWidth="3" fill="none" markerEnd="url(#two-arrow)"/>;})}</g>
 {values.map((v,i)=>{const q=geom(i),on=active.some(e=>e.to===i);return <g key={i}><GpuCard x={q.x-q.w/2} y={q.y-q.h/2} width={q.w} height={q.h} id={i} status={ready.has(i)?'完整结果':kind==='tree'&&i===0?'根节点':'本地数组'} accent={on?teal:'#d8e1eb'}/>{[v,v*10].map((n,k)=><g key={k}><rect x={q.x-83+k*88} y={q.y-10} width="78" height="55" rx="9" fill={ready.has(i)?[teal,orange][k]+'18':'#f5f7fb'} stroke={[teal,orange][k]} strokeWidth={on?3:1}/><text x={q.x-44+k*88} y={q.y+27} textAnchor="middle" fontSize="31" fontWeight="800" fill={[teal,orange][k]}>{n}</text></g>)}</g>;})}
 {active.flatMap((e,j)=>e.sources.map((u,k)=>{const p=clamp((f-e.start)/(e.arrive-e.start));if(p>=1)return null;const a=point(u),b=point(e.to),z=ease(p),q=kind==='ring'?rp(u+z):{x:a.x+(b.x-a.x)*z,y:a.y+(b.y-a.y)*z};return <g key={`${j}-${k}`} transform={`translate(${q.x},${q.y+10})`}><rect x="-65" y="-30" width="130" height="60" rx="12" fill="white" stroke={down?orange:teal} strokeWidth="4"/>{[e.values[k],e.values[k]*10].map((v,c)=><text key={c} x={c?31:-31} y="10" textAnchor="middle" fontSize="27" fontWeight="800" fill={[teal,orange][c]}>{v}</text>)}</g>;}))}
 {kind==='ring'?<g><rect x="530" y="395" width="860" height="220" rx="24" fill="white" stroke="#d8e1eb"/><text x="960" y="445" textAnchor="middle" fontSize="28" fill={teal} fontWeight="800">{s.id==='intro'?'第一格 1～8；第二格 10～80':s.id==='why'?'本例只有一个有效块，块内包含两个数':s.id==='end'?'[36, 360] × 8 张卡':down?`结果分发 · ${ready.size} / 8 卡完成`:'整个数组一起传；接收卡按位置相加'}</text><text x="960" y="505" textAnchor="middle" fontSize="27" fill={ink}>{['intro','why'].includes(s.id)?'按逻辑顺序 0 → 1 → … → 7 → 0':s.id==='end'?'14 次有效发送 × 2 个数 = 28 个数':line}</text><text x="960" y="565" textAnchor="middle" fontSize="27" fill={ink}>{s.id==='why'?'大数组可拆成多块并行；此例只解释单块路径':s.id==='intro'?'同一格参与求和，两个位置不会混在一起':s.id==='end'?'归约 7 次传递 + 分发 7 次传递':down?'只保存和转发，不再相加':result}</text></g>:<g><rect x="1450" y="230" width="410" height="590" rx="24" fill="white" stroke="#d8e1eb"/>{(s.id==='why'?['分支同时推进','本例最深 3 条边','每次传两个数','两个位置分别求和']:s.id==='layout'?['1、3 → 2','5、7 → 6','2、6 → 4','4 → 0']:down?['[36, 360]','只复制，不累加',`${ready.size} / 8 卡完成`]:focus?[`GPU ${focus.to} 内`,`${focus.base} + ${focus.values.join(' + ')}`,`= ${f>=focus.end?focus.result:'?'}`,`${focus.base*10} + ${focus.values.map(v=>v*10).join(' + ')}`,`= ${f>=focus.end?focus.result*10:'?'}`]:['每卡两个数','先沿树汇总','再沿树分发']).map((x,i)=><text key={i} x="1655" y={320+i*87} textAnchor="middle" fontSize="27" fill={i===0?teal:ink} fontWeight={i===0?800:500}>{x}</text>)}</g>}
 </svg>
 <div style={{position:'absolute',top:868,width:'100%',textAlign:'center',fontSize:17,color:muted}}>{kind==='ring'?'单通道 FP32 两元素 → 一个非空块；省略空块 / 协议动作，不代表大数组的负载分配':'ncclGetBtree(8, rank) 的逻辑关系；不等同于物理接线或实际单机通道'}</div>
 <div style={{position:'absolute',top:911,width:'100%',textAlign:'center',fontSize:29,fontWeight:600}}>{cap}</div>
 <div style={{position:'absolute',left:65,right:65,top:970,height:67,borderRadius:15,background:ink,color:'white',display:'flex',alignItems:'center',justifyContent:'space-around',fontSize:22}}><span>全体 8 卡 · 每卡 2 个数</span><span>加法 <b style={{fontSize:31}}>{adds}</b> / 14</span><span>有效发送 <b style={{fontSize:31}}>{sends}</b> / 14</span><span>传输元素 <b style={{fontSize:31}}>{sends*2}</b> / 28</span></div>
 <SourceRibbon kind={kind}/>
 </AbsoluteFill>;
}
export const TreeTwoValueBase=()=> <AbsoluteFill><Flow kind="tree"/>{tree.scenes.map(s=><Sequence key={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-Tree-v5/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
export const RingTwoValueBase=()=> <AbsoluteFill><Flow kind="ring"/>{ring.scenes.map(s=><Sequence key={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-Ring-v6/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
