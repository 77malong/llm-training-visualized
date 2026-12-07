import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import {GpuCard} from '../components/GpuCard';
import {H100OverviewV8} from './H100OverviewV8';
import timeline from '../../content/E02/h100-lesson-v3-timeline.json';

const ink='#203347',teal='#087f80',orange='#c65f32',purple='#7358ad',red='#b94d5b',blue='#326c9c';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)};
type Box={x:number;y:number;w:number;h:number};
type Focus={label:string;boxes:Box[]};
const box=(x:number,y:number,w:number,h:number):Box=>({x,y,w,h});
const P:Record<string,Focus>={
 power:{label:'供电电路',boxes:[box(139,267,1135,55)]},sxm:{label:'SXM 与底板',boxes:[box(137,762,330,59),box(1316,669,491,180)]},interfaces:{label:'底板连接',boxes:[box(470,762,806,59),box(1316,669,491,180)]},
 hbm:{label:'HBM 显存',boxes:Array.from({length:5},(_,i)=>box(168,339+i*79,158,78))},chip:{label:'GPU 芯片',boxes:[box(345,338,908,405)]},sm:{label:'SM 计算单元',boxes:[box(365,393,868,159)]},
 smdetail:{label:'一个 SM',boxes:[box(1316,207,491,452)]},tensor:{label:'Tensor Core',boxes:[box(1341,301,207,143)]},cuda:{label:'CUDA Core',boxes:[box(1556,301,207,143)]},storage:{label:'寄存器与共享内存',boxes:[box(1341,456,422,144)]},
 l2:{label:'L2 缓存',boxes:[box(366,559,417,152)]},controller:{label:'显存控制器',boxes:[box(790,559,442,152)]},memhier:{label:'缓存与显存控制器',boxes:[box(366,559,866,152)]},
 links:{label:'服务器底板连接',boxes:[box(470,762,806,59),box(1316,669,491,180)]},nvlink:{label:'NVLink',boxes:[box(472,763,392,56),box(1439,720,342,51)]},pcie:{label:'PCIe',boxes:[box(871,763,404,56),box(1439,773,341,51)]},nic:{label:'网卡与网络',boxes:[box(1548,773,223,52)]}
};
function focusAt(id:string,frame:number):{focus:Focus;alpha:number}|null{
 const s=timeline.scenes.find(v=>v.id===id);if(!s)return null;
 const spec:Record<string,Array<[string,string]>>={board:[['','power'],['H100 SXM','sxm'],['NVLink 和 PCIe','interfaces']],hbm:[['','hbm']],sm:[['','chip'],['芯片里有','sm']],cores:[['','smdetail'],['Tensor Core','tensor'],['CUDA Core','cuda'],['计算时用到','storage']],cache:[['','l2'],['显存控制器','controller'],['实际一次','memhier']],network:[['','links'],['NVLink','nvlink'],['PCIe','pcie'],['跨服务器','nic'],['具体走','links']]};
 const list=spec[id];if(!list)return null;let key=list[0][1],previous=key,since=s.from;
 for(const [needle,k] of list.slice(1)){const c=s.captions.find(x=>x.text.includes(needle));if(!c)throw new Error(`Missing focus cue ${id}: ${needle}`);const start=s.from+Math.round(c.startMs*30/1000);if(frame>=start){previous=key;key=k;since=start;}}
 const target=P[key],prior=P[previous],progress=smooth((frame-since)/10);
 const boxes=prior.boxes.length===target.boxes.length?target.boxes.map((b,i)=>{const a=prior.boxes[i];return box(a.x+(b.x-a.x)*progress,a.y+(b.y-a.y)*progress,a.w+(b.w-a.w)*progress,a.h+(b.h-a.h)*progress)}):target.boxes;
 return {focus:{label:target.label,boxes},alpha:Math.min(smooth((frame-s.from)/10),smooth((s.from+s.frames-frame)/10))};
}
const event=(kind:string)=>{const e=timeline.events.find(x=>x.kind===kind);if(!e)throw new Error('missing event '+kind);return e;};
const state=(kind:string,f:number)=>{const e=event(kind);return {active:f>=e.start&&f<e.end,done:f>=e.end,p:smooth((f-e.start)/(e.end-e.start))};};
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
function Chip({x,y,label,color,width=174}:{x:number;y:number;label:string;color:string;width?:number}){return <g transform={`translate(${x},${y})`}><rect x={-width/2} y="-25" width={width} height="50" rx="10" fill="white" stroke={color} strokeWidth="3"/><text textAnchor="middle" y="8" fill={color} fontWeight="800" fontSize="21">{label}</text></g>;}
function Flow({frame,scene}:{frame:number;scene:string}){
 const rd=state('read',frame),out=state('output',frame),dy=state('dy',frame),dwr=state('dwRead',frame),dww=state('dwWrite',frame),dxc=state('dxCalc',frame),dxs=state('dxSend',frame),up=state('update',frame);
 const isF=scene==='forward',isB=scene==='backward',isU=scene==='update';
 const hasY=isB||isU||(isF&&out.p>=.55);const hasDW=isU||(isB&&dww.done);
 const arrow='#9aafbe';
 const moving=rd.active&&isF?[{label:'输入 X',color:teal,x:mix(350,930,rd.p),y:mix(356,438,rd.p)},{label:'参数 W',color:orange,x:mix(350,930,rd.p),y:mix(432,497,rd.p)}]:
 out.active&&isF?[{label:'输出 Y',color:purple,x:out.p<.55?mix(930,350,out.p/.55):mix(350,1500,(out.p-.55)/.45),y:out.p<.55?mix(460,508,out.p/.55):mix(508,410,(out.p-.55)/.45)}]:
 dy.active&&isB?[{label:'传回的梯度 dY',color:red,x:mix(1500,930,dy.p),y:mix(410,438,dy.p)}]:
 dwr.active&&isB?[{label:'输入 X',color:teal,x:mix(350,930,dwr.p),y:mix(356,488,dwr.p)}]:
 dww.active&&isB?[{label:'参数梯度 dW',color:red,x:mix(930,350,dww.p),y:mix(460,584,dww.p)}]:
 dxc.active&&isB?[{label:'参数 W',color:orange,x:mix(350,930,dxc.p),y:mix(432,488,dxc.p)}]:
 dxs.active&&isB?[{label:'输入梯度 dX',color:blue,x:mix(930,1500,dxs.p),y:mix(460,600,dxs.p)}]:
 up.active&&isU?[{label:up.p<.5?'参数 / 梯度':'更新后参数',color:orange,x:up.p<.5?mix(350,930,up.p*2):mix(930,350,(up.p-.5)*2),y:up.p<.5?mix(430,460,up.p*2):mix(460,430,(up.p-.5)*2)}]:[];
 const formula=isF?'Y = X · W':isU?'优化器：参数 + 梯度 + 状态':dxc.active||dxs.active||dxs.done?'dX = dY · Wᵀ':dwr.active||dww.active||dww.done?'dW = Xᵀ · dY':'后续计算传回 dY';
 return <AbsoluteFill style={{background:'#f7f9fc',fontFamily:'Microsoft YaHei, sans-serif'}}><svg width="1920" height="1080" viewBox="0 0 1920 1080">
  <text x="90" y="70" fontSize="40" fontWeight="800" fill={ink}>H100 SXM5 · 数据怎样参与计算</text><text x="90" y="105" fontSize="19" fill="#627a8e">一个线性层的简化示例 · 不表示唯一物理访问路径</text>
  <GpuCard x={80} y={135} width={1760} height={822} id="0" status="局部计算示意" accent="#ccd9e4">
   <rect x="125" y="214" width="448" height="562" rx="22" fill="#ddf4ee" stroke="#8acbc0" strokeWidth="2"/>
   <text x="160" y="264" fontSize="29" fontWeight="800" fill="#176d65">HBM 显存</text><text x="160" y="300" fontSize="18" fill="#527d77">训练时可保存的数据</text>
   <rect x="160" y="326" width="378" height="60" rx="12" fill="#f8fffd"/><text x="182" y="365" fontSize="22" fill={teal} fontWeight="700">输入激活 X　·　保留供反向使用</text>
   <rect x="160" y="402" width="378" height="60" rx="12" fill="#fffaf6"/><text x="182" y="441" fontSize="22" fill={orange} fontWeight="700">参数 W {isU&&up.done?'· 已更新':''}</text>
   <rect x="160" y="478" width="378" height="60" rx="12" fill={hasY?'#faf7ff':'#e9f4f0'} stroke={hasY?purple:'#c4dcd4'} strokeDasharray={hasY?undefined:'7 6'}/><text x="182" y="517" fontSize="22" fill={hasY?purple:'#90ada4'} fontWeight="700">输出激活 Y {hasY?'· 可供后续层读取':'· 等待计算'}</text>
   <rect x="160" y="554" width="378" height="60" rx="12" fill={hasDW?'#fff8f9':'#e9f4f0'} stroke={hasDW?red:'#c4dcd4'} strokeDasharray={hasDW?undefined:'7 6'}/><text x="182" y="593" fontSize="22" fill={hasDW?red:'#90ada4'} fontWeight="700">参数梯度 dW {hasDW?'· 已写回':'· 等待反向'}</text>
   {isU&&<><rect x="160" y="630" width="378" height="60" rx="12" fill="#fffaf6"/><text x="182" y="669" fontSize="22" fill={orange} fontWeight="700">优化器状态 · 本例放在显存</text></>}
   <text x="160" y="725" fontSize="17" fill="#567d75">X 保留：本例线性层的反向需要它</text>
   <rect x="650" y="230" width="560" height="530" rx="23" fill="#e8f1fb" stroke="#a9c6e2" strokeWidth="2"/><text x="686" y="278" fontSize="28" fontWeight="800" fill="#285d86">GPU 芯片 / SM</text><text x="686" y="313" fontSize="18" fill="#628098">数据经过缓存等存储层次后参与计算</text>
   <rect x="700" y="360" width="460" height="215" rx="20" fill="white" stroke="#b8cfe5" strokeWidth="2"/><text x="930" y="410" textAnchor="middle" fontSize="23" fontWeight="700" fill="#40617e">{isF?'前向计算':isB?'反向计算':'优化器计算'}</text><text x="930" y="548" textAnchor="middle" fontSize="24" fontWeight="800" fill={isB?red:teal}>{formula}</text>
   <text x="930" y="670" textAnchor="middle" fontSize="18" fill="#628098">图为逻辑演示，不表示每次访问都走同一条路</text>
   <rect x="1280" y="230" width="494" height="530" rx="23" fill="#f4f5fa" stroke="#ccd6e2" strokeWidth="2"/><text x="1315" y="278" fontSize="28" fontWeight="800" fill={ink}>模型中的其他层</text><text x="1315" y="313" fontSize="18" fill="#6e8294">这里表示计算关系，不代表物理位置</text>
   <rect x="1325" y="355" width="405" height="104" rx="14" fill="white" stroke="#d3dce7"/><text x="1527" y="394" textAnchor="middle" fontSize="22" fontWeight="700" fill={purple}>后续层 → loss → dY</text><text x="1527" y="428" textAnchor="middle" fontSize="17" fill="#718698">前向接收 Y，反向传回 dY</text>
   <rect x="1325" y="545" width="405" height="104" rx="14" fill="white" stroke="#d3dce7"/><text x="1527" y="584" textAnchor="middle" fontSize="22" fontWeight="700" fill={blue}>前一层</text><text x="1527" y="618" textAnchor="middle" fontSize="17" fill="#718698">{(isB||isU)&&dxs.done?'已收到输入梯度 dX':'等待输入梯度 dX'}</text>
   <path d="M575 470 L642 470 M1210 470 L1272 470" stroke={arrow} strokeWidth="4" strokeDasharray="8 8"/>
   {isB&&dy.done&&!dxs.done&&<Chip x={930} y={445} label="传回梯度 dY" color={red} width={208}/>}
   {moving.map((m,i)=><Chip key={i} x={m.x} y={m.y} label={m.label} color={m.color} width={m.label.length>7?208:174}/>)}
   <text x="125" y="862" fontSize="19" fill="#698091">{isF?'输入 X 保留在显存；输出 Y 继续供后续层使用':isB?'dY：传回的梯度　dW：参数梯度　dX：传给前一层的梯度':'本例更新前完成必要同步；其他方案可能分片或使用不同存储'}</text>
  </GpuCard>
 </svg></AbsoluteFill>;
}
function Overlay(){
 const f=useCurrentFrame(),{fps}=useVideoConfig(),s=timeline.scenes.find(x=>f>=x.from&&f<x.from+x.frames)??timeline.scenes[timeline.scenes.length-1];
 const caption=s.captions.find(c=>(f-s.from)*1000/fps>=c.startMs&&(f-s.from)*1000/fps<c.endMs)?.text;
 const focus=focusAt(s.id,f),flow=['forward','backward','update'].includes(s.id);
 return <AbsoluteFill>
  {s.id==='refs'?<div style={{position:'absolute',inset:0,background:'#f7f9fc',fontFamily:'Microsoft YaHei, sans-serif',color:ink,padding:'80px 110px'}}><h1 style={{fontSize:44,margin:'0 0 45px'}}>参考资料与演示边界</h1><div style={{background:'white',borderLeft:'6px solid #087f80',borderRadius:18,padding:32,fontSize:25,lineHeight:1.7}}><b>硬件配置 · NVIDIA H100 Tensor Core GPU Architecture</b><br/>H100 SXM5 80 GB · 官方架构白皮书 / Hopper Tuning Guide</div><div style={{background:'white',borderLeft:'6px solid #c65f32',borderRadius:18,padding:32,marginTop:25,fontSize:25,lineHeight:1.7}}><b>反向计算 · PyTorch Extending: LinearFunction</b><br/>输入梯度、参数梯度与保存的张量</div><div style={{background:'white',borderLeft:'6px solid #7358ad',borderRadius:18,padding:32,marginTop:25,fontSize:23}}>训练流程参考 · PyTorch Distributed，VLDB 2020</div><p style={{fontSize:21,color:'#718595'}}>图示为简化关系，数据位置和通信路径因训练方案及系统拓扑而异。</p></div>:flow?<Flow frame={f} scene={s.id}/>:<>
   <H100OverviewV8/><div style={{position:'absolute',left:1265,top:63,background:'#e1eef6',borderRadius:18,padding:'8px 20px',color:'#245779',fontFamily:'Microsoft YaHei, sans-serif',fontSize:20,fontWeight:700}}>{focus?focus.focus.label:s.title}</div>
   {focus&&<svg width="1920" height="1080" style={{position:'absolute',inset:0}}><defs><mask id="focus-hole-v3"><rect width="1920" height="1080" fill="white"/>{focus.focus.boxes.map((b,i)=><rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx="12" fill="black"/>)}</mask></defs><rect x="80" y="135" width="1760" height="822" fill="#293e51" opacity={.32*focus.alpha} mask="url(#focus-hole-v3)"/></svg>}
  </>}
  <div style={{position:'absolute',left:0,right:0,bottom:0,height:112,background:'rgba(247,249,252,.96)',fontFamily:'Microsoft YaHei, sans-serif',color:ink}}><div style={{textAlign:'center',fontSize:30,fontWeight:700,paddingTop:18}}>{caption}</div><div style={{position:'absolute',left:70,bottom:12,fontSize:15,color:'#748698'}}>图形、数据位置与路径为教学示意 · H100 SXM5 80 GB</div><div style={{position:'absolute',bottom:0,left:0,width:`${f/timeline.frames*100}%`,height:5,background:'#009c9b'}}/></div>
 </AbsoluteFill>;
}
export const H100LessonV3=()=> <AbsoluteFill><Overlay/>{timeline.scenes.map(s=><Sequence key={s.id} from={s.from+6} durationInFrames={s.frames-6}><OptionalAudio file={`generated/E02-H100-Lesson-v3/${s.id}.mp3`}/></Sequence>)}</AbsoluteFill>;
