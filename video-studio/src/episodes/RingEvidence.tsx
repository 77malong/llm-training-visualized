import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import {GpuCard} from '../components/GpuCard';
import {ReferenceScreen,SourceRibbon} from '../components/CollectiveReferences';
import tl from '../../content/E02/ring-v4-timeline.json';
const ink='#203347',colors=['#009c9b','#cd7639','#8067c6','#417fc0','#ba648d','#608942','#a27c31','#597b92'],letters='ABCDEFGH';
const clamp=(x:number)=>Math.max(0,Math.min(1,x)),ease=(x:number)=>x*x*(3-2*x),mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const pos=(i:number)=>({x:960+690*Math.cos(-Math.PI/2+i*Math.PI/4),y:535+300*Math.sin(-Math.PI/2+i*Math.PI/4)});
function View(){const f=useCurrentFrame(),{fps}=useVideoConfig(),s=tl.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??tl.scenes.slice(-1)[0]!,sec=(f-s.from)/fps,cap=s.captions.find(c=>sec*1000>=c.startMs&&sec*1000<c.endMs)?.text;
 if(s.id==='refs')return <ReferenceScreen kind="ring" caption={cap}/>;
 const t=s.id==='intro'?ease(clamp((sec-2.6)/2.4)):1,down=['collect','end'].includes(s.id),active=tl.events.filter(e=>f>=e.start&&f<e.end);
 const values=Array.from({length:8},(_,i)=>Array.from({length:8},(_,k)=>(i+1)*(k+1))),finished=values.map(()=>Array(8).fill(false));
 for(const e of tl.events)if(f>=e.end){values[e.to][e.col]=e.result;if(e.phase==='copy'||e.round===6)finished[e.to][e.col]=true;}
 const geometry=(i:number)=>{const q=pos(i),x=267.5+(i<4?i:7-i)*455,y=i<4?290:790;return {x:mix(x,q.x,t),y:mix(y,q.y,t),w:mix(350,252,t),h:170};};
 const cell=(i:number,k:number)=>{const q=geometry(i),w=(q.w-28)/4;return {x:q.x-q.w/2+14+w*((k%4)+.5),y:q.y-10+Math.floor(k/4)*51,w:w-5};};
 const latest=tl.events.filter(e=>e.col===0&&f>=e.start&&e.phase===(down?'copy':'reduce')).slice(-1)[0],focus=active.find(e=>e.col===0)??latest;
 const round=active[0]?.round??tl.events.filter(e=>f>=e.end&&e.phase===(down?'copy':'reduce')).slice(-1)[0]?.round;
 const titles:Record<string,string>={intro:'Ring All-Reduce：建立逻辑环',why:'为什么用环：分块，同时传递，分担通信量',first:'第 1 轮：八个数据块同时出发',middle:'中间轮次：部分和继续沿环推进',last:'第 7 轮：每卡得到一块完整结果',collect:'再传 7 轮：只复制结果，补齐所有块',end:'八张卡，每张卡都有完整数组'};
 return <AbsoluteFill style={{background:'#f5f7fb',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}>
 <div style={{position:'absolute',left:65,top:25,fontSize:20,color:'#78889a'}}>大模型训练 · Ring All-Reduce</div><div style={{position:'absolute',right:65,top:25,fontSize:17,color:'#78889a'}}>4 台 × 8 卡 / 放大 S0 的 8 卡</div>
 <div style={{position:'absolute',left:65,top:72,fontSize:36,fontWeight:800}}>{titles[s.id]}</div>
 <svg width="1920" height="1080"><defs><marker id="re-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#009c9b"/></marker></defs>
 <g opacity={t}>{Array.from({length:8},(_,i)=>{const a=pos(i),b=pos((i+1)%8),angle=-Math.PI/2+(i+.55)*Math.PI/4,x=960+690*Math.cos(angle),y=535+300*Math.sin(angle),dx=-690*Math.sin(angle),dy=300*Math.cos(angle),l=Math.hypot(dx,dy);return <g key={i}><path d={`M${a.x},${a.y} A690,300 0 0 1 ${b.x},${b.y}`} fill="none" stroke="#c3d1df" strokeWidth="3"/><path d={`M${x-dx/l*8},${y-dy/l*8} l${dx/l*16},${dy/l*16}`} stroke="#009c9b" strokeWidth="3" markerEnd="url(#re-arr)"/></g>;})}</g>
 {values.map((row,i)=>{const q=geometry(i);return <g key={i}><GpuCard x={q.x-q.w/2} y={q.y-q.h/2} width={q.w} height={q.h} id={i} status={finished[i].every(Boolean)?'完整结果':`${finished[i].filter(Boolean).length}/8 块`}/>
 {row.map((v,k)=>{const p=cell(i,k),on=active.some(e=>e.to===i&&e.col===k);return <g key={k}><rect x={p.x-p.w/2} y={p.y-21} width={p.w} height="47" rx="7" fill={finished[i][k]?colors[k]+'24':'white'} stroke={colors[k]} strokeWidth={on?3:1}/><text x={p.x} y={p.y-6} textAnchor="middle" fontSize="12" fill={colors[k]}>{letters[k]}{finished[i][k]?' ✓':''}</text><text x={p.x} y={p.y+17} textAnchor="middle" fontSize="22" fontWeight="800" fill={colors[k]}>{v}</text></g>;})}</g>;})}
 {active.map((e,j)=>{const p=clamp((f-e.start)/(e.arrive-e.start));if(p>=1)return null;const a=cell(e.sources[0],e.col),b=cell(e.to,e.col),start=pos(e.sources[0]),end=pos(e.to);let x,y;if(p<.18){const q=ease(p/.18);x=mix(a.x,start.x,q);y=mix(a.y,start.y,q);}else if(p>.82){const q=ease((p-.82)/.18);x=mix(end.x,b.x,q);y=mix(end.y,b.y,q);}else{const q=(p-.18)/.64,angle=-Math.PI/2+(e.sources[0]+q)*Math.PI/4;x=960+690*Math.cos(angle);y=535+300*Math.sin(angle);}return <g key={j} transform={`translate(${x},${y})`}><rect x="-36" y="-24" width="72" height="48" rx="9" fill={colors[e.col]} stroke="white" strokeWidth="3"/><text y="7" textAnchor="middle" fontSize="21" fontWeight="800" fill="white">{letters[e.col]}:{e.values[0]}</text></g>;})}
 <rect x="570" y="420" width="780" height="230" rx="24" fill="white" stroke="#d8e1eb"/>
 <text x="960" y="470" textAnchor="middle" fontSize="27" fill="#009c9b" fontWeight="800">{s.id==='why'?'每张卡只向后继发送，八个块同时推进':s.id==='intro'?'每格代表一个块，本例用一个数代表':s.id==='end'?'[36, 72, 108, 144, 180, 216, 252, 288]':`${down?'结果传播':'分块归约'} · 第 ${(round??0)%7+1} / 7 轮`}</text>
 <text x="960" y="530" textAnchor="middle" fontSize="27" fill={ink}>{s.id==='why'?'分担传输量，有利于大消息利用带宽':s.id==='intro'?'A～H：所有卡的数据块位置一一对应':s.id==='end'?'8 / 8 张卡均完成':focus?`关注 A 块：GPU ${focus.sources[0]} → GPU ${focus.to}`:''}</text>
 <text x="960" y="590" textAnchor="middle" fontSize="26" fill={ink}>{s.id==='why'?'代价：轮次随卡数增长，小消息未必占优':s.id==='intro'?'按逻辑顺序 0 → 1 → … → 7 → 0':s.id==='end'?'Reduce-Scatter 完成后，再 All-Gather 补齐':focus?focus.phase==='copy'?'收到 36，写回 A 格，并继续转发':f<focus.arrive?`传递部分和 ${focus.values[0]}，接收卡保留本地 ${focus.base}`:`GPU ${focus.to} 内：${focus.base} + ${focus.values[0]} = ${f>=focus.end?focus.result:'?'}`:''}</text>
 </svg>
 <div style={{position:'absolute',bottom:91,width:'100%',textAlign:'center',fontSize:16,color:'#78889a'}}>按 runRing 单通道块索引示意；真实块大小、对齐和物理路线由实现决定</div>
 <div style={{position:'absolute',bottom:46,width:'100%',textAlign:'center',fontSize:28,fontWeight:600}}>{cap}</div><SourceRibbon kind="ring"/>
 </AbsoluteFill>;
}
export const RingEvidence=()=> <AbsoluteFill><View/>{tl.scenes.map(s=><Sequence key={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-Ring-v4/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
