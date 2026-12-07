import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import {H100OverviewV7} from './H100OverviewV7';
import timeline from '../../content/E02/h100-lesson-v1-timeline.json';
const teal='#087f80',orange='#c65f32',purple='#7358ad',red='#b94d5b',ink='#203347';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));const smooth=(n:number)=>{const x=clamp(n);return x*x*(3-2*x)};
type Point={x:number;y:number};
function pathPoint(points:Point[],p:number){const steps=points.length-1,k=Math.min(steps-1,Math.floor(clamp(p)*steps)),q=smooth(clamp(p)*steps-k);return {x:points[k].x+(points[k+1].x-points[k].x)*q,y:points[k].y+(points[k+1].y-points[k].y)*q};}
function Data({label,color,point}:{label:string;color:string;point:Point}){return <g transform={`translate(${point.x},${point.y})`}><rect x="-78" y="-26" width="156" height="52" rx="12" fill="white" stroke={color} strokeWidth="4"/><text textAnchor="middle" y="8" fontSize="23" fontWeight="800" fill={color}>{label}</text></g>}
function Overlay(){
 const f=useCurrentFrame(),{fps}=useVideoConfig(),s=timeline.scenes.find(x=>f>=x.from&&f<x.from+x.frames)??timeline.scenes[timeline.scenes.length-1];
 const caption=s.captions.find(c=>(f-s.from)*1000/fps>=c.startMs&&(f-s.from)*1000/fps<c.endMs)?.text;
 const eachHbm=(c:string)=>Array.from({length:5},(_,i)=>({x:169,y:340+i*79,w:157,h:76,c}));
 const highlights:Record<string,Array<{x:number;y:number;w:number;h:number;c:string}>>={board:[{x:140,y:269,w:1131,h:49,c:orange},{x:141,y:765,w:1129,h:52,c:orange}],hbm:eachHbm(teal),sm:[{x:366,y:393,w:865,h:157,c:'#3976aa'}],cores:[{x:1339,y:298,w:428,h:303,c:teal}],cache:[{x:367,y:559,w:864,h:153,c:purple}],network:[{x:473,y:763,w:801,h:56,c:'#3976aa'},{x:1316,y:669,w:491,h:180,c:'#3976aa'}],forward:eachHbm(teal),backward:eachHbm(purple),update:eachHbm(orange)};
 const active=timeline.events.find(e=>f>=e.start&&f<e.end),p=active?clamp((f-active.start)/(active.end-active.start)):0;
 const hbm={x:247,y:490},l2={x:575,y:638},sm={x:1043,y:485};
 const inPath=[hbm,l2,sm],outPath=[sm,l2,hbm];
 const cards=active?.kind==='read'?[{label:'输入',color:teal,pt:pathPoint(inPath,p)},{label:'参数',color:orange,pt:{...pathPoint(inPath,clamp(p-.08)),y:pathPoint(inPath,clamp(p-.08)).y+57}}]:active?.kind==='activation'?[{label:'激活',color:purple,pt:pathPoint(outPath,p)}]:active?.kind==='activationRead'?[{label:'激活',color:purple,pt:pathPoint(inPath,p)},{label:'上游梯度',color:red,pt:pathPoint([{x:1280,y:490},sm],p)}]:active?.kind==='grad'?[{label:'参数梯度',color:red,pt:pathPoint(outPath,p)}]:active?.kind==='update'?[{label:p<.5?'梯度 / 状态':'更新后参数',color:orange,pt:p<.5?pathPoint(inPath,p*2):pathPoint(outPath,(p-.5)*2)},...(p<.5?[{label:'参数',color:teal,pt:{...pathPoint(inPath,p*2),y:pathPoint(inPath,p*2).y+57}}]:[])]:[];
 return <AbsoluteFill>
  {s.id==='refs'?<div style={{position:'absolute',inset:0,background:'#f7f9fc',fontFamily:'Microsoft YaHei, sans-serif',color:ink,padding:'80px 110px'}}><h1 style={{fontSize:44,margin:'0 0 45px'}}>参考资料与演示边界</h1><div style={{background:'white',borderLeft:'6px solid #087f80',borderRadius:18,padding:32,fontSize:27,lineHeight:1.7}}><b>NVIDIA · H100 Tensor Core GPU Architecture</b><br/>Hopper Architecture In-Depth · H100 SXM5 80 GB 配置</div><div style={{background:'white',borderLeft:'6px solid #c65f32',borderRadius:18,padding:32,marginTop:25,fontSize:25,lineHeight:1.7}}><b>训练参考 · GPipe，NeurIPS 2019</b><br/>Megatron-LM commit 55ac7082517c3878ae653c07c09c534b8aed49f6<br/><span style={{fontSize:20}}>megatron/core/pipeline_parallel/p2p_communication.py</span></div><p style={{fontSize:23,color:'#718595'}}>图示为逻辑关系，数据位置和通信路径因训练方案及系统拓扑而异。</p></div>:<>
   <H100OverviewV7/>
   <div style={{position:'absolute',left:1265,top:63,background:'#e1eef6',borderRadius:18,padding:'8px 20px',color:'#245779',fontFamily:'Microsoft YaHei, sans-serif',fontSize:20,fontWeight:700}}>{s.title}</div>
   <svg width="1920" height="1080" style={{position:'absolute',inset:0}}>
    {(highlights[s.id]??[]).map((h,i)=><rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} rx="14" fill="none" stroke={h.c} strokeWidth={4+2*Math.sin(f/fps*3)**2} opacity=".85"/>)}
    {cards.map((d,i)=><Data key={i} label={d.label} color={d.color} point={d.pt}/>)}
    {active&&<text x="948" y="735" textAnchor="middle" fontSize="19" fontWeight="700" fill={active.kind==='grad'?red:teal}>{active.kind==='read'?'输入 + 参数 → 计算':active.kind==='activation'?'激活 → 保存':active.kind==='activationRead'?'激活 + 上游梯度 → 计算':active.kind==='grad'?'参数梯度 → 显存':'梯度 + 状态 → 更新参数'}</text>}
   </svg>
  </>}
  <div style={{position:'absolute',left:0,right:0,bottom:0,height:112,background:'rgba(247,249,252,.96)',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}><div style={{textAlign:'center',fontSize:30,fontWeight:700,paddingTop:18}}>{caption}</div><div style={{position:'absolute',left:70,bottom:12,fontSize:15,color:'#748698'}}>数据位置和路径为教学示意 · H100 SXM5 80 GB</div><div style={{position:'absolute',bottom:0,left:0,width:`${f/timeline.frames*100}%`,height:5,background:'#009c9b'}}/></div>
 </AbsoluteFill>;
}
export const H100Lesson=()=> <AbsoluteFill><Overlay/>{timeline.scenes.map(s=><Sequence key={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-H100-Lesson-v1/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
