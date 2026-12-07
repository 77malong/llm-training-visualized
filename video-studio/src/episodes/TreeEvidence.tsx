import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import {ScalarGpuCard} from '../components/GpuCard';
import {ReferenceScreen,SourceRibbon} from '../components/CollectiveReferences';
import tl from '../../content/E02/tree-v3-timeline.json';
const ink='#203347',teal='#009c9b',orange='#e88936';
const points=[{x:750,y:230},{x:210,y:830},{x:385,y:630},{x:560,y:830},{x:750,y:430},{x:940,y:830},{x:1115,y:630},{x:1290,y:830}];
const clamp=(v:number)=>Math.max(0,Math.min(1,v)),ease=(v:number)=>v*v*(3-2*v);
function View(){const f=useCurrentFrame(),{fps}=useVideoConfig(),s=tl.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??tl.scenes.slice(-1)[0]!,sec=(f-s.from)/fps;
 const cap=s.captions.find(c=>sec*1000>=c.startMs&&sec*1000<c.endMs)?.text;
 if(s.id==='refs')return <ReferenceScreen kind="tree" caption={cap}/>;
 const morph=s.id==='intro'?ease(clamp((sec-3)/2)):1,down=['down','end'].includes(s.id),color=down?orange:teal;
 const active=tl.events.filter(e=>f>=e.start&&f<e.end),completed=tl.events.filter(e=>f>=e.end),values=Array.from({length:8},(_,i)=>i+1),ready=new Set<number>();
 for(const e of completed){values[e.to]=e.result;if(e.phase==='copy'||e.to===0)ready.add(e.to);}
 const coord=(i:number)=>{const q=points[i],x=267.5+(i%4)*455,y=i<4?267.5:827.5;return {x:x+(q.x-x)*morph,y:y+(q.y-y)*morph};};
 const title:Record<string,string>={intro:'树形全归约：按固定代码建立逻辑树',why:'为什么用树：不同分支同时汇总',layout:'这棵树如何连接：按编号规则逐层组织',leaf:'两条分支同时计算：9 和 21',middle:'四号卡合并两边：5 + 9 + 21',root:'根节点加入自己的数：1 + 35 = 36',down:'沿树向下分发，收到后继续转发',end:'每张卡都得到 36；树的优势来自分支并行'};
 return <AbsoluteFill style={{background:'#f5f7fb',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}>
 <div style={{position:'absolute',left:65,top:25,fontSize:20,color:'#78889a'}}>大模型训练 · Tree All-Reduce</div><div style={{position:'absolute',right:65,top:25,fontSize:17,color:'#78889a'}}>4 台 × 8 卡 / 放大 S0 的 8 卡</div>
 <div style={{position:'absolute',left:65,top:75,fontSize:36,fontWeight:800}}>{title[s.id]}</div>
 <svg width="1920" height="1080"><defs><marker id="te-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={color}/></marker></defs>
 <g opacity={morph}>{tl.parents[0].map((p,i)=>{if(p<0)return null;const u=down?p:i,v=down?i:p,a=points[u],b=points[v],dx=b.x-a.x,dy=b.y-a.y,k=Math.min(102/Math.abs(dx),64/Math.abs(dy));const e=active.find(e=>e.to===v&&e.sources.includes(u)),level=[1,3,5,7].includes(i)?0:[2,6].includes(i)?1:2,glow=['why','layout'].includes(s.id)&&Math.floor(sec/1.8)%3===level;return <path key={i} d={`M${a.x+dx*k},${a.y+dy*k} L${b.x-dx*k},${b.y-dy*k}`} fill="none" stroke={e||glow?color:'#c3d1df'} strokeWidth={e||glow?5:3} markerEnd="url(#te-arr)"/>;})}</g>
 {values.map((v,i)=>{const q=coord(i),w=365+(204-365)*morph,h=165+(128-165)*morph,e=active.find(e=>e.to===i),note=e&&e.phase==='reduce'&&f>=e.arrive?`${e.base} + ${e.values.join(' + ')} = ?`:ready.has(i)?'✓ 完整结果':`本地初值 ${i+1}`;return <ScalarGpuCard key={i} x={q.x-w/2} y={q.y-h/2} width={w} height={h} id={i} status={i===0?'根节点':ready.has(i)?'已完成':'本地数据'} value={v} note={note} accent={e||ready.has(i)?color:'#d8e1eb'} valueColor={ready.has(i)?orange:ink}/>;})}
 {active.flatMap((e,j)=>e.sources.map((u,n)=>{const p=clamp((f-e.start)/(e.arrive-e.start)),t=ease(p),a=points[u],b=points[e.to];return p<1?<g key={`${j}-${n}`} transform={`translate(${a.x+(b.x-a.x)*t},${a.y+(b.y-a.y)*t})`}><rect x="-31" y="-27" width="62" height="54" rx="10" fill={color} stroke="white" strokeWidth="3"/><text y="11" fontSize="30" fontWeight="800" fill="white" textAnchor="middle">{e.values[n]}</text></g>:null;}))}
 <g opacity={morph}><rect x="1450" y="250" width="410" height="580" rx="24" fill="white" stroke="#d8e1eb"/>
 <text x="1655" y="315" textAnchor="middle" fontSize="28" fill={color} fontWeight="800">{s.id==='why'?'树为什么有效':s.id==='layout'?'代码生成的关系':down?'结果沿树返回':'在接收卡内相加'}</text>
 {(s.id==='why'?['不同分支并行','逐层汇总部分和','本例最深 3 条边','高度随规模按对数增长']:s.id==='layout'?['1、3 → 2','5、7 → 6','2、6 → 4','4 → 0']:down?['36','只复制，不再累加',`${ready.size} / 8 卡完成`]:s.id==='leaf'?['GPU 2：3 + 2 + 4',`= ${values[2]===9?9:'?'}`,'GPU 6：7 + 6 + 8',`= ${values[6]===21?21:'?'}`]:s.id==='middle'?['GPU 4','5 + 9 + 21',`= ${values[4]===35?35:'?'}`]:s.id==='root'?['GPU 0','1 + 35',`= ${values[0]===36?36:'?'}`]:['先向上汇总','再向下分发']).map((x,i)=><text key={i} x="1655" y={420+i*85} textAnchor="middle" fontSize="26" fill={ink}>{x}</text>)}
 </g></svg>
 <div style={{position:'absolute',bottom:86,width:'100%',textAlign:'center',fontSize:17,color:'#78889a'}}>ncclGetBtree(8, rank) 的逻辑关系；不等同于实际单机通道或物理接线</div>
 <div style={{position:'absolute',bottom:43,width:'100%',textAlign:'center',fontSize:29,fontWeight:600}}>{cap}</div><SourceRibbon kind="tree"/>
 </AbsoluteFill>;
}
export const TreeEvidence=()=> <AbsoluteFill><View/>{tl.scenes.map(s=><Sequence key={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-Tree-v3/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
