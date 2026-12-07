import {AbsoluteFill,Sequence,useCurrentFrame,interpolate} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import tl from '../../content/E02/ring-v2-timeline.json';
const ink='#203347',teal='#009c9b',orange='#ed8b32',muted='#78889a';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const phase=(n:number,a:number,b:number)=>interpolate(n,[a,b],[0,1],clamp),smooth=(p:number)=>p*p*(3-2*p);
const location=(i:number)=>{const a=-Math.PI/2+i*Math.PI/4;return {x:960+675*Math.cos(a),y:540+330*Math.sin(a)};};
function RingView(){
 const f=useCurrentFrame(),s=tl.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??tl.scenes[6],idx=tl.scenes.indexOf(s),sec=(f-s.from)/30;
 const event=tl.events.find(e=>f>=e.start&&f<e.end),p=event?phase(f,event.start,event.end):0;
 const copy=idx>=4,color=copy?orange:teal;
 const values=Array.from({length:8},(_,i)=>i+1),finished=new Set<number>(),touched=new Set<number>();
 for(const e of tl.events)if(f>=e.start+(e.end-e.start)*.88){values[e.to]=e.result;touched.add(e.to);if(e.phase==='copy'||e.to===7)finished.add(e.to);}
 const cap=s.captions.find(c=>sec*1000>=c.startMs&&sec*1000<c.endMs);
 const title=idx===0?'Ring All-Reduce：沿环求和，再分发结果':idx<=3?'先沿环归约：接收，再加上本地数':idx===4?'总和已经算出，还要让所有卡拿到它':idx===5?'再沿环传播：保存结果，继续转发':'八张卡，都得到 36';
 const active=event?(event.phase==='copy'?orange:teal):color;
 const doneEdges=tl.events.filter(e=>e.phase===(copy?'copy':'reduce')&&f>=e.end);
 return <AbsoluteFill style={{fontFamily:'Microsoft YaHei, sans-serif',background:'#f5f7fb',color:ink}}>
 <div style={{position:'absolute',inset:0,background:`radial-gradient(ellipse at center,${color}12,transparent 60%)`}}/>
 <div style={{position:'absolute',left:70,top:28,fontSize:21,color:muted}}>Ring All-Reduce　/　单个数据块的路径</div>
 <div style={{position:'absolute',left:70,top:76,fontSize:37,fontWeight:800}}>{title}</div>
 <div style={{position:'absolute',right:65,top:30,fontSize:17,color:muted}}>4 台 × 8 卡　/　本段放大 S0 的 8 卡</div>
 <svg width="1920" height="1080">
 <defs><marker id="ring-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={color}/></marker><filter id="rs-shadow"><feDropShadow dx="0" dy="5" stdDeviation="7" floodColor="#203347" floodOpacity=".1"/></filter></defs>
 {Array.from({length:8},(_,i)=>{const a=location(i),b=location((i+1)%8);const highlighted=event?.from===i||doneEdges.some(e=>e.from===i);return <g key={i}>
 <path d={`M${a.x},${a.y} A675,330 0 0 1 ${b.x},${b.y}`} fill="none" stroke={highlighted?color:'#d3deea'} strokeWidth={highlighted?5:3}/>
 {(()=>{const angle=-Math.PI/2+(i+.55)*Math.PI/4,x=960+675*Math.cos(angle),y=540+330*Math.sin(angle),dx=-675*Math.sin(angle),dy=330*Math.cos(angle),length=Math.hypot(dx,dy);return <path d={`M${x-dx/length*14},${y-dy/length*14} l${dx/length*28},${dy/length*28}`} stroke={highlighted?color:'#aebfcd'} strokeWidth="2" markerEnd="url(#ring-arrow)"/>;})()}
 </g>;})}
 {Array.from({length:8},(_,i)=>{
 const q=location(i),target=event?.to===i,calc=target&&event?.phase==='reduce'&&p>.52,flash=target?Math.sin(p*Math.PI):0;
 const label=finished.has(i)?'完整结果':touched.has(i)?'部分和':'本地输入';
 return <g key={i}>
 <rect x={q.x-116-6*flash} y={q.y-69-6*flash} width={232+12*flash} height={138+12*flash} rx="23" fill={target?active+'15':'transparent'} stroke={target?active:'transparent'} strokeWidth="2"/>
 <rect x={q.x-110} y={q.y-65} width="220" height="130" rx="19" fill="white" stroke={finished.has(i)?orange:target?active:'#d6e0eb'} strokeWidth={target?3:2} filter="url(#rs-shadow)"/>
 <text x={q.x-91} y={q.y-36} fontSize="21" fill={ink} fontWeight="800">GPU {i}</text>
 <text x={q.x+92} y={q.y-36} fontSize="16" textAnchor="end" fill={finished.has(i)?orange:muted}>{label}</text>
 <text x={q.x} y={q.y+13} textAnchor="middle" fontSize="44" fill={finished.has(i)?orange:touched.has(i)?teal:ink} fontWeight="800">{values[i]}</text>
 <text x={q.x} y={q.y+47} textAnchor="middle" fontSize="19" fill={calc?teal:muted}>{calc?`${event.packet} + ${i+1} = ${p>=.88?event.result:'?'}`:finished.has(i)?'✓ 已保存 36':`原始输入 ${i+1}`}</text>
 </g>;
 })}
 {/* The moving packet follows the same ellipse as the visible ring. */}
 {event&&p<.6?(()=>{
 const t=smooth(phase(p,0,.55)),angle=-Math.PI/2+(event.from+t)*Math.PI/4;
 const x=960+675*Math.cos(angle),y=540+330*Math.sin(angle);
 return <g transform={`translate(${x},${y})`} opacity={1-phase(p,.55,.6)}><rect x="-40" y="-35" width="80" height="70" rx="14" fill={active} stroke="white" strokeWidth="4"/><text y="13" textAnchor="middle" fontSize="37" fontWeight="800" fill="white">{event.packet}</text></g>;
 })():null}
 <g>
 <text x="960" y="455" textAnchor="middle" fontSize="22" fill={muted}>{idx===0?'输入：1、2、3、4、5、6、7、8':copy?'阶段 2 / 结果传播':event&&event.from>=1&&event.from<=5?'中间步骤加速演示':'阶段 1 / 沿环归约'}</text>
 <text x="960" y="518" textAnchor="middle" fontSize="36" fill={color} fontWeight="800">{idx===0?'目标：每张卡都得到 36':event?`GPU ${event.from} → GPU ${event.to}`:idx===4?'GPU 7 已得到总和 36':idx===6?'All-Reduce 完成':'沿箭头继续传递'}</text>
 <text x="960" y="577" textAnchor="middle" fontSize="28" fill={ink}>{event?event.phase==='copy'?'收到 36，保存并转发':p<.55?`传递部分和 ${event.packet}`:`在 GPU ${event.to} 内：${event.packet} + ${event.input} = ${p>=.88?event.result:'?'}`:idx===0?'相加发生在接收数据的 GPU 内':idx===4?'其他卡还只有各自的部分结果':idx===6?'归约完成 + 结果传播完成':copy?'这一段不做加法':'每次加入一张新卡的输入'}</text>
 <text x="960" y="640" textAnchor="middle" fontSize="19" fill={muted}>{idx===6?'大数组：多个分块同时沿环推进':'青色：部分和与加法　　橙色：完整结果与复制'}</text>
 </g>
 </svg>
 <div style={{position:'absolute',left:60,right:60,bottom:68,textAlign:'center'}}>{cap?<span style={{display:'inline-block',background:ink,color:'white',padding:'10px 24px',fontSize:30,borderRadius:10}}>{cap.text}</span>:null}</div>
 <div style={{position:'absolute',left:70,bottom:20,fontSize:15,color:muted}}>单块教学示意；不表示 NCCL 必然对单元素采用 Ring，也不展示分块并行或真实耗时。</div>
 <div style={{position:'absolute',bottom:0,left:0,width:`${f/tl.frames*100}%`,height:4,background:color}}/>
 </AbsoluteFill>;
}
export const RingSampleV2=()=> <AbsoluteFill><RingView/>{tl.scenes.map(s=><Sequence key={s.id} name={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-Ring-v2/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
