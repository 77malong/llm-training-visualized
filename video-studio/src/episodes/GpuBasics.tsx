import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import {GpuCard} from '../components/GpuCard';
import t from '../../content/E02/gpu-basics-v1-timeline.json';
const ink='#203347',teal='#009c9b',orange='#e88936',purple='#7764b2',muted='#748698';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)};
function Scene(){
 const f=useCurrentFrame(),{fps}=useVideoConfig(),s=t.scenes.find(x=>f>=x.from&&f<x.from+x.frames)??t.scenes[t.scenes.length-1],u=(f-s.from)/s.frames;
 const caption=s.captions.find(c=>(f-s.from)*1000/fps>=c.startMs&&(f-s.from)*1000/fps<c.endMs)?.text;
 const refs=s.id==='refs',intro=s.id==='intro',forward=s.id==='forward',back=s.id==='backward',flow=forward||back;
 const items=[{label:'输入数据',color:teal},{label:'模型参数',color:orange},{label:'激活',color:purple},{label:'梯度',color:'#d15f64'},{label:'优化器状态',color:'#4380b8'}];
 const visibleCount=s.id==='memory'?Math.min(5,Math.floor(u*6)+1):5;
 const flying=(phase:number,reverse:boolean)=>{const v=ease((u-phase)/.24);return reverse?1260-730*v:530+730*v;};
 return <AbsoluteFill style={{background:'#f5f7fb',color:ink,fontFamily:'Microsoft YaHei, sans-serif'}}>
 <div style={{position:'absolute',top:25,left:65,fontSize:20,color:muted}}>大模型训练 · 基础 / 认识一张显卡</div><div style={{position:'absolute',top:25,right:65,fontSize:18,color:muted}}>四台 × 8 卡课程 · 放大一张卡</div>
 <div style={{position:'absolute',top:78,left:65,fontSize:40,fontWeight:800}}>{s.title}</div>
 {refs?<div style={{position:'absolute',left:95,right:95,top:210,fontSize:26,lineHeight:1.8}}><div style={{background:'white',padding:32,borderRadius:20,borderLeft:`6px solid ${teal}`}}><b>硬件参考 · NVIDIA CUDA Programming Guide</b><br/>Programming Model §1.2 · GPU Memory / SM<br/>NVIDIA A100 Tensor Core GPU Architecture Whitepaper</div><div style={{background:'white',padding:32,borderRadius:20,marginTop:25,borderLeft:`6px solid ${orange}`}}><b>训练示例 · GPipe，NeurIPS 2019</b><br/>§2.2–2.3，流水线分区间数据和激活<br/><span style={{fontSize:21}}>Megatron-LM 55ac708 · pipeline_parallel/p2p_communication.py</span></div></div>:<svg width="1920" height="1080">
 {intro&&<text x="960" y="210" textAnchor="middle" fontSize="26" fill={muted}>四台服务器、每台 8 卡 → 放大其中一张</text>}
 {intro&&u<.55?Array.from({length:4},(_,server)=>{const x=75+(server%2)*920,y=250+Math.floor(server/2)*280;return <g key={server} opacity={server===0?1:.55}><rect x={x} y={y} width="850" height="235" rx="18" fill="white" stroke="#cbd7e3" strokeWidth="2"/><text x={x+25} y={y+37} fontSize="23" fontWeight="700" fill={ink}>服务器 {server}</text>{Array.from({length:8},(_,i)=><GpuCard key={i} x={x+25+(i%4)*205} y={y+54+Math.floor(i/4)*86} width={180} height={72} id={i} accent={server===0&&i===0?teal:'#d8e1eb'}/>)}</g>}):
 <GpuCard x={190} y={240} width={1540} height={570} id={0} status="单卡内部示意" accent="#c6d6e4">
  <rect x="240" y="330" width="610" height="395" rx="22" fill="#eef7f7" stroke={teal} strokeWidth="3"/>
  <text x="275" y="378" fontSize="30" fill={teal} fontWeight="800">显存 · 存放数据</text>
  <text x="275" y="412" fontSize="18" fill={muted}>示例：本卡需要的训练数据</text>
  {items.map((v,i)=>{const show=i<visibleCount;return <g key={i} opacity={show?1:.12}><rect x={280+(i%2)*265} y={435+Math.floor(i/2)*87} width="235" height="65" rx="12" fill="white" stroke={v.color} strokeWidth="2"/><text x={397+(i%2)*265} y={478+Math.floor(i/2)*87} textAnchor="middle" fill={v.color} fontSize="25" fontWeight="700">{back&&i===1&&u>.87?'更新后参数':v.label}</text></g>})}
  <rect x="1060" y="330" width="610" height="395" rx="22" fill="#fff8f0" stroke={orange} strokeWidth="3"/>
  <text x="1095" y="378" fontSize="30" fill={orange} fontWeight="800">GPU 芯片 · 执行计算</text>
  <text x="1095" y="412" fontSize="18" fill={muted}>多个计算单元并行；结构随架构变化</text>
  {Array.from({length:4},(_,i)=><g key={i}><rect x={1100+(i%2)*255} y={435+Math.floor(i/2)*108} width="220" height="88" rx="12" fill="white" stroke="#e9c79f" strokeWidth="2"/><text x={1210+(i%2)*255} y={469+Math.floor(i/2)*108} fontSize="21" textAnchor="middle" fill={ink} fontWeight="700">计算单元 SM</text><text x={1210+(i%2)*255} y={500+Math.floor(i/2)*108} fontSize="18" textAnchor="middle" fill={orange}>含 Tensor Core 等</text></g>)}
  <path d="M860 510 L1044 510 M1044 510 l-16 -10 v20z" fill={teal} stroke={teal} strokeWidth="4"/><path d="M1044 575 L860 575 M860 575 l16 -10 v20z" fill={orange} stroke={orange} strokeWidth="4"/>
  <text x="950" y="470" textAnchor="middle" fontSize="18" fill={muted}>数据读写</text><text x="1365" y="690" textAnchor="middle" fontSize="18" fill={muted}>片上存储：缓存 / 寄存器等</text>
  {flow&&[{label:forward?'输入':'激活',color:forward?teal:purple,phase:.16,reverse:false},{label:forward?'参数':'梯度',color:forward?orange:'#d15f64',phase:forward?.28:.58,reverse:back},...(forward?[{label:'激活',color:purple,phase:.62,reverse:true}]:[])].map((v,i)=>{const q=(u-v.phase)/.24;if(q<0||q>1)return null;return <g key={i} transform={`translate(${flying(v.phase,v.reverse)},${530+(i%2)*50})`}><rect x="-65" y="-24" width="130" height="48" rx="12" fill="white" stroke={v.color} strokeWidth="3"/><text y="8" textAnchor="middle" fontSize="20" fontWeight="700" fill={v.color}>{v.label}</text></g>})}
  {flow&&u>.67&&<text x="960" y="660" textAnchor="middle" fontSize="21" fontWeight="700" fill={purple}>{forward?'激活写回显存':'梯度用于更新参数'}</text>}
  {s.id==='support'&&<g><rect x="670" y="750" width="230" height="42" rx="12" fill="#e8eef5"/><text x="785" y="778" textAnchor="middle" fontSize="20" fill={ink}>供电</text><rect x="1020" y="750" width="230" height="42" rx="12" fill="#e8eef5"/><text x="1135" y="778" textAnchor="middle" fontSize="20" fill={ink}>散热</text></g>}
  {s.id==='connect'&&<g><path d="M1710 530 L1820 530" stroke={teal} strokeWidth="5"/><path d="M1820 530l-15 -10v20z" fill={teal}/><text x="1780" y="500" textAnchor="middle" fontSize="20" fill={teal}>激活</text></g>}
 </GpuCard>}
 </svg>}
 <div style={{position:'absolute',top:855,width:'100%',textAlign:'center',fontSize:18,color:muted}}>结构与数据路径为简化示意 · 型号与训练方案不同，具体布局会变化</div>
 <div style={{position:'absolute',top:915,width:'100%',textAlign:'center',fontSize:31,fontWeight:600}}>{caption}</div>
 <div style={{position:'absolute',left:65,bottom:18,fontSize:16,color:muted}}>依据：CUDA Programming Guide §1.2 · A100 Architecture · GPipe, NeurIPS 2019</div><div style={{position:'absolute',bottom:0,left:0,width:`${f/t.frames*100}%`,height:5,background:teal}}/>
 </AbsoluteFill>;
}
export const GpuBasics=()=> <AbsoluteFill><Scene/>{t.scenes.map(s=><Sequence key={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-GpuBasics-v1/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
