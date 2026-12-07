import {AbsoluteFill,Sequence,useCurrentFrame,interpolate} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import tl from '../../content/E02/tree-v1-timeline.json';
const ink='#203347',teal='#009c9b',orange='#ed8b32',muted='#78889a';
const points=[{x:760,y:225},{x:420,y:425},{x:1100,y:425},{x:230,y:635},{x:610,y:635},{x:910,y:635},{x:1290,y:635},{x:230,y:850}];
const edges=[[7,3],[3,1],[4,1],[5,2],[6,2],[1,0],[2,0]];
const phase=(n:number,a:number,b:number)=>interpolate(n,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const ease=(p:number)=>p*p*(3-2*p);
function View(){
 const f=useCurrentFrame(),s=tl.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??tl.scenes[5],idx=tl.scenes.indexOf(s),sec=(f-s.from)/30,down=idx>=4,color=down?orange:teal;
 const active=tl.events.filter(e=>f>=e.start&&f<e.end),complete=tl.events.filter(e=>f>=e.end);
 const values=Array.from({length:8},(_,i)=>i+1),updated=new Set<number>(),finished=new Set<number>();
 for(const e of complete){values[e.to]=e.result;updated.add(e.to);if(e.phase==='copy'||e.to===0)finished.add(e.to);}
 const cap=s.captions.find(c=>sec*1000>=c.startMs&&sec*1000<c.endMs);
 const titles=['Tree All-Reduce：向上汇总，向下分发','先看一条分支：收到数据，在卡内相加','左右分支可以同时汇总','根节点合并两边结果和自己的输入','沿树向下：只保存、转发完整结果','八张卡都拿到了总和 36'];
 const panelTitle=['八卡输入 1～8','GPU 3 内部','两边同时传递','GPU 0 内部','方向反过来','All-Reduce 完成'][idx];
 return <AbsoluteFill style={{background:'#f5f7fb',color:ink,fontFamily:'Microsoft YaHei, sans-serif'}}>
 <div style={{position:'absolute',inset:0,background:`radial-gradient(ellipse at 40% 50%,${color}0b,transparent 65%)`}}/>
 <div style={{position:'absolute',left:70,top:27,fontSize:21,color:muted}}>大模型训练 · Tree All-Reduce</div>
 <div style={{position:'absolute',left:70,top:78,fontSize:36,fontWeight:800}}>{titles[idx]}</div>
 <div style={{position:'absolute',right:65,top:30,fontSize:17,color:muted}}>4 台 × 8 卡　/　本段放大 S0 的 8 卡</div>
 <svg width="1920" height="1080">
 <defs><marker id="tree-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={color}/></marker></defs>
 {edges.map(([child,parent])=>{
 const from=down?parent:child,to=down?child:parent,a=points[from],b=points[to],dx=b.x-a.x,dy=b.y-a.y,t=Math.min(100/Math.abs(dx),61/Math.abs(dy));
 const isActive=active.some(e=>e.to===to&&e.sources.includes(from)),done=complete.some(e=>e.to===to&&e.sources.includes(from)&&e.phase===(down?'copy':'reduce'));
 return <path key={child} d={`M${a.x+dx*t},${a.y+dy*t} L${b.x-dx*t},${b.y-dy*t}`} stroke={isActive||done?color:'#c3d1df'} strokeWidth={isActive?5:3} markerEnd="url(#tree-arr)" fill="none"/>;
 })}
 {points.map((q,i)=>{
 const e=active.find(e=>e.to===i),calc=e?.phase==='reduce'&&f>=e.arrive,show=calc?`${e.base} + ${e.values.join(' + ')} = ?`:finished.has(i)?'✓ 已保存 36':`原始输入 ${i+1}`;
 return <g key={i}>
 {e?<rect x={q.x-112} y={q.y-74} width="224" height="148" rx="25" stroke={color} fill={color+'10'} strokeWidth="2"/>:null}
 <rect x={q.x-102} y={q.y-64} width="204" height="128" rx="18" fill="white" stroke={finished.has(i)?orange:e?color:'#d6e0eb'} strokeWidth={e?3:2}/>
 <text x={q.x-85} y={q.y-35} fontSize="21" fill={ink} fontWeight="800">GPU {i}</text>
 <text x={q.x+85} y={q.y-35} textAnchor="end" fontSize="15" fill={finished.has(i)?orange:muted}>{finished.has(i)?'完整结果':i===0?'根节点':updated.has(i)?'部分和':'本地输入'}</text>
 <text x={q.x} y={q.y+13} textAnchor="middle" fontSize="40" fontWeight="800" fill={finished.has(i)?orange:updated.has(i)?teal:ink}>{values[i]}</text>
 <text x={q.x} y={q.y+46} textAnchor="middle" fontSize="17" fill={calc?teal:muted}>{show}</text>
 </g>;
 })}
 {active.flatMap((e,j)=>e.sources.map((source,n)=>{
 const p=phase(f,e.start,e.arrive),a=points[source],b=points[e.to],t=ease(p),x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
 return p<1?<g key={`${j}-${n}`} transform={`translate(${x},${y})`}><rect x="-33" y="-30" width="66" height="60" rx="12" fill={color} stroke="white" strokeWidth="3"/><text y="11" textAnchor="middle" fill="white" fontSize="32" fontWeight="800">{e.values[n]}</text></g>:null;
 }))}
 <rect x="1460" y="250" width="390" height="540" rx="26" fill="white" stroke="#dce4ed" strokeWidth="2"/>
 <text x="1655" y="310" textAnchor="middle" fontSize="28" fontWeight="800" fill={color}>{panelTitle}</text>
 {idx===0?<g><text x="1655" y="395" textAnchor="middle" fontSize="25" fill={ink}>每个节点都是一张 GPU</text><text x="1655" y="470" textAnchor="middle" fontSize="25" fill={teal}>先向上：汇总求和</text><text x="1655" y="535" textAnchor="middle" fontSize="25" fill={orange}>再向下：分发结果</text><text x="1655" y="650" textAnchor="middle" fontSize="28" fontWeight="800" fill={ink}>目标：每卡都得到 36</text></g>:null}
 {idx===1?<g><text x="1655" y="410" textAnchor="middle" fontSize="29" fill={ink}>收到 8 ＋ 本地 4</text><text x="1655" y="510" textAnchor="middle" fontSize="43" fill={teal}>4 + 8 = {values[3]===12?'12':'?'}</text><text x="1655" y="625" textAnchor="middle" fontSize="23" fill={muted}>把部分和继续交给上层</text></g>:null}
 {idx===2?<g><text x="1655" y="400" textAnchor="middle" fontSize="23" fill={muted}>左分支 · GPU 1</text><text x="1655" y="460" textAnchor="middle" fontSize="30" fill={teal}>2 + 12 + 5 = {values[1]===19?'19':'?'}</text><text x="1655" y="565" textAnchor="middle" fontSize="23" fill={muted}>右分支 · GPU 2</text><text x="1655" y="625" textAnchor="middle" fontSize="30" fill={teal}>3 + 6 + 7 = {values[2]===16?'16':'?'}</text></g>:null}
 {idx===3?<g><text x="1655" y="400" textAnchor="middle" fontSize="25" fill={ink}>本地 1 ＋ 左边 19</text><text x="1655" y="450" textAnchor="middle" fontSize="25" fill={ink}>＋ 右边 16</text><text x="1655" y="555" textAnchor="middle" fontSize="40" fill={teal}>1 + 19 + 16</text><text x="1655" y="630" textAnchor="middle" fontSize="49" fill={values[0]===36?orange:muted}>= {values[0]===36?'36':'?'}</text></g>:null}
 {idx>=4?<g><text x="1655" y="430" textAnchor="middle" fontSize="76" fill={orange} fontWeight="800">36</text><text x="1655" y="520" textAnchor="middle" fontSize="27" fill={ink}>{idx===5?'所有卡都有完整结果':'向下复制与转发'}</text><text x="1655" y="595" textAnchor="middle" fontSize="24" fill={muted}>收到就保存，不再相加</text><text x="1655" y="690" textAnchor="middle" fontSize="28" fill={orange}>{finished.size} / 8 卡已完成</text></g>:null}
 </svg>
 <div style={{position:'absolute',bottom:68,left:60,right:60,textAlign:'center'}}>{cap?<span style={{display:'inline-block',padding:'10px 24px',borderRadius:10,background:ink,color:'white',fontSize:30}}>{cap.text}</span>:null}</div>
 <div style={{position:'absolute',left:70,bottom:20,fontSize:15,color:muted}}>示例二叉树：展示计算与依赖关系，不代表 NCCL 固定拓扑或实际耗时；双树另讲。</div>
 <div style={{position:'absolute',left:0,bottom:0,height:4,width:`${f/tl.frames*100}%`,background:color}}/>
 </AbsoluteFill>;
}
export const TreeSample=()=> <AbsoluteFill><View/>{tl.scenes.map(s=><Sequence key={s.id} name={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-Tree-v1/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
