import React from 'react';
import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig,interpolate} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import tl from '../../content/E02/allreduce-timeline.json';
const ink='#142b37',muted='#6c7a80',teal='#087f79',orange='#d66a32';
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const ease=(x:number)=>x*x*(3-2*x);
const xy=(i:number)=>({x:100+(i%4)*440,y:i<4?255:680});
const termX=(i:number)=>480+i*105;
function Animation(){
 const f=useCurrentFrame();const {fps}=useVideoConfig();
 const scene=tl.scenes.find(s=>f>=s.from&&f<s.from+s.frames)??tl.scenes[4];
 const idx=tl.scenes.indexOf(scene),local=f-scene.from,sec=local/fps;
 const cap=scene.captions.find(c=>sec*1000>=c.startMs&&sec*1000<c.endMs);
 const phase=idx===0?0:idx<4?1:2;
 const sumCaps=tl.scenes[2].captions;
 const reached=sumCaps.filter(c=>sec*1000>=c.startMs).length;
 const sumStep=idx<2?0:idx>2?8:reached>0?Math.min(8,reached+1):0;
 const sumReady=idx>2||(idx===2&&sec*1000>=sumCaps[7].startMs);
 const receive=(i:number)=>idx>=4?1:idx===3?interpolate(sec,[1+i*.45,2+i*.45],[0,1],clamp):0;
 return <AbsoluteFill style={{background:'#f5f3ed',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}>
  <AbsoluteFill style={{backgroundImage:'radial-gradient(#b5beb7 1px, transparent 1px)',backgroundSize:'28px 28px',opacity:.23}}/>
  <div style={{position:'absolute',left:100,top:53,fontSize:22,letterSpacing:4,color:teal}}>GPU 通信 / 01</div>
  <div style={{position:'absolute',left:96,top:92,fontSize:65,fontWeight:800,letterSpacing:-2}}>All-Reduce <span style={{fontSize:40,fontWeight:500,color:muted,marginLeft:18}}>各卡求和，结果共享</span></div>
  <div style={{position:'absolute',right:100,top:48,display:'flex',gap:10}}>{[0,1,2,3].map(s=><div key={s} style={{padding:'8px 12px',border:`1px solid ${s===0?teal:'#c9cfca'}`,borderRadius:8,background:s===0?'#e1efea':'transparent',opacity:s===0?1:.5}}><div style={{fontSize:14,marginBottom:5}}>服务器 {s}</div><div style={{display:'grid',gridTemplateColumns:'repeat(4, 8px)',gap:3}}>{Array.from({length:8},(_,j)=><span key={j} style={{width:8,height:7,background:s===0?teal:'#a7b1ad'}}/>)}</div></div>)}</div>
  <div style={{position:'absolute',left:100,top:190,display:'flex',gap:16,alignItems:'center'}}>{['01 通信前','02 汇总过程','03 通信后'].map((t,i)=><div key={t} style={{fontSize:25,padding:'9px 22px',borderRadius:30,background:phase===i?ink:'#e5e7e1',color:phase===i?'white':muted}}>{t}</div>)}<span style={{marginLeft:30,fontSize:22,color:muted}}>当前组：服务器 0 · GPU 0–7</span></div>
  {Array.from({length:8},(_,i)=>{const p=xy(i),r=receive(i),arrived=r>=1;return <div key={i} style={{position:'absolute',left:p.x,top:p.y,width:400,height:174,borderRadius:16,border:`2px solid ${arrived?teal:'#ccd3cb'}`,background:arrived?'#eff8f2':'#fffefa',boxShadow:'0 5px 0 #142b3707',padding:'18px 22px',boxSizing:'border-box'}}>
   <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><span style={{fontSize:23,fontWeight:700}}>GPU {i}</span><span style={{fontSize:16,color:arrived?teal:muted}}>{arrived?'已收到结果':'本地数据'}</span></div>
   <div style={{display:'flex',alignItems:'center',marginTop:13,gap:25}}><div style={{width:110}}><div style={{fontSize:17,color:muted}}>原始输入</div><div style={{fontSize:52,fontWeight:700,lineHeight:1.2}}>{i+1}</div></div><div style={{height:60,width:1,background:'#d9dfd6'}}/><div><div style={{fontSize:17,color:arrived?teal:muted}}>接收结果</div><div style={{fontSize:52,fontWeight:800,lineHeight:1.2,color:arrived?teal:'#bac3bc'}}>{arrived?'36':'—'}</div></div></div>
  </div>})}
  <div style={{position:'absolute',left:100,top:452,width:1720,height:198,border:'2px dashed #a7b9b2',borderRadius:14,background:'#eef0e8'}}>
   <div style={{position:'absolute',top:13,left:23,fontSize:19,color:muted}}>数学关系演示 · 不代表实际网络路径或中心节点</div>
   <div style={{position:'absolute',top:72,left:24,fontSize:29,color:teal,fontWeight:700}}>{idx===0?'目标':'SUM'}</div>
   {idx===0?<div style={{position:'absolute',top:70,left:360,fontSize:40,fontWeight:600}}>把 8 个输入相加，让 8 张卡都拿到结果</div>:null}
  </div>
  {idx>=1?Array.from({length:8},(_,i)=>{
   const t=idx===1?interpolate(sec,[1+i*.65,1.8+i*.65],[0,1],clamp):1;
   const active=idx===2&&sumStep>=i+1;
   return <React.Fragment key={i}>
    <div style={{position:'absolute',left:termX(i)-33,top:517,width:66,height:64,borderRadius:10,border:`2px solid ${active?orange:'#b4c9bf'}`,background:active?'#fff0dd':'#f9fcf7',opacity:t>=1?1:.18,display:'flex',alignItems:'center',justifyContent:'center',fontSize:40,fontWeight:700,color:active?orange:ink}}>{i+1}</div>
    <div style={{position:'absolute',left:termX(i)-36,top:591,fontSize:15,color:muted}}>来自 GPU {i}</div>
    {i<7?<div style={{position:'absolute',left:termX(i)+44,top:525,fontSize:33,color:'#6a867b'}}>+</div>:null}
   </React.Fragment>;
  }):null}
  {sumReady?<div style={{position:'absolute',left:1325,top:503,fontSize:76,color:teal,fontWeight:800}}>= 36</div>:idx===2&&sumStep>0?<div style={{position:'absolute',left:1350,top:505,color:orange}}><div style={{fontSize:17}}>当前小计</div><div style={{fontSize:58,fontWeight:800}}>{sumStep*(sumStep+1)/2}</div></div>:null}
  <svg width={1920} height={1080} style={{position:'absolute',inset:0,pointerEvents:'none'}}>
   {Array.from({length:8},(_,i)=>{
    const p=xy(i);const start={x:p.x+80,y:i<4?p.y+174:p.y};const end={x:termX(i),y:i<4?517:581};
    const t=idx===1?interpolate(sec,[1+i*.65,1.8+i*.65],[0,1],clamp):-1;
    const r=receive(i);const dest={x:p.x+280,y:i<4?p.y+174:p.y};
    return <g key={i}>
     {t>0&&t<1?<><path d={`M ${start.x} ${start.y} L ${end.x} ${end.y}`} stroke={teal} strokeWidth={2} strokeDasharray="6 6" opacity={.5}/><rect x={start.x+(end.x-start.x)*ease(t)-28} y={start.y+(end.y-start.y)*ease(t)-25} width={56} height={50} rx={10} fill={teal}/><text x={start.x+(end.x-start.x)*ease(t)} y={start.y+(end.y-start.y)*ease(t)+11} textAnchor="middle" fill="white" fontSize={32} fontWeight={700}>{i+1}</text></>:null}
     {idx===3&&r>0&&r<1?<><path d={`M 1450 550 Q ${dest.x} 550 ${dest.x} ${dest.y}`} fill="none" stroke={teal} strokeWidth={2} strokeDasharray="6 6" opacity={.35}/><rect x={1450+(dest.x-1450)*ease(r)-35} y={550+(dest.y-550)*ease(r)-26} width={70} height={52} rx={10} fill={teal}/><text x={1450+(dest.x-1450)*ease(r)} y={550+(dest.y-550)*ease(r)+12} fill="white" textAnchor="middle" fontSize={32} fontWeight={800}>36</text></>:null}
    </g>;
   })}
  </svg>
  <div style={{position:'absolute',left:100,top:880,fontSize:23,color:muted}}>{idx>=4?'8 份不同输入 → 8 份相同结果':'所有输入均保留 · 本例只求和，不取平均'}</div>
  <div style={{position:'absolute',left:180,right:180,bottom:64,height:64,display:'flex',justifyContent:'center',alignItems:'center'}}>{cap?<div style={{padding:'12px 28px',background:ink,color:'white',fontSize:34,borderRadius:10,textAlign:'center'}}>{cap.text}</div>:null}</div>
  <div style={{position:'absolute',bottom:0,left:0,height:5,width:`${f/tl.frames*100}%`,background:teal}}/>
 </AbsoluteFill>;
}
export const AllReduceSample=()=> <AbsoluteFill><Animation/>{tl.scenes.map(s=><Sequence key={s.id} name={s.id} from={s.from+15} durationInFrames={s.frames-15}><OptionalAudio file={`generated/E02-AllReduce/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
