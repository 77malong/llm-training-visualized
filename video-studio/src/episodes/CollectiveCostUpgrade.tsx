import {AbsoluteFill,Sequence,useCurrentFrame} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import {TreeEvidence} from './TreeEvidence';
import {RingEvidence} from './RingEvidence';
import {DoubleTreeEvidence} from './DoubleTreeEvidence';
import {GpuCard} from '../components/GpuCard';
import tree from '../../content/E02/tree-v3-timeline.json';
import ring from '../../content/E02/ring-v4-timeline.json';
import double from '../../content/E02/double-tree-v2-timeline.json';
import appendix from '../../content/E02/cost-upgrade-timeline.json';
import counts from '../../content/E02/algorithm-cost-counts.json';

const ink='#203347',muted='#718296',colors=['#009c9b','#417fc0','#e88936'];
const rows=[{name:'单树',n:14,size:8,stages:'3 层归约 + 3 层分发',sent:counts.rows[0].sentElementsPerRank},
 {name:'Ring',n:112,size:1,stages:'7 轮归约 + 7 轮收集',sent:counts.rows[1].sentElementsPerRank},
 {name:'双二叉树',n:28,size:4,stages:'两树并行：各 3 层 + 3 层',sent:counts.rows[2].sentElementsPerRank}];
type Kind='tree'|'ring'|'double';
const originals={tree,ring,double};
const components={tree:TreeEvidence,ring:RingEvidence,double:DoubleTreeEvidence};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));

/** Counts only completed logical transmissions/additions, never renderer frames or network packets. */
function LiveCounters({kind}:{kind:Kind}){
 const f=useCurrentFrame(),t=originals[kind],events=t.events;
 const sends=events.filter(e=>f>=e.arrive).reduce((n,e)=>n+e.sources.length,0);
 const additions=events.filter(e=>e.phase==='reduce'&&f>=e.end).reduce((n,e)=>n+e.sources.length,0);
 const last=events.reduce((m,e)=>Math.max(m,e.end),0),done=f>=last;
 const flash=events.some(e=>f>=e.arrive&&f<e.arrive+12),addFlash=events.some(e=>e.phase==='reduce'&&f>=e.end&&f<e.end+12);
 const totalSends=events.reduce((n,e)=>n+e.sources.length,0),totalAdds=events.filter(e=>e.phase==='reduce').reduce((n,e)=>n+e.sources.length,0);
 return <div style={{position:'absolute',left:96,right:96,top:982,height:80,borderRadius:15,background:ink,color:'white',display:'flex',alignItems:'center',justifyContent:'space-around'}}>
  <div style={{fontSize:19,lineHeight:1.5}}>本段累计 · 全部 8 卡<br/><span style={{color:'#bccbdb',fontSize:16}}>每卡 {kind==='tree'?1:kind==='ring'?8:2} 个数 · 每包 1 个数</span></div>
  {[['加法',additions,totalAdds,addFlash],['已完成发送',sends,totalSends,flash],['已传输元素',sends,totalSends,flash]].map(([label,n,max,pulse])=><div key={String(label)} style={{fontSize:20,color:pulse?'#65e6ce':'white'}}>{label} <b style={{fontSize:32,fontVariantNumeric:'tabular-nums'}}>{n}</b><span style={{color:'#aebed0',fontSize:18}}> / {max}</span></div>)}
  <div style={{fontSize:17,color:done?'#65e6ce':'#bccbdb'}}>{done?'归约和分发均完成':'到达计发送 · 完成相加计加法'}</div>
 </div>;
}

function Comparison(){
 const f=useCurrentFrame(),s=appendix.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??appendix.scenes[appendix.scenes.length-1],local=f-s.from;
 const cap=s.captions.find(c=>local/30*1000>=c.startMs&&local/30*1000<c.endMs)?.text;
 const titles={units:'先统一数据量，再比较',packets:'发送一次，究竟传了多少？',totals:'总传输量相同，总加法次数也相同',balance:'区别在分工，也在等待的轮次'};
 const packetStart=(i:number)=>s.captions.find(c=>c.text.includes(['单树沿','环里八','双树共'][i]))?.startMs??i*s.frames/30*1000/3;
 return <AbsoluteFill style={{background:'#f5f7fb',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}>
 <div style={{position:'absolute',left:65,top:25,fontSize:20,color:muted}}>大模型训练 · All-Reduce 成本比较</div>
 <div style={{position:'absolute',right:65,top:25,fontSize:19,color:muted}}>统一口径：8 张卡 × 每卡 8 个数 · SUM</div>
 <div style={{position:'absolute',left:65,top:78,fontSize:40,fontWeight:800}}>{titles[s.id as keyof typeof titles]}</div>
 <svg width="1920" height="1080">
 {s.id==='units'?<>
  {Array.from({length:8},(_,i)=>{const x=90+i%4*455,y=205+Math.floor(i/4)*290;return <g key={i}><GpuCard x={x} y={y} width={375} height={195} id={i} status="8 个对应位置"/>{Array.from({length:8},(_,k)=>{const cx=x+26+k%4*84,cy=y+66+Math.floor(k/4)*58;const glow=local>25&&Math.floor(local/30)%8===k;return <g key={k}><rect x={cx} y={cy} width="72" height="47" rx="9" fill={glow?'#009c9b22':'#f5f7fb'} stroke={glow?colors[0]:'#d8e1eb'} strokeWidth={glow?3:1}/><text x={cx+36} y={cy+31} textAnchor="middle" fontSize="25" fill={ink}>{(i+1)*(k+1)}</text></g>;})}</g>;})}
  <text x="960" y="795" textAnchor="middle" fontSize="31" fill={ink}>同色位置一起求和 → 每张卡拿到相同的完整数组</text>
  <text x="960" y="865" textAnchor="middle" fontSize="25" fill={muted}>逻辑发送：从一张卡交给另一张卡；接收不重复计数</text>
 </>:s.id==='packets'?rows.map((r,i)=>{const y=205+i*245,elapsed=local-packetStart(i)/1000*30,p=clamp((elapsed-15)/80),x=520+p*440,visible=elapsed>=0;return <g key={r.name} opacity={visible?1:.22}>
  <rect x="65" y={y-25} width="1790" height="215" rx="24" fill="white" stroke="#d8e1eb"/>
  <text x="110" y={y+75} fontSize="32" fill={colors[i]} fontWeight="800">{r.name}</text>
  <GpuCard x={330} y={y+15} width={170} height={120} id="发送"/>
  <GpuCard x={920} y={y+15} width={170} height={120} id="接收"/>
  <text x="415" y={y+96} textAnchor="middle" fontSize="24" fill={ink}>{r.size} 个元素</text>
  <path d={`M505 ${y+80} H910 l-14 -9 m14 9 l-14 9`} stroke={colors[i]} strokeWidth="4" fill="none"/>
  {visible?Array.from({length:r.size},(_,k)=><rect key={k} x={x+(k%4)*24} y={y+55+Math.floor(k/4)*28} width="20" height="22" rx="4" fill={colors[i]}/>):null}
  <text x="1005" y={p===1?y+166:y+96} textAnchor="middle" fontSize="24" fill={ink}>{p===1?`收到 ${r.size} 个`:'等待'}</text>
  <text x="1190" y={y+63} fontSize="27" fill={ink}>{r.n} 次发送 × 每次 {r.size} 个</text>
  <text x="1190" y={y+120} fontSize="38" fontWeight="800" fill={colors[i]} opacity={clamp((elapsed-90)/15)}>= 112 个元素</text>
 </g>;}) :s.id==='totals'?<>
  {rows.map((r,i)=>{const p=clamp((local-10-i*8)/65),y=235+i*150;return <g key={r.name}><text x="110" y={y+35} fontSize="29" fontWeight="800" fill={colors[i]}>{r.name}</text><rect x="360" y={y} width="1040" height="54" rx="12" fill="#e5ebf2"/><rect x="360" y={y} width={1040*p} height="54" rx="12" fill={colors[i]}/><text x="1460" y={y+38} fontSize="34" fill={ink}>{Math.round(112*p)} 个元素</text></g>;})}
  <rect x="120" y="715" width="1680" height="165" rx="24" fill="white" stroke="#d8e1eb"/>
  <text x="960" y="779" textAnchor="middle" fontSize="35" fill={ink}>每个位置：8 个输入 → 7 次加法</text>
  <text x="960" y="840" textAnchor="middle" fontSize="37" fontWeight="800" fill={colors[0]}>8 个位置 × 7 次 = 56 次加法</text>
 </>:rows.map((r,i)=>{const y=210+i*238;return <g key={r.name}>
  <text x="90" y={y+62} fontSize="30" fontWeight="800" fill={colors[i]}>{r.name}</text>
  {r.sent.map((n,k)=>{const h=n*4.1*clamp(local/45),x=360+k*113;return <g key={k}><rect x={x} y={y+100-h} width="65" height={h} rx="7" fill={colors[i]} opacity={n===Math.max(...r.sent)?1:.55}/><text x={x+32} y={y+90-h} textAnchor="middle" fontSize="25" fill={ink}>{n}</text><text x={x+32} y={y+132} textAnchor="middle" fontSize="19" fill={muted}>GPU {k}</text></g>;})}
  <text x="1335" y={y+42} fontSize="25" fill={ink}>{r.stages}</text>
  <text x="1335" y={y+94} fontSize="24" fill={colors[i]}>最忙卡发送 {Math.max(...r.sent)} 个元素</text>
 </g>;})}
 </svg>
 <div style={{position:'absolute',bottom:110,width:'100%',textAlign:'center',fontSize:19,color:muted}}>{s.id==='balance'?'柱高：各卡总发送元素；阶段数假设分支 / 双树并行，不表示实测速度':'全体卡的逻辑计数；不含协议开销，不等同于实际网络包数'}</div>
 <div style={{position:'absolute',bottom:56,width:'100%',textAlign:'center',fontSize:30,fontWeight:600}}>{cap}</div>
 <div style={{position:'absolute',bottom:17,width:'100%',textAlign:'center',fontSize:16,color:muted}}>依据前述固定 NCCL 逻辑图推导 · IJHPCA 2005 / JPDC 2009 / Parallel Computing 2009 · 完整出处见片尾</div>
 </AbsoluteFill>;
}

function Upgrade({kind}:{kind:Kind}){
 const t=originals[kind],Base=components[kind],ref=t.scenes.find(s=>s.id==='refs')!;
 return <AbsoluteFill style={{background:'#f5f7fb'}}>
  <Sequence durationInFrames={ref.from}>
   <div style={{position:'absolute',width:1920,height:1080,transform:'translateX(96px) scale(0.9)',transformOrigin:'top left'}}><Base/></div>
   <LiveCounters kind={kind}/>
  </Sequence>
  <Sequence from={ref.from} durationInFrames={appendix.frames}><Comparison/>{appendix.scenes.map(s=><Sequence key={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-Costs/${s.id}.mp3`}/></Sequence>)}</Sequence>
  <Sequence from={ref.from+appendix.frames} durationInFrames={ref.frames}><Sequence from={-ref.from}><Base/></Sequence></Sequence>
 </AbsoluteFill>;
}
export const TreeCostUpgrade=()=> <Upgrade kind="tree"/>;
export const RingCostUpgrade=()=> <Upgrade kind="ring"/>;
export const DoubleTreeCostUpgrade=()=> <Upgrade kind="double"/>;
export const costExtraFrames=appendix.frames;
