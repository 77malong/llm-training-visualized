import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {OptionalAudio} from '../../components/OptionalAudio';
import {GpuCard} from '../../components/GpuCard';
import t from '../../../content/E02/communication/send-recv-v1-timeline.json';
const dark='#203347',teal='#009c9b',orange='#e88936',muted='#72869a';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));const ease=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)};
function Canvas(){
 const f=useCurrentFrame(),{fps}=useVideoConfig(),s=t.scenes.find(x=>f>=x.from&&f<x.from+x.frames)??t.scenes[t.scenes.length-1],local=f-s.from;
 const caption=s.captions.find(c=>local*1000/fps>=c.startMs&&local*1000/fps<c.endMs)?.text;
 const wide=['intro','group'].includes(s.id),refs=s.id==='refs',pipeline=s.id==='pipeline';
 const p=clamp((f-t.transfer.start)/(t.transfer.finish-t.transfer.start)),complete=f>=t.transfer.finish;
 return <AbsoluteFill style={{fontFamily:'Microsoft YaHei, sans-serif',background:'#f5f7fb',color:dark}}>
  <div style={{position:'absolute',top:25,left:65,color:muted,fontSize:20}}>大模型训练 · 通信基础 / Send & Recv</div><div style={{position:'absolute',top:25,right:65,color:muted,fontSize:18}}>四台服务器 × 每台 8 卡 · 示意</div>
  <div style={{position:'absolute',top:78,left:65,fontSize:40,fontWeight:800}}>{s.title}</div>
  {wide?<svg width="1920" height="1080">
   {s.id==='intro'&&local<160?Array.from({length:4},(_,server)=>{const x=75+(server%2)*920,y=190+Math.floor(server/2)*305;return <g key={server} opacity={server===0?1:.55}><rect x={x} y={y} width="850" height="265" rx="20" fill="white" stroke="#cbd7e3" strokeWidth="3"/><text x={x+25} y={y+38} fontSize="24" fontWeight="bold" fill={dark}>服务器 {server}</text>{Array.from({length:8},(_,i)=><GpuCard key={i} x={x+28+(i%4)*203} y={y+60+Math.floor(i/4)*95} width={180} height={75} id={i} status=""/>)}</g>}):<g>
    <text x="960" y="208" textAnchor="middle" fontSize="25" fill={muted}>一台服务器 · 八张卡（本例通信组）</text>
    {Array.from({length:8},(_,i)=>{const x=110+(i%4)*450,y=270+Math.floor(i/4)*320;return <g key={i}><GpuCard x={x} y={y} width={350} height={185} id={i} status={i===0?'发送方':i===1?'接收方':''} accent={i<2?teal:'#d8e1eb'}>{s.id==='group'&&i<2&&[3,6].map((v,k)=><g key={k}><rect x={x+52+k*126} y={y+77} width="110" height="60" rx="10" fill="#f5f7fb" stroke={k?orange:teal}/><text x={x+107+k*126} y={y+120} fontSize="34" textAnchor="middle" fontWeight="bold" fill={k?orange:teal}>{v}</text></g>)}</GpuCard></g>})}
    {s.id==='group'&&<g><path d="M470 363 L540 363" stroke={teal} strokeWidth="5"/><path d="M540 363l-13 -10v20z" fill={teal}/><text x="505" y="340" textAnchor="middle" fontSize="18" fill={teal}>消息</text></g>}
   </g>}
  </svg>:refs?<div style={{position:'absolute',top:220,left:90,right:90,fontSize:27,lineHeight:1.7}}>
   <div style={{background:'white',padding:30,borderRadius:20,borderLeft:`6px solid ${teal}`}}><b>论文 · Huang 等，NeurIPS 2019</b><br/>GPipe: Efficient Training of Giant Neural Networks<br/>using Pipeline Parallelism · §2.2–2.3</div>
   <div style={{background:'white',padding:30,marginTop:28,borderRadius:20,borderLeft:`6px solid ${orange}`}}><b>代码 · Megatron-LM core_v0.16.1</b><br/><span style={{fontSize:22}}>commit 55ac7082517c3878ae653c07c09c534b8aed49f6</span><br/><span style={{fontSize:22}}>megatron/core/pipeline_parallel/p2p_communication.py</span><br/>send_forward · recv_forward · isend / irecv</div>
  </div>:<svg width="1920" height="1080">
   <text x="500" y="250" textAnchor="middle" fontSize="27" fill={teal}>{pipeline?'前一阶段 · 前向计算':'发送方 · rank 0'}</text><text x="1420" y="250" textAnchor="middle" fontSize="27" fill={teal}>{pipeline?'后一阶段 · 前向计算':'接收方 · rank 1'}</text>
   <GpuCard x={240} y={290} width={520} height={380} id={0} status={pipeline?'阶段一':'准备发送'} accent={teal}>
    <text x="500" y="398" textAnchor="middle" fontSize="25" fill={muted}>{pipeline?'前向输出：激活（示意）':'发送缓冲区'}</text>
    {[3,6].map((v,i)=><g key={i}><rect x={340+i*165} y="435" width="150" height="105" rx="14" fill="#f5f7fb" stroke={i?orange:teal} strokeWidth="3"/><text x={415+i*165} y="507" textAnchor="middle" fontSize="54" fontWeight="800" fill={i?orange:teal}>{v}</text></g>)}
   </GpuCard>
   <GpuCard x={1160} y={290} width={520} height={380} id={1} status={complete?'已接收':'等待接收'} accent={teal}>
    <text x="1420" y="398" textAnchor="middle" fontSize="25" fill={muted}>接收缓冲区</text>
    {[3,6].map((v,i)=>{const done=complete||(s.id==='transfer'&&p>=(i===0?.58:.86));return <g key={i}><rect x={1260+i*165} y="435" width="150" height="105" rx="14" fill={done?(i?orange:teal)+'18':'#f5f7fb'} stroke={done?(i?orange:teal):'#cbd7e3'} strokeWidth="3" strokeDasharray={done?'':'9 6'}/><text x={1335+i*165} y="507" textAnchor="middle" fontSize="54" fontWeight="800" fill={done?(i?orange:teal):'#b2bfca'}>{done?v:'?'}</text></g>})}
   </GpuCard>
   <path d="M775 475 L1140 475" stroke="#9ab2c1" strokeWidth="4"/><path d="M1140 475l-16 -10v20z" fill="#9ab2c1"/><text x="960" y="430" textAnchor="middle" fill={teal} fontSize="24">Send → Recv</text>
   {s.id==='transfer'&&[3,6].map((v,i)=>{const q=clamp((p-i*.28)/.58);if(q<=0||q>=1)return null;const x=415+i*165+(1335-415)*ease(q);return <g key={i}><rect x={x-62} y="447" width="124" height="80" rx="13" fill="white" stroke={i?orange:teal} strokeWidth="4"/><text x={x} y="503" textAnchor="middle" fontSize="42" fontWeight="800" fill={i?orange:teal}>{v}</text></g>})}
   <text x="960" y="760" textAnchor="middle" fontSize="24" fill={muted}>{pipeline?'示意：后一阶段收到激活后继续计算':'接收完成后可使用；发送方的源数据保留'}</text>
  </svg>}
  <div style={{position:'absolute',top:864,width:'100%',textAlign:'center',fontSize:18,color:muted}}>逻辑通信示意 · 局部放大 · 传输动画不代表实际速度或物理路径</div>
  <div style={{position:'absolute',top:919,width:'100%',textAlign:'center',fontSize:32,fontWeight:600}}>{caption}</div>
  <div style={{position:'absolute',bottom:18,left:65,fontSize:16,color:muted}}>依据：GPipe, NeurIPS 2019 · Megatron-LM 55ac708 · p2p_communication.py</div>
  {t.silent&&<div style={{position:'absolute',top:148,right:65,color:orange,fontSize:20}}>无声预览 · 字幕时间为估算</div>}
  <div style={{position:'absolute',bottom:0,left:0,width:`${f/t.frames*100}%`,height:5,background:teal}}/>
 </AbsoluteFill>;
}
export const SendRecv=()=> <AbsoluteFill><Canvas/>{!t.silent&&t.scenes.map(s=><Sequence key={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-SendRecv-v1/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
