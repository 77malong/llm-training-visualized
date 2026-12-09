import type {ReactNode} from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import {GpuCard} from '../components/GpuCard';
import timeline from '../../content/E02/h100-opening-sample-timeline.json';
import revisedTimeline from '../../content/E02/h100-opening-sample-v2-timeline.json';

const ink='#1b3449', muted='#52697d', background='#f3f7fb';
const theme={
 gpc:{fill:'#eaf3fc',edge:'#a6c8e5',accent:'#2a6292'},
 tpc:{fill:'#f0ebfa',edge:'#cec0e6',accent:'#61458a'},
 sm:{fill:'#ffe9d2',edge:'#edc49a',accent:'#985224'},
 memory:{fill:'#e7f6ef',edge:'#a8d2c3',accent:'#1b7566'},
};
type Color=typeof theme[keyof typeof theme];
type OpeningTimeline=Omit<typeof timeline,'events'>&{
 events:{kind:string;start:number;end:number;reveal?:number;action?:number}[];
};
const cue=(timing:OpeningTimeline,kind:string)=>{
 const event=timing.events.find(item=>item.kind===kind);
 if(!event) throw new Error(`Missing H100 opening cue: ${kind}`);
 return event;
};
const clamp=(v:number)=>Math.min(1,Math.max(0,v));
const ease=(v:number)=>{const x=clamp(v);return x*x*(3-2*x);};
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;

function Text({x,y,children,size=22,color=ink,weight=650,center=false}:{x:number;y:number;children:ReactNode;size?:number;color?:string;weight?:number;center?:boolean}){
 return <text x={x} y={y} fontSize={size} fill={color} fontWeight={weight} textAnchor={center?'middle':undefined}>{children}</text>;
}

function Box({x,y,w,h,fill,stroke='none',radius=14,sw=1.6}:{x:number;y:number;w:number;h:number;fill:string;stroke?:string;radius?:number;sw?:number}){
 return <rect x={x} y={y} width={w} height={h} rx={radius} fill={fill} stroke={stroke} strokeWidth={sw}/>;
}

function Fade({amount,children}:{amount:number;children:ReactNode}){
 return <g opacity={amount} transform={`translate(0 ${(1-amount)*9})`}>{children}</g>;
}

const roles=[
 {id:'gpc',zh:'GPU 处理集群',en:'GPU Processing Cluster',abbr:'GPC',role:'成组的线程块可在这里协作'},
 {id:'tpc',zh:'纹理处理集群',en:'Texture Processing Cluster',abbr:'TPC',role:'每组包含两个执行单元'},
 {id:'sm',zh:'流式多处理器',en:'Streaming Multiprocessor',abbr:'SM',role:'执行线程块中的计算和读写'},
] as const;

function Thumb({x,y,selection,pair,group}:{x:number;y:number;selection:number;pair:number;group:number}){
 return <g>
  <Box x={x} y={y} w={161} h={108} fill={theme.gpc.fill} stroke={theme.gpc.edge} radius={12}/>
  <g opacity={selection}><Box x={x} y={y} w={161} h={108} fill="none" stroke={theme.gpc.accent} sw={3} radius={12}/></g>
  {[0,1].map(i=>{const tx=x+12+i*62;return <g key={i}>
   <g opacity={pair}><Box x={tx} y={y+22} w={55} h={64} fill={theme.tpc.fill} stroke={theme.tpc.edge} radius={7}/></g>
   {[0,1].map(j=><g key={j}>
    <Box x={tx+8} y={y+30+j*25} w={39} h={17} fill="#c2d9ed" radius={4}/>
    <g opacity={selection}><Box x={tx+8} y={y+30+j*25} w={39} h={17} fill={theme.sm.fill} stroke={theme.sm.edge} radius={4}/></g>
   </g>)}
  </g>;})}
  <g opacity={group}><Text x={x+143} y={y+64} color={theme.tpc.accent} size={16} center>···</Text></g>
 </g>;
}

function IntroPanel({memory,gpu,revised}:{memory:number;gpu:number;revised:boolean}){
 return <>
  <Text x={1287} y={309} size={29} weight={800}>数据放哪儿？由谁处理？</Text>
  <Box x={1284} y={347} w={526} h={175} fill={theme.memory.fill} stroke={theme.memory.edge} sw={1.5+memory*1.7}/>
  <Text x={1311} y={393} size={28} color={theme.memory.accent} weight={800}>显存保存训练数据</Text>
  <Fade amount={memory}>
   {(revised?['模型权重','激活','梯度']:['输入','模型权重','激活']).map((name,i)=><g key={name}>
    <Box x={1312+i*157} y={440} w={141} h={42} fill="#f7fcf9" stroke={theme.memory.edge} radius={8}/>
    <Text x={1382+i*157} y={468} size={19} color={theme.memory.accent} center>{name}</Text>
   </g>)}
  </Fade>
  <Box x={1284} y={551} w={526} h={160} fill={theme.gpc.fill} stroke={theme.gpc.edge} sw={1.5+gpu*1.7}/>
  <Text x={1311} y={598} size={28} color={theme.gpc.accent} weight={800}>芯片执行计算</Text>
  <Fade amount={gpu}>
   <Text x={1311} y={639} size={21}>芯片里的多个计算单元，可以同时干活。</Text>
   <Text x={1311} y={670} size={17} color={theme.gpc.accent}>图形处理器（GPU）</Text>
  </Fade>
 </>;
}

function Name({x,y,role,color,amount,english=true}:{x:number;y:number;role:typeof roles[number];color:Color;amount:number;english?:boolean}){
 if(amount===0) return null;
 return <Fade amount={amount}>
  <Text x={x} y={y} size={21} color={color.accent} weight={800}>{`${role.zh}（${role.abbr}）`}</Text>
  {english&&<Text x={x} y={y+24} size={15} color={color.accent} weight={550}>{role.en}</Text>}
 </Fade>;
}

const smX=[1317,1552];
const smCenter=[1425,1660];
const operands=['[1, 2, 3, 4]','[10, 20, 30, 40]'] as const;
const expressions=['1 + 10','2 + 20','3 + 30','4 + 40'] as const;
const results=[11,22,33,44] as const;

function ComputeUnit({x,y,index,work,packet,named,taskVisibility,block,exchange,showThreads=false}:{x:number;y:number;index:number;work:number;packet:number;named:number;taskVisibility:number;block?:string;exchange?:number;showThreads?:boolean}){
 const calculating=ease((work-.30)/.12);
 const arithmeticLabel=(offset:number,complete:boolean)=>{
  const i=index*2+offset;
  const expression=complete?`${expressions[i]} = ${results[i]}`:expressions[i];
  return showThreads?`线程 ${i+1} · ${expression}`:expression;
 };
 return <>
  <Box x={x} y={y} w={216} h={86} fill={theme.sm.fill} stroke={theme.sm.edge} sw={1.7+packet*1.8} radius={10}/>
  <Text x={x+108} y={y+27} size={17} color={theme.sm.accent} center>{`${named>.5?'流式多处理器':'执行单元'} ${index+1}`}</Text>
  <g opacity={packet*taskVisibility*(1-calculating)}>
   <Box x={x+55} y={y+40} w={106} h={29} fill="#fff9f1" stroke={theme.sm.edge} radius={6}/>
   <Text x={x+108} y={y+60} size={15} color={theme.sm.accent} center>{work>.19?`线程块 ${index+1}`:index===0?'位置 1–2':'位置 3–4'}</Text>
  </g>
  <g opacity={packet*taskVisibility*calculating}>
   <Text x={x+108} y={y+51} size={showThreads?15:17} color={theme.sm.accent} center>{arithmeticLabel(0,work>.45)}</Text>
   <Text x={x+108} y={y+73} size={showThreads?15:17} color={theme.sm.accent} center>{arithmeticLabel(1,work>.64)}</Text>
  </g>
  {block&&<Fade amount={exchange??0}>
   <Box x={x+27} y={y+40} w={100} h={27} fill="#fff9f1" stroke={theme.sm.edge} radius={6}/>
   <Text x={x+77} y={y+59} size={15} color={theme.sm.accent} center>{block}</Text>
  </Fade>}
 </>;
}

export function H100ComputeCloseUp({assign,work,smName,pair,tpcName,group,exchange,gpcName,summary,embedded=false,afterCuda=false,showTpcScope=false}:{assign:number;work:number;smName:number;pair:number;tpcName:number;group:number;exchange:number;gpcName:number;summary:number;embedded?:boolean;afterCuda?:boolean;showTpcScope?:boolean}){
 const travel=ease((assign-.16)/.65);
 const arrived=ease((assign-.69)/.28);
 const moving=assign>0&&arrived<.95;
 const exchangeProgress=ease((exchange-.2)/.69);
 const packetY=lerp(594,783,exchangeProgress);
 return <>
  <Text x={embedded?1310:1287} y={309} size={embedded?32:29} weight={800}>{afterCuda?'芯片怎样组织计算单元？':embedded?'计算单元怎样分工？':'沿着选中的位置展开'}</Text>
  {embedded&&<g opacity={1-group}><Box x={1298} y={346} w={513} h={518} fill="#f7fbfe" stroke={theme.gpc.edge} radius={18}/></g>}
  <g opacity={group}>
   <Box x={embedded?1298:1283} y={346} w={embedded?513:528} h={518} fill={theme.gpc.fill} stroke={theme.gpc.accent} sw={2.7} radius={18}/>
   <Name x={embedded?1318:1307} y={385} role={roles[0]} color={theme.gpc} amount={gpcName}/>
   <Text x={embedded?1318:1307} y={437} size={embedded?17:16} color={theme.gpc.accent}>{exchange>0?(afterCuda?'另一个例子 · 同一线程块集群内协作':'协作示例 · 程序把这两个线程块编成一组'):'多个硬件分组，归在同一个片上区域'}</Text>
   {showTpcScope&&<g>
    <Box x={1597} y={365} w={197} h={35} fill="#fff" stroke={theme.tpc.edge} radius={8}/>
    <Text x={1695} y={389} size={18} color={theme.tpc.accent} center>仅展示其中两个 TPC</Text>
    <Text x={1548} y={676} size={25} color={theme.tpc.accent} center>···</Text>
   </g>}
  </g>
  {!afterCuda&&<g opacity={1-Math.max(pair,group)}>
   <Text x={embedded?1318:1307} y={380} size={embedded?21:19}>{embedded?'两个数组按对应位置相加':'任务示例 · 对应位置相加'}</Text>
   {operands.map((a,i)=><g key={a}>
    <Box x={smX[i]} y={394} w={216} h={45} fill="#f2f7fb" stroke="#c4d7e6" radius={8}/>
    <Text x={smCenter[i]} y={423} size={20} color={theme.gpc.accent} center>{a}</Text>
   </g>)}
   <Text x={1542} y={425} size={21} color={theme.gpc.accent} center>+</Text>
  </g>}
  <g opacity={pair}>
   <Box x={1300} y={460} w={496} h={194} fill={theme.tpc.fill} stroke={theme.tpc.accent} sw={2.5} radius={14}/>
   {tpcName>0?<Name x={1318} y={490} role={roles[1]} color={theme.tpc} amount={tpcName}/>:<Text x={1318} y={493} size={19} color={theme.tpc.accent}>每两个执行单元组成一个硬件分组</Text>}
  </g>
  {!afterCuda&&<g opacity={1-Math.max(pair,group)}>{[0,1].map(i=><path key={i} d={`M1543 445 C1543 475 ${smCenter[i]} 470 ${smCenter[i]} 525`} fill="none" stroke={theme.sm.edge} strokeWidth={3} strokeDasharray="6 7" opacity={arrived}/>)}</g>}
  {smX.map((x,i)=><ComputeUnit key={x} x={x} y={541} index={i} work={work} packet={afterCuda?0:arrived} named={smName} taskVisibility={1-group} block={i===1?'线程块 A':undefined} exchange={ease(exchange*7)} showThreads={embedded}/>)}
  {moving&&smCenter.map((end,i)=><g key={end} opacity={Math.min(1,assign*12)*(1-arrived)} transform={`translate(${lerp(1543,end,travel)} ${lerp(452,550,travel)})`}>
   <Box x={-45} y={-15} w={90} h={30} fill="#fff6e9" stroke={theme.sm.accent} radius={7}/>
   <Text x={0} y={5} size={14} color={theme.sm.accent} center>{i===0?'位置 1–2':'位置 3–4'}</Text>
  </g>)}
  <g opacity={1-group}>
   {embedded&&!afterCuda&&<g opacity={(1-pair)*ease((assign-.67)/.28)}>
    <Text x={1318} y={656} size={18} color={theme.sm.accent}>这里一个线程算一格，每两个线程组成一个线程块。</Text>
   </g>}
   <Name x={1319} y={686} role={roles[2]} color={theme.sm} amount={smName}/>
   {!afterCuda&&<g opacity={ease((work-.67)/.30)}><Text x={1318} y={753} size={20} color={theme.sm.accent}>两组结果拼在一起： [11, 22, 33, 44]</Text></g>}
  </g>
  <Fade amount={group}>
   <Box x={1300} y={687} w={496} h={139} fill={theme.tpc.fill} stroke={theme.tpc.accent} sw={2} radius={14}/>
   <Text x={1320} y={714} size={17} color={theme.tpc.accent}>另一组纹理处理集群（TPC）</Text>
   {smX.map((x,i)=><ComputeUnit key={x} x={x} y={731} index={i+2} work={0} packet={0} named={smName} taskVisibility={0} block={i===1?'线程块 B':undefined} exchange={ease(exchange*7)}/>)}
   {!embedded&&<Text x={1318} y={849} size={15} color={theme.gpc.accent}>{summary>0?'示意图中仅展开部分硬件分组':exchange>0?'集群内的线程块可通过分布式共享内存交换数据':''}</Text>}
   {embedded&&<g opacity={1-summary}>
    <Text x={1318} y={849} size={17} color={theme.gpc.accent}>{exchange>0?'集群内的线程块可通过分布式共享内存交换数据':''}</Text>
   </g>}
  </Fade>
  {embedded&&<g opacity={summary}>
   <Text x={1318} y={850} size={20} color={theme.gpc.accent} weight={800}>8 个 GPC · 66 个 TPC · 132 个 SM</Text>
  </g>}
  {exchange>0&&<g opacity={ease(exchange*6)}>
   <path d="M1728 609 V767 M1722 756 L1728 767 L1734 756" fill="none" stroke={theme.gpc.accent} strokeWidth="3" strokeDasharray="7 6"/>
   <Box x={1700} y={packetY-13} w={56} h={27} fill="#fff" stroke={theme.gpc.accent} radius={7}/>
   <Text x={1728} y={packetY+5} size={13} color={theme.gpc.accent} center>数据</Text>
  </g>}
 </>;
}

function OpeningPicture({timing,revised}:{timing:OpeningTimeline;revised:boolean}){
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const fade=(kind:string,seconds=.38)=>ease((frame-cue(timing,kind).start)/(seconds*fps));
 const progress=(kind:string)=>{const item=cue(timing,kind);return clamp((frame-item.start)/(item.end-item.start));};
 const reveal=(kind:string)=>{const item=cue(timing,kind);return ease((frame-(item.reveal??item.start))/(fps*.33));};
 const action=(kind:string)=>{const item=cue(timing,kind);const start=item.action??item.start;return clamp((frame-start)/(item.end-start));};
 const memory=fade('hbm'),gpu=fade('gpu');
 const memoryData=revised?ease(action('hbm')*6):memory;
 const memoryName=reveal('hbm'),gpuName=reveal('gpu');
 const assign=progress('assign');
 const zoom=fade('assign',.75);
 const work=progress('sm-work');
 const smNamed=reveal('sm-name'),pair=fade('tpc-pair',.7),tpcNamed=reveal('tpc-name');
 const group=fade('gpc-group',.85),exchange=action('gpc-exchange'),gpcNamed=reveal('gpc-name');
 const counts=fade('counts');
 const handoff=fade('handoff',.8);
 return <AbsoluteFill style={{background,fontFamily:'Microsoft YaHei, sans-serif'}}>
  <svg width="1920" height="1080" viewBox="0 0 1920 1080">
   <g opacity={1-zoom} transform={`translate(0 ${-12*zoom})`}>
    <Text x={80} y={91} size={52} weight={800}>一张 H100 怎样参与训练？</Text>
    <Text x={83} y={137} size={22} color={muted}>先看训练数据放在哪里，再看谁来算</Text>
   </g>
   <Fade amount={zoom}>
    <Text x={80} y={91} size={52} weight={800}>芯片里的计算怎样分工？</Text>
    <Text x={83} y={137} size={22} color={muted}>从同一张卡里选中一组，放大看它怎样工作</Text>
   </Fade>
   <GpuCard x={78} y={181} width={1764} height={736} id={0} title="H100 训练显卡" status="芯片与显存 · 功能示意" accent="#c7d9e7">
    <Box x={106} y={250} w={1124} h={630} fill="#f1f7fb" stroke="#c4d7e6" radius={20}/>
    <Text x={134} y={298} size={25} weight={800}>封装上的显存与芯片</Text>
    <Box x={131} y={327} w={246} h={518} fill={theme.memory.fill} stroke={theme.memory.edge} radius={17}/>
    <g opacity={Math.max(memory*(1-gpu),handoff*.8)}><Box x={131} y={327} w={246} h={518} fill="none" stroke={theme.memory.accent} sw={3.5} radius={17}/></g>
    <Text x={151} y={375} size={28} color={theme.memory.accent} weight={800}>高带宽显存</Text>
    <Fade amount={memoryName}>
     <Box x={298} y={350} w={57} h={30} fill="#d5efe5" stroke={theme.memory.edge} radius={7}/>
     <Text x={326} y={371} size={15} color={theme.memory.accent} center>HBM</Text>
    </Fade>
    <Text x={152} y={410} size={18} color={theme.memory.accent}>{memoryName>.55?'HBM3 · 保存训练数据':'保存训练数据'}</Text>
    {[0,1,2,3,4].map(i=><g key={i}>
     <Box x={153} y={438+i*57} w={202} h={42} fill="#d5efe5" stroke={theme.memory.edge} radius={9}/>
     <Text x={254} y={466+i*57} size={18} color={theme.memory.accent} center>{`堆栈 ${i+1}`}</Text>
    </g>)}
    <Text x={254} y={790} size={20} color={theme.memory.accent} center>五组显存 · 共 80 GB</Text>
    <Box x={409} y={327} w={794} h={518} fill="#e1effd" stroke="#a7c6e6" radius={17}/>
    <g opacity={gpu*(1-zoom)}><Box x={409} y={327} w={794} h={518} fill="none" stroke={theme.gpc.accent} sw={3.5} radius={17}/></g>
    <Text x={442} y={375} size={30} color={theme.gpc.accent} weight={800}>图形处理器芯片</Text>
    <Fade amount={gpuName}><Text x={705} y={375} size={17} color={theme.gpc.accent}>GPU</Text></Fade>
    <Text x={443} y={408} size={17} color={theme.gpc.accent}>多个计算单元可以并行工作</Text>
    {roles.map((role,i)=>{
     const x=924+i*85,color=theme[role.id],amount=[gpcNamed,tpcNamed,smNamed][i];
     return <Fade key={role.id} amount={amount}>
      <Box x={x} y={359} w={19} h={14} fill={color.fill} stroke={color.edge} radius={4}/>
      <Text x={x+26} y={371} size={15} color={color.accent}>{role.abbr}</Text>
     </Fade>;
    })}
    {Array.from({length:8},(_,i)=><g key={i} opacity={i===3?1:1-zoom*.58}>
     <Thumb x={442+i%4*182} y={438+Math.floor(i/4)*131} selection={i===3?zoom:counts} pair={i===3?pair:counts} group={i===3?group:counts}/>
    </g>)}
    {roles.map((role,i)=>{
     const x=442+i*243, color=theme[role.id], amount=[gpcNamed,tpcNamed,smNamed][i];
     return <Fade key={role.id} amount={amount}>
      <Box x={x} y={717} w={224} h={72} fill={color.fill} stroke={color.edge} radius={10}/>
      <Text x={x+13} y={745} size={role.id==='gpc'?16:17} color={color.accent} weight={800}>{`${role.zh}（${role.abbr}）`}</Text>
      <Text x={x+13} y={772} size={15} color={muted}>{role.role}</Text>
     </Fade>;
    })}
    <Fade amount={counts}><Text x={443} y={822} size={21} color={theme.gpc.accent} weight={800}>8 个 GPC　·　66 个 TPC　·　132 个 SM</Text><Text x={961} y={822} size={15} color={muted}>局部组成示意</Text></Fade>
    <path d="M1251 253 V877" fill="none" stroke="#dae5ee" strokeWidth="2"/>
    {zoom<1&&<g opacity={1-zoom}><IntroPanel memory={memoryData} gpu={gpuName} revised={revised}/></g>}
    {zoom>0&&<>
     <g opacity={zoom}><path d={`M1149 438 L${lerp(1149,1282,zoom)} ${lerp(438,347,zoom)} M1149 546 L${lerp(1149,1282,zoom)} ${lerp(546,847,zoom)}`} fill="none" stroke="#3d79aa" strokeWidth={2.6} strokeDasharray="8 7"/></g>
     <g opacity={zoom} transform={`translate(${(1-zoom)*-24} 0)`}><H100ComputeCloseUp assign={assign} work={work} smName={smNamed} pair={pair} tpcName={tpcNamed} group={group} exchange={exchange} gpcName={gpcNamed} summary={counts}/></g>
    </>}
   </GpuCard>
   <Text x={82} y={1040} size={16} color={muted}>H100 SXM5 80 GB · 模块位置、尺寸和局部分组为示意</Text>
   <rect x="0" y="1075" width={1920*(frame+1)/timing.frames} height="5" fill="#268b7b"/>
  </svg>
 </AbsoluteFill>;
}

function OpeningSubtitles({timing}:{timing:OpeningTimeline}){
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const scene=timing.scenes.find(s=>frame>=s.from&&frame<s.from+s.frames);
 if(!scene)return null;
 const ms=(frame-scene.from)*1000/fps;
 const caption=scene.captions.find(c=>ms>=c.startMs&&ms<c.endMs);
 if(!caption)return null;
 return <div style={{position:'absolute',left:120,right:120,bottom:76,textAlign:'center',fontFamily:'Microsoft YaHei, sans-serif',fontSize:31,fontWeight:750,color:ink}}>{caption.text}</div>;
}

export const h100OpeningFrames=timeline.frames;
export const h100OpeningV2Frames=revisedTimeline.frames;

export const H100OpeningSample=({revised=false}:{revised?:boolean})=>{
 const timing=revised?revisedTimeline:timeline;
 const audioDir=revised?'E02-H100-OpeningSampleV2':'E02-H100-OpeningSample';
 return <AbsoluteFill>
  <OpeningPicture timing={timing} revised={revised}/>
  <OpeningSubtitles timing={timing}/>
  {timing.scenes.map(scene=><Sequence key={scene.id} name={scene.title} from={scene.from+timing.audioOffsetFrames} durationInFrames={scene.frames-timing.audioOffsetFrames}>
   <OptionalAudio file={`generated/${audioDir}/${scene.id}.wav`}/>
  </Sequence>)}
 </AbsoluteFill>;
};
