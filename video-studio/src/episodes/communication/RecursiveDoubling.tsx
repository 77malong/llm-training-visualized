import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {OptionalAudio} from '../../components/OptionalAudio';
import {GpuCard} from '../../components/GpuCard';
import t from '../../../content/E02/communication/recursive-doubling-v1-timeline.json';
const ink='#203347',teal='#009c9b',orange='#e88936',muted='#748698',colors=[teal,orange];
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>{const a=clamp(x);return a*a*(3-2*a);};
const initial=[0,1,2,3,4,5,6,7];
const orders=[[0,2,4,6,1,3,5,7],[0,1,4,5,2,3,6,7],initial];
const pos=(order:number[],i:number)=>{const k=order.indexOf(i);return {x:285+(k%4)*450,y:k<4?260:620};};
function Diagram(){
 const f=useCurrentFrame(),{fps}=useVideoConfig(),s=t.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??t.scenes[t.scenes.length-1];
 const cap=s.captions.find(c=>(f-s.from)*1000/fps>=c.startMs&&(f-s.from)*1000/fps<c.endMs)?.text;
 const round=t.rounds.find(r=>s.id==='r'+r.round),done=t.rounds.filter(r=>f>=r.sum1).length;
 const ri=round?round.round-1:done?done-1:-1,order=ri<0?initial:orders[ri];
 const geom=(i:number)=>{const q=pos(order,i);if(!round)return q;const a=pos(ri===0?initial:orders[ri-1],i),p=ease((f-round.from)/(round.morphEnd-round.from));return {x:a.x+(q.x-a.x)*p,y:a.y+(q.y-a.y)*p};};
 const values=Array.from({length:8},(_,i)=>[i+1,(i+1)*10]);
 for(const r of t.rounds)for(let i=0;i<8;i++)for(let k=0;k<2;k++)if(f>=(k===0?r.sum0:r.sum1))values[i][k]=r.after[i][k];
 const sent=t.rounds.filter(r=>f>=r.arrive).length*8,adds=t.rounds.reduce((a,r)=>a+8*Number(f>=r.sum0)+8*Number(f>=r.sum1),0);
 const refs=s.id==='refs';
 return <AbsoluteFill style={{background:'#f5f7fb',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}>
  <div style={{position:'absolute',left:65,top:25,fontSize:20,color:muted}}>大模型训练 · 通信算法 / Recursive Doubling</div>
  <div style={{position:'absolute',right:65,top:25,fontSize:18,color:muted}}>4 台 × 8 卡课程 · 放大 8 个逻辑参与者</div>
  <div style={{position:'absolute',left:65,top:78,fontSize:38,fontWeight:800}}>{s.title}</div>
  {!refs&&<>
   <div style={{position:'absolute',left:65,top:151,fontSize:25,color:round?teal:muted}}>{round?`伙伴 = rank XOR ${round.mask}\u3000｜\u3000上下为一对，双方各传 2 个数` :s.id==='cost'?'全体 8 卡统计；发送与接收不重复计数':s.id==='result'?'所有位置都完整，无需额外广播':'同一位置相加；每轮传完整数组，数组长度不变'}</div>
   <svg width="1920" height="1080">
    <defs><marker id="rd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill={teal}/></marker></defs>
    {round&&f>=round.morphEnd&&round.pairs.map(([a,b],j)=>{const x=pos(order,a).x;return <g key={a} opacity={f<round.send?.4:.8}>
     <path d={`M${x-90} 485 L${x-90} 610`} stroke={teal} strokeWidth="3" markerEnd="url(#rd-arrow)"/>
     <path d={`M${x+90} 610 L${x+90} 485`} stroke={teal} strokeWidth="3" markerEnd="url(#rd-arrow)"/>
     <text x={x} y="554" textAnchor="middle" fill={ink} fontSize="25" fontWeight="700">{a} ↔ {b}</text>
     {j===0&&<text x={x} y="584" textAnchor="middle" fill={muted} fontSize="16">双向交换</text>}
    </g>;})}
    {!round&&<g>{[1,2,4,8].map((n,i)=><g key={n}><rect x={540+i*220} y="514" width="150" height="63" rx="16" fill={done>0&&n===8?teal:ink}/><text x={615+i*220} y="555" textAnchor="middle" fontSize="26" fontWeight="800" fill="white">{n} 张来源</text>{i<3&&<text x={723+i*220} y="555" textAnchor="middle" fontSize="28" fill={muted}>→</text>}</g>)}</g>}
    {values.map((v,i)=>{const {x,y}=geom(i),receiving=!!round&&f>=round.arrive,finished=done===3,group=round?(f>=round.sum1?round.groups[i]:round.oldGroups[i]):done?t.rounds[done-1].groups[i]:[i];
     return <g key={i}>
      <GpuCard x={x-175} y={y} width={350} height={220} id={i} status={finished?'完整结果':receiving?'卡内相加':done?'部分和':'本地数组'} accent={i===0?teal:'#d8e1eb'}>
       {v.map((n,k)=>{const cx=x-77+k*154,end=round?(k===0?round.sum0:round.sum1):0,collapsed=!!round&&f>=end,pulse=round&&f>=end&&f<end+15?Math.sin((f-end)/15*Math.PI):0;
        return <g key={k}>
         <rect x={cx-65} y={y+64} width="130" height="54" rx="10" fill={finished?colors[k]+'20':'#f5f7fb'} stroke={colors[k]} strokeWidth={2+pulse*3}/>
         <text x={cx} y={y+102} textAnchor="middle" fontSize={32+pulse*3} fontWeight="800" fill={colors[k]}>{n}</text>
         {receiving&&round&&(collapsed?<text x={cx} y={y+161} textAnchor="middle" fontSize="19" fill={colors[k]}>{`${round.before[i][k]}+${round.before[i^round.mask][k]}=${round.after[i][k]}`}</text>:<g opacity={1-ease((f-(end-12))/12)} transform={`translate(0,${-56*ease((f-(end-12))/12)})`}>
          <rect x={cx-65} y={y+130} width="130" height="43" rx="9" fill={colors[k]+'16'}/><text x={cx} y={y+160} textAnchor="middle" fontSize="27" fontWeight="700" fill={colors[k]}>+ {round.before[i^round.mask][k]}</text>
         </g>)}
        </g>;
       })}
       <text x={x} y={y+204} textAnchor="middle" fontSize="16" fill={muted}>{round&&f>=round.arrive&&f<round.sum1?'本轮前来源':'已汇总来源'}：{group.join(' · ')}</text>
      </GpuCard>
     </g>;
    })}
    {round&&f>=round.send&&f<round.arrive&&round.pairs.flatMap(([a,b])=>[[a,b],[b,a]]).map(([u,v])=>{const a=geom(u),b=geom(v),p=ease((f-round.send)/(round.arrive-round.send)),down=b.y>a.y,x=a.x+(down?-100:100)*Math.sin(p*Math.PI),y=a.y+91+(b.y+151-(a.y+91))*p;return <g key={u} transform={`translate(${x},${y})`}>
     <rect x="-82" y="-40" width="164" height="71" rx="12" fill="white" stroke={teal} strokeWidth="3"/>
     <text x="0" y="-21" textAnchor="middle" fontSize="13" fontWeight="700" fill={ink}>GPU {u} → GPU {v}</text>
     {round.before[u].map((n,k)=><text key={k} x={k?40:-40} y="15" textAnchor="middle" fontSize="28" fontWeight="800" fill={colors[k]}>{n}</text>)}
    </g>;})}
   </svg>
  </>}
  {refs&&<div style={{position:'absolute',left:90,right:90,top:210,fontSize:25,lineHeight:1.75}}>
   <div style={{padding:'27px 35px',background:'white',borderRadius:20,borderLeft:`6px solid ${teal}`}}><b>论文 · Thakur / Rabenseifner / Gropp</b><br/>Optimization of Collective Communication Operations in MPICH<br/>International Journal of High Performance Computing Applications<br/>19(1), 49–66 · 2005 · §4.5 Allreduce<br/><span style={{color:teal}}>DOI: 10.1177/1094342005051521</span></div>
   <div style={{padding:'24px 35px',marginTop:25,background:'white',borderRadius:20,borderLeft:`6px solid ${orange}`}}><b>代码 · MPICH v4.3.0</b><br/><span style={{fontSize:22}}>commit: 5335f4b8fc88962ed38a6d933832b7e8e96e5306</span><br/><span style={{fontSize:22}}>src/mpi/coll/allreduce/allreduce_intra_recursive_doubling.c</span><br/><span style={{fontSize:22}}>MPIR_Allreduce_intra_recursive_doubling</span><br/><span style={{color:teal}}>rank XOR mask → Sendrecv → Reduce_local → mask × 2</span></div>
   <div style={{fontSize:19,marginTop:22,color:muted}}>MPI 逻辑算法的 GPU 示意；本例为 8 个参与者、SUM；非二次幂需额外处理。</div>
  </div>}
  <div style={{position:'absolute',top:860,width:'100%',textAlign:'center',fontSize:18,color:muted}}>{round?'每轮使用交换前的部分和；动画时长不代表实际通信时间':s.id==='cost'?'逻辑开销，不是实测时间；消息头、协议与本地复制不计':!refs?'两格分别求和 · 同一显卡编号保持同一身份 · 逻辑关系不等同于物理接线':''}</div>
  <div style={{position:'absolute',top:908,width:'100%',textAlign:'center',fontSize:30,fontWeight:600}}>{cap}</div>
  <div style={{position:'absolute',left:65,right:65,top:968,height:65,borderRadius:15,background:ink,color:'white',display:'flex',alignItems:'center',justifyContent:'space-around',fontSize:22}}><span>已完成 <b>{done}</b> / 3 轮</span><span>标量加法 <b>{adds}</b> / 48</span><span>有向发送 <b>{sent}</b> / 24</span><span>传输元素 <b>{sent*2}</b> / 48</span></div>
  <div style={{position:'absolute',bottom:12,left:65,fontSize:15,color:muted}}>依据：Thakur et al., IJHPCA 2005, §4.5 · MPICH 5335f4b8 · allreduce_intra_recursive_doubling.c</div>
  <div style={{position:'absolute',bottom:0,left:0,height:4,width:`${f/t.frames*100}%`,background:teal}}/>
 </AbsoluteFill>;
}
export const RecursiveDoubling=()=> <AbsoluteFill><Diagram/>{t.scenes.map(s=><Sequence key={s.id} name={s.title} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-RecursiveDoubling-v1/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
