import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GpuCard} from '../components/GpuCard';

type State={active:boolean;done:boolean;p:number};
const ink='#203347',muted='#627a8e',teal='#087f80',blue='#326c9c',purple='#7358ad',orange='#c65f32';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
type Point=[number,number];
const progress=(s:State)=>s.done?1:s.p;
function point(pts:Point[],p:number):Point{const lengths=pts.slice(1).map((v,i)=>Math.hypot(v[0]-pts[i][0],v[1]-pts[i][1]));let distance=lengths.reduce((a,b)=>a+b,0)*clamp(p);for(let i=0;i<lengths.length;i++){if(distance<=lengths[i]||i===lengths.length-1){const v=Math.min(1,distance/lengths[i]);return [pts[i][0]+(pts[i+1][0]-pts[i][0])*v,pts[i][1]+(pts[i+1][1]-pts[i][1])*v]}distance-=lengths[i]}return pts[pts.length-1]}
const line=(pts:Point[])=>pts.map(p=>p.join(',')).join(' ');
function Packet({x,y,label='数据 A',color=orange}:{x:number;y:number;label?:string;color?:string}){return <g transform={`translate(${x} ${y})`}><rect x="-54" y="-25" width="108" height="50" rx="11" fill="white" stroke={color} strokeWidth="3"/><text x="0" y="8" textAnchor="middle" fontSize="19" fontWeight="800" fill={color}>{label}</text></g>}
function Moving({pts,state,label='数据 A',color=orange}:{pts:Point[];state:State;label?:string;color?:string}){const [x,y]=point(pts,progress(state));return <>{state.active&&<><polyline points={line(pts)} fill="none" stroke={color} strokeWidth="4" strokeDasharray="8 8" opacity=".55"/><Packet x={x} y={y} label={label} color={color}/></>}</>}
function Stage({title,subtitle,children}:{title:string;subtitle:string;children:React.ReactNode}){return <AbsoluteFill style={{background:'#f7f9fc',fontFamily:'Microsoft YaHei, sans-serif'}}><svg width="1920" height="1080" viewBox="0 0 1920 1080"><text x="90" y="70" fontSize="40" fontWeight="800" fill={ink}>{title}</text><text x="90" y="106" fontSize="19" fill={muted}>{subtitle}</text><GpuCard x={80} y={135} width={1760} height={822} id="0" status="H100 · 数据流示意" accent="#ccd9e4">{children}</GpuCard></svg></AbsoluteFill>}
const heading=(x:number,y:number,text:string,color:string,size=26)=><text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="800" fill={color}>{text}</text>;
const label=(x:number,y:number,text:string,size=18)=><text x={x} y={y} textAnchor="middle" fontSize={size} fill={muted}>{text}</text>;
const caption=(text:string)=><g><rect x="310" y="810" width="1300" height="53" rx="15" fill="#edf4f8"/>{heading(960,844,text,ink,21)}</g>;

export function L2ExampleV2({request,miss,fill,request2,hit}:{request:State;miss:State;fill:State;request2:State;hit:State}){
 const cache=fill.done||(fill.active&&fill.p>=.55),sm1=fill.done,sm2=hit.done;
 const reqPath:Point[]=[[1300,405],[1200,405],[1200,515],[1125,515]];
 const missPath:Point[]=[[985,515],[650,515],[310,515],[310,535]];
 const fillPath:Point[]=[[310,535],[310,515],[650,515],[985,515],[1200,515],[1200,429],[1455,429]];
 const req2Path:Point[]=[[1300,650],[1200,650],[1200,515],[1125,515]];
 const hitPath:Point[]=[[985,515],[1200,515],[1200,674],[1455,674]];
 const stage=hit.done?'SM 2 从缓存拿到数据 A':hit.active?'命中：从 L2 读取，无需再次访问 HBM':request2.active?'SM 2 请求同一份数据 A':fill.active?'数据返回，在 L2 留下一份副本':miss.active?'未命中：请求数据从 HBM 取回':request.active?'SM 1 请求数据 A':'多个 SM 可以使用芯片内的 L2 缓存';
 return <Stage title="L2 缓存：两个 SM 怎样复用数据" subtitle="一次缓存命中示例 · 为了看清路径，省略 L1 和其他细节">
  <rect x="135" y="255" width="350" height="495" rx="22" fill="#e4f5ef" stroke="#9bd2c3" strokeWidth="2"/>{heading(310,312,'HBM 显存',teal,27)}{label(310,350,'保存原始数据')}
  <rect x="225" y="455" width="170" height="125" rx="15" fill="white" stroke="#a1d5c9" strokeWidth="2"/>{heading(310,489,'数据块',teal,19)}<Packet x={310} y={535}/>
  <rect x="510" y="224" width="1235" height="548" rx="24" fill="#eff5fb" stroke="#c5d9e8" strokeWidth="2"/>
  <text x="540" y="262" fontSize="23" fontWeight="800" fill={blue}>GPU 芯片</text>
  <rect x="530" y="315" width="240" height="385" rx="18" fill="#e6f3ed" stroke={miss.active?'#42a488':'#b4d8c9'} strokeWidth={miss.active?4:2}/>{heading(650,363,'显存控制器','#29745d',23)}{label(650,397,'管理 HBM 读写',17)}
  <rect x="845" y="315" width="280" height="385" rx="18" fill="#f0eaf9" stroke={request.active||request2.active||hit.active?'#7358ad':'#c7b6e1'} strokeWidth={request.active||request2.active||hit.active?4:2}/>{heading(985,363,'L2 缓存',purple,26)}{label(985,398,'多个 SM 可以访问',17)}
  <rect x="910" y="463" width="150" height="108" rx="14" fill="white" stroke="#c8b8dd" strokeWidth="2" strokeDasharray={cache?undefined:'7 6'}/>{cache?<Packet x={985} y={517} color={purple}/>:!fill.active&&label(985,525,'暂无数据 A',17)}
  {[0,1].map(i=>{const y=315+i*245;const active=i===0?(request.active||fill.active):(request2.active||hit.active);return <g key={i}><rect x="1300" y={y} width="310" height="175" rx="18" fill="white" stroke={active?blue:'#b6cee1'} strokeWidth={active?4:2}/>{heading(1455,y+42,`SM ${i+1}`,blue,24)}{(i===0?sm1:sm2)?<Packet x={1455} y={y+114} color={blue}/>:label(1455,y+117,'等待数据',18)}</g>})}
  <path d="M485 515 H530 M770 515 H845 M1125 515 H1200 V405 H1300 M1200 515 V650 H1300" fill="none" stroke="#b0c5d3" strokeWidth="3"/>
  <Moving pts={reqPath} state={request} label="请求 A" color={blue}/><Moving pts={missPath} state={miss} label="请求 A" color={blue}/><Moving pts={fillPath} state={fill}/><Moving pts={req2Path} state={request2} label="请求 A" color={blue}/><Moving pts={hitPath} state={hit} color={purple}/>
  {caption(stage)}
 </Stage>;
}

export function SharedExampleV2({load,store,sync,read}:{load:State;store:State;sync:State;read:State}){
 const stored=store.done,readDone=read.done;
 const loadPath:Point[]=[[310,535],[520,535],[520,445],[920,445]];
 const storePath:Point[]=[[920,445],[920,516],[1160,516],[1160,642]];
 const read1:Point[]=[[1160,642],[1160,516],[920,516],[920,445]];
 const read2:Point[]=[[1160,642],[1160,516],[1430,516],[1430,445]];
 const stage=readDone?'共享内存中的数据 A 仍可由线程块内线程复用':read.active?'两个线程读取共享内存中的同一份数据':sync.active?'同步：确认写入完成后再读取':store.active?'线程 1 把数据 A 写入共享内存':load.active?'线程 1 从 HBM 读取数据 A':'共享内存在 SM 内，供同一线程块使用';
 return <Stage title="共享内存：多个线程怎样复用一份数据" subtitle="示例：线程 1 写入，同一线程块内的两个线程读取">
  <rect x="135" y="250" width="350" height="500" rx="22" fill="#e4f5ef" stroke="#9bd2c3" strokeWidth="2"/>{heading(310,307,'HBM 显存',teal,27)}{label(310,344,'容量大 · 保存训练数据')}
  <rect x="225" y="455" width="170" height="125" rx="15" fill="white" stroke="#a1d5c9" strokeWidth="2"/>{heading(310,489,'数据块',teal,19)}<Packet x={310} y={535}/>
  <rect x="535" y="225" width="1210" height="545" rx="24" fill="#eaf2fb" stroke="#b9d2e6" strokeWidth="2"/><text x="565" y="266" fontSize="25" fontWeight="800" fill={blue}>GPU 芯片 · 放大一个 SM</text>
  <rect x="615" y="292" width="1045" height="426" rx="20" fill="#f8fbff" stroke="#c0d5e5" strokeWidth="2"/><text x="645" y="329" fontSize="21" fontWeight="800" fill={muted}>同一个线程块</text>
  {[0,1].map(i=>{const x=750+i*510;const on=i===0?(load.active||store.active||read.active):read.active;return <g key={i}><rect x={x} y="345" width="340" height="145" rx="16" fill="white" stroke={on?blue:'#bfd3e3'} strokeWidth={on?4:2}/>{heading(x+170,385,`线程 ${i+1}`,blue,23)}{((i===0&&load.done&&!read.active&&!readDone)||(readDone))?<Packet x={x+170} y={445} color={blue}/>:label(x+170,449,'执行计算',17)}</g>})}
  <rect x="760" y="552" width="800" height="135" rx="17" fill="#e2f5ed" stroke={store.active||read.active?teal:'#9bccb8'} strokeWidth={store.active||read.active?4:2}/>{heading(1160,590,'共享内存',teal,25)}{stored?<Packet x={1160} y={642} color={teal}/>:label(1160,649,'等待写入数据 A',18)}
  {sync.active&&<g><rect x="985" y="491" width="350" height="48" rx="14" fill="#fff0d8" stroke="#e3bb7f" strokeWidth="2"/>{heading(1160,522,'同步：确保写入完成',orange,19)}</g>}
  {sync.done&&!read.active&&!read.done&&<g><rect x="1035" y="493" width="250" height="38" rx="11" fill="#e5f4ed"/>{heading(1160,519,'同步已完成',teal,18)}</g>}
  <Moving pts={loadPath} state={load}/><Moving pts={storePath} state={store}/><Moving pts={read1} state={read} color={teal}/><Moving pts={read2} state={read} color={teal}/>
  {caption(stage)}
 </Stage>;
}
