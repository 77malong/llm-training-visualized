import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GpuCard} from '../components/GpuCard';
const ink='#203347',muted='#627a8e',teal='#087f80',blue='#326c9c',orange='#c65f32';
type State={active:boolean;done:boolean;p:number};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const progress=(s:State)=>s.done?1:s.p;
type Point=[number,number];
function position(points:Point[],p:number):Point {const lengths=points.slice(1).map((v,i)=>Math.hypot(v[0]-points[i][0],v[1]-points[i][1]));let distance=lengths.reduce((a,b)=>a+b,0)*clamp(p);for(let i=0;i<lengths.length;i++){if(distance<=lengths[i]||i===lengths.length-1){const t=Math.min(1,distance/lengths[i]);return [points[i][0]+(points[i+1][0]-points[i][0])*t,points[i][1]+(points[i+1][1]-points[i][1])*t]}distance-=lengths[i]}return points[points.length-1]}
const poly=(p:Point[])=>p.map(v=>v.join(',')).join(' ');
const Packet=({points,p,label='数据'}:{points:Point[];p:number;label?:string})=>{const [x,y]=position(points,p);return <g><rect x={x-38} y={y-19} width="76" height="38" rx="12" fill="#fff" stroke={orange} strokeWidth="3"/><text x={x} y={y+7} textAnchor="middle" fontSize="18" fontWeight="800" fill={orange}>{label}</text></g>};
const Text=({x,y,children,color=ink,size=22}:{x:number;y:number;children:React.ReactNode;color?:string;size?:number})=><text x={x} y={y} textAnchor="middle" fill={color} fontSize={size} fontWeight="700">{children}</text>;
const Frame=({title,subtitle,children}:{title:string;subtitle:string;children:React.ReactNode})=><AbsoluteFill style={{background:'#f7f9fc',fontFamily:'Microsoft YaHei, sans-serif'}}><svg width="1920" height="1080" viewBox="0 0 1920 1080"><text x="90" y="72" fontSize="40" fontWeight="800" fill={ink}>{title}</text><text x="90" y="110" fontSize="20" fill={muted}>{subtitle}</text>{children}</svg></AbsoluteFill>;

export function H100NvlinkV10({links,transfer}:{links:State;transfer:State}){
 const cards=Array.from({length:8},(_,i)=>({x:190+(i%4)*405,y:i<4?190:675}));
 const switches=Array.from({length:4},(_,i)=>({x:285+i*405,y:465}));
 const route:Point[]=[[cards[0].x+100,cards[0].y+130],[switches[0].x+95,465],[switches[0].x+95,540],[cards[1].x+100,cards[1].y+130]];
 return <Frame title="NVLink：服务器内的 GPU 互连" subtitle="以 HGX H100 八卡配置为例 · 线束示意多条 NVLink，连接位置不代表真实物理走线">
  <rect x="105" y="150" width="1710" height="735" rx="24" fill="#fff" stroke="#dce7ee" strokeWidth="2"/>
  <text x="135" y="183" fontSize="19" fontWeight="700" fill={muted}>一台服务器 · 8 张 GPU · 4 颗 NVSwitch</text>
  {cards.map((c,i)=>switches.map((s,j)=><line key={`${i}-${j}`} x1={c.x+100} y1={i<4?c.y+130:c.y} x2={s.x+95} y2={i<4?s.y:s.y+75} stroke={i===0?'#5b96bd':'#a9bfcd'} strokeWidth={i===0?2.4:1.5} opacity={progress(links)*(i===0?.65:.24)}/>))}
  {cards.map((c,i)=><GpuCard key={i} x={c.x} y={c.y} width={200} height={130} id={i} status={i===0?'发送端':i===1&&transfer.done?'已接收':''} accent={i===0||i===1?'#8ab7d4':'#c6d8e6'}><rect x={c.x+20} y={c.y+62} width={160} height={46} rx="9" fill={i===0?'#fff1e9':i===1&&transfer.done?'#e5f6ee':'#edf5fa'}/><Text x={c.x+100} y={c.y+92} size={19} color={i===0?orange:i===1&&transfer.done?teal:muted}>{i===0?'待发送数据':i===1&&transfer.done?'收到数据':'GPU'}</Text></GpuCard>)}
  {switches.map((s,i)=><g key={i}><rect x={s.x} y={s.y} width="190" height="75" rx="14" fill="#e4f2ec" stroke="#86c5b0" strokeWidth="2"/><Text x={s.x+95} y={s.y+31} size={21} color={teal}>NVSwitch {i}</Text><Text x={s.x+95} y={s.y+56} size={15} color={muted}>交换芯片</Text></g>)}
  {progress(transfer)>0&&<><polyline points={poly(route)} fill="none" stroke={orange} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".8"/>{transfer.active&&<Packet points={route} p={progress(transfer)}/>}</>}
  <text x="960" y="865" textAnchor="middle" fontSize="19" fill={muted}>每张 GPU 都连接四颗交换芯片；橙色路径展示一次传送。</text>
 </Frame>;
}

export function H100PcieV10({input,network}:{input:State;network:State}){
 const inputPath:Point[]=[[354,342],[600,342],[830,342],[1045,342],[1395,342]];
 const netPath:Point[]=[[1395,342],[1220,342],[1045,342],[1045,570],[1045,635],[1395,635]];
 const a=progress(input),b=progress(network);
 return <Frame title="PCIe：连接 GPU 与服务器设备" subtitle="单台服务器的简化连接 · CPU、PCIe 交换层和网卡的实际拓扑依平台而定">
  <rect x="105" y="155" width="1710" height="718" rx="24" fill="#fff" stroke="#dce7ee" strokeWidth="2"/>
  <rect x="195" y="275" width="200" height="136" rx="18" fill="#ddf4ee" stroke="#8acbc0" strokeWidth="2"/><Text x={295} y={324} color={teal} size={25}>主机内存</Text><Text x={295} y={361} color={muted} size={17}>训练数据</Text>
  <rect x="505" y="275" width="200" height="136" rx="18" fill="#f0edf9" stroke="#c6b9e0" strokeWidth="2"/><Text x={605} y={324} color="#7358ad" size={25}>CPU</Text><Text x={605} y={361} color={muted} size={17}>PCIe 根端口</Text>
  <rect x="870" y="268" width="350" height="150" rx="18" fill="#eaf2fa" stroke="#a8c6df" strokeWidth="2"/><Text x={1045} y={322} color={blue} size={25}>PCIe 交换层</Text><Text x={1045} y={359} color={muted} size={17}>连接 GPU、网卡等设备</Text>
  <GpuCard x={1395} y={260} width={270} height={185} id="0" status="H100" accent="#a9c8df"><rect x="1425" y="332" width="210" height="68" rx="10" fill="#e5f5ed"/><Text x={1530} y={375} size={21} color={teal}>{a>=.98?'显存：收到数据':'GPU 显存'}</Text></GpuCard>
  <rect x="910" y="570" width="270" height="130" rx="18" fill="#fff2e5" stroke="#e3bf9e" strokeWidth="2"/><Text x={1045} y={622} color={orange} size={25}>服务器网卡</Text><Text x={1045} y={657} color={muted} size={17}>发送或接收网络数据</Text>
  <rect x="1395" y="570" width="270" height="130" rx="18" fill="#e6f3f1" stroke="#afd5ce" strokeWidth="2"/><Text x={1530} y={622} color={teal} size={25}>服务器网络</Text><Text x={1530} y={657} color={muted} size={17}>连接其他服务器</Text>
  <path d="M395 343 H505 M705 343 H870 M1220 343 H1395 M1045 418 V570 M1180 635 H1395" fill="none" stroke="#a8bdcd" strokeWidth="4"/>
  <text x="1302" y="326" textAnchor="middle" fontSize="17" fill={blue}>PCIe</text><text x="1070" y="503" fontSize="17" fill={blue}>PCIe</text>
  {a>0&&<><polyline points={poly(inputPath)} fill="none" stroke={teal} strokeWidth="5" opacity=".65"/>{input.active&&<Packet points={inputPath} p={a} label="输入"/>}</>}
  {b>0&&<><polyline points={poly(netPath)} fill="none" stroke={orange} strokeWidth="5" opacity=".75"/>{network.active&&<Packet points={netPath} p={b}/>}</>}
  <text x="960" y="790" textAnchor="middle" fontSize="19" fill={muted}>网卡直接访问 GPU 显存需要系统和软件支持；此处不展开通信算法。</text>
 </Frame>;
}

export function H100ClusterV10({transfer}:{transfer:State}){
 const path:Point[]=[[151,344],[100,344],[100,530],[295,530],[295,585],[295,720],[750,720],[750,585],[750,530],[555,530],[555,344],[606,344]];
 const p=progress(transfer);
 return <Frame title="四台服务器之间怎样传输数据" subtitle="四台服务器 · 每台 8 张 GPU · GPU 编号从每台机器的 0 开始">
  {[0,1,2,3].map(i=>{const x=85+i*455;return <g key={i}>
   <rect x={x} y="225" width="420" height="430" rx="20" fill="white" stroke="#c7d9e4" strokeWidth="3"/><text x={x+25} y="275" fontSize="25" fontWeight="800" fill={ink}>服务器 {i+1}</text>
   {Array.from({length:8},(_,j)=>{const gx=x+23+(j%4)*96,gy=300+Math.floor(j/4)*115;return <GpuCard key={j} x={gx} y={gy} width={86} height={88} id={j} accent={j===0&&i<2?'#82b5d2':'#c6d8e6'}><rect x={gx+14} y={gy+43} width={58} height={25} rx="5" fill={j===0&&i===0?'#fff1e9':j===0&&i===1&&transfer.done?'#e2f5ed':'#e8f2fa'}/></GpuCard>})}
   <rect x={x+136} y="558" width="148" height="53" rx="10" fill="#ddf4ee" stroke="#8acbc0"/><Text x={x+210} y={592} size={20} color={teal}>服务器网卡</Text><path d={`M${x+210} 611 V720`} stroke="#a8cfc4" strokeWidth="4"/>
  </g>})}
  <path d="M295 720 H1660" stroke="#a8cfc4" strokeWidth="5"/><text x="960" y="775" textAnchor="middle" fontSize="24" fill={teal} fontWeight="800">服务器网络</text>
  {p>0&&<><polyline points={poly(path)} fill="none" stroke={orange} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".75"/>{transfer.active&&<Packet points={path} p={p}/>}</>}
  <text x="960" y="835" textAnchor="middle" fontSize="19" fill={muted}>{transfer.done?'GPU 0 → 本机网卡 → 服务器网络 → 对方网卡 → GPU 0':'连接和数据路径为简化示意，实际路径取决于系统配置。'}</text>
 </Frame>;
}
