import React from 'react';
import {AbsoluteFill, Sequence, interpolate,  useCurrentFrame, useVideoConfig} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import timeline from '../../content/E03/timeline.json';
import config from '../../content/E03/config.json';

const C={bg:'#0b1320',text:'#f3f0e8',muted:'#95a6b8',line:'#314355',blue:'#66c9f2',gold:'#f5be66',pink:'#ef91b0',green:'#82dfbb'};
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const titles=['32 张卡，一次共同更新','完整模型 × 32，不同数据 × 32','前向：从输入走到预测','Loss：预测与目标的差距','反向：两种梯度，各有去向','同步梯度，让副本达成一致','相同梯度，各自完成更新','一次 step，到这里才完成'];
const tags=['四机八卡 · DP = 32','64 条序列 = 32 副本 × 2 条 × 1 次','放大 S0 / G0 / rank 0','每卡 2 × 16 = 32 个有效预测位置','dW 是参数梯度 · dX 是激活梯度','一个 DP 组，包含全部 32 个 rank','参数与优化器状态一起进入新版本','下一 step：换一批数据，清空梯度缓冲'];
const steps=['数据','前向','Loss','反向','同步','更新'];

const Txt=({x,y,children,size=30,color=C.text,anchor='start'}:{x:number;y:number;children:React.ReactNode;size?:number;color?:string;anchor?:'start'|'middle'|'end'})=><text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor}>{children}</text>;
const Arrow=({x1,y1,x2,y2,color=C.blue,opacity=1}:{x1:number;y1:number;x2:number;y2:number;color?:string;opacity?:number})=><g opacity={opacity}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={4}/><path d={`M ${x2-10} ${y2-7} L ${x2} ${y2} L ${x2-10} ${y2+7}`} fill="none" stroke={color} strokeWidth={4} transform={x2<x1?`rotate(180 ${x2} ${y2})`:undefined}/></g>;

const Cluster=({mode,progress,mini=false}:{mode:number;progress:number;mini?:boolean})=><g transform={mini?'translate(1390 250) scale(.34)':'translate(90 260)'}>
 {[0,1,2,3].map(server=><g key={server} transform={`translate(${server%2*560} ${Math.floor(server/2)*265})`}>
  <rect width={530} height={240} rx={18} fill="#101f2e" stroke={C.line} strokeWidth={2}/>
  <Txt x={22} y={38} size={27} color={C.muted}>S{server}  /  8 GPU</Txt>
  {config.ranks.filter(rank=>rank.server===server).map(({rank:r,gpu,samples})=>{
   const x=20+gpu%4*128,y=58+Math.floor(gpu/4)*88;
   const updated=mode===6&&progress>.48+r*.009 || mode===7;
   const active=mode===0?progress>r/48:true;
   const color=updated?C.green:mode===4?C.pink:mode===5?C.gold:C.blue;
   return <g key={r} opacity={active?1:.13}>
    <rect x={x} y={y} width={108} height={74} rx={8} fill={updated?'#16382f':'#122637'} stroke={color} strokeWidth={r===0?3:1.5}/>
    <Txt x={x+8} y={y+23} size={19} color={C.muted}>G{gpu} · r{r}</Txt>
    <g opacity={mode===1?interpolate(progress,[.23+r*.009,.32+r*.009],[0,1],clamp):1} transform={mode===1?`translate(0 ${interpolate(progress,[.23+r*.009,.32+r*.009],[-20,0],clamp)})`:undefined}>
     <Txt x={x+54} y={y+55} size={23} anchor="middle" color={color}>{mode===1?`D${samples[0]}/${samples[1]}`:mode===4?`g${r}`:mode===5?(progress>.62?'ḡ':`g${r}`):updated?'θ t+1':'θ t'}</Txt>
    </g>
    {mode===5&&<rect x={x+8} y={y+65} width={92*interpolate(progress,[.15,.62],[0,1],clamp)} height={3} fill={C.gold}/>}
   </g>;
  })}
 </g>)}
 {!mini&&<Txt x={0} y={555} size={25} color={C.muted}>r = server × 8 + GPU ｜ 每卡均保存完整模型与优化器状态</Txt>}
 </g>;

const LayerFlow=({backward,progress}:{backward:boolean;progress:number})=>{
 const flow=interpolate(progress,[backward?.1:.24,backward?.72:.62],[0,1],clamp);
 const lit=Math.min(3,Math.floor(flow*4));
 return <g>
  <Txt x={110} y={300} size={30} color={C.blue}>S0 / G0 · 完整 16 层模型</Txt>
  <Txt x={110} y={350} size={25} color={C.muted}>{backward?'沿依赖反向求导；参数版本仍为 θ t':'先清空梯度缓冲；参数版本保持 θ t'}</Txt>
  {[0,1,2,3].map(i=>{
   const x=110+i*290;const on=backward?3-i<=lit:i<=lit;const color=backward?C.pink:C.blue;
   return <g key={i}>
    <rect x={x} y={435} width={230} height={120} rx={12} fill={on?'#183247':'#101c2a'} stroke={on?color:C.line} strokeWidth={2}/>
    <Txt x={x+115} y={480} size={29} anchor="middle">层 {i*4+1}–{i*4+4}</Txt>
    {[0,1,2,3].map(j=><rect key={j} x={x+22+j*48} y={506} width={38} height={22} rx={3} fill={on?color:C.line} opacity={.5+j*.12}/>)}
    <g opacity={on?1:.15}>
    <rect x={x+32} y={620} width={166} height={55} rx={7} fill="#152735" stroke={backward?C.gold:C.blue}/>
    <Txt x={x+115} y={657} size={25} anchor="middle" color={backward?C.gold:C.blue}>{backward?'dW 参数梯度':'保存激活'}</Txt>
    <line x1={x+115} y1={555} x2={x+115} y2={620} stroke={backward?C.gold:C.blue} strokeDasharray="6 5" strokeWidth={2}/>
    </g>
    {i<3&&<Arrow x1={backward?x+285:x+235} y1={495} x2={backward?x+235:x+285} y2={495} color={color} opacity={on?1:.2}/>}
    {backward&&i<3&&<Txt x={x+260} y={420} size={22} color={C.pink} anchor="middle">dX</Txt>}
   </g>;
  })}
  {flow>0&&flow<1&&<g transform={`translate(${backward?1210-flow*1100:110+flow*1100} 575)`}>
   <rect x={-32} y={-15} width={64} height={30} rx={6} fill={backward?C.pink:C.blue}/>
   <Txt x={0} y={7} size={20} anchor="middle" color={C.bg}>{backward?'dX':'激活'}</Txt>
  </g>}
  <Txt x={110} y={765} size={34} color={backward?C.pink:C.blue}>{backward?'loss 导数 → 输出层 → … → 输入侧':'输入 token → embedding → 16 层 → head → logits'}</Txt>
  <Txt x={110} y={812} size={24} color={C.muted}>{backward?'dW 留给本层更新；dX 继续传给前层。32 个副本各自完成这条路径。':'层内 attention / MLP 暂折叠；前向保存的激活将在反向使用。'}</Txt>
 </g>;
};

const Loss=({progress}:{progress:number})=><g>
 <Txt x={120} y={295} size={32} color={C.blue}>每条序列：16 个有效预测位置</Txt>
 {['输入','目标'].map((label,row)=><g key={label}>
  <Txt x={120} y={395+row*105} size={28} color={C.muted}>{label}</Txt>
  {Array.from({length:16},(_,i)=><g key={i} opacity={progress>i/40?1:.2}>
   <rect x={210+i*61} y={355+row*105} width={51} height={62} rx={7} fill="#173346" stroke={row?C.gold:C.blue}/>
   <Txt x={235+i*61} y={395+row*105} size={21} anchor="middle" color={row?C.gold:C.blue}>x{i+row}</Txt>
  </g>)}
 </g>)}
 <Txt x={120} y={592} size={27} color={C.muted}>下一 token 目标移位；因果 mask 禁止偷看未来。</Txt>
 <Txt x={120} y={690} size={55} color={C.gold}>Lᵣ = 本卡 32 个位置的平均损失</Txt>
 <Txt x={120} y={770} size={30}>两条序列 × 16 个有效位置 ｜ 此时 θ t 尚未更新</Txt>
 </g>;

const RightNote=({index,progress}:{index:number;progress:number})=>{
 const x=1300;
 if(index===0)return <g><Txt x={x} y={330} size={95} color={C.blue}>4 × 8</Txt><Txt x={x} y={410} size={37}>32 个完整模型副本</Txt><Txt x={x} y={525} size={32} color={C.muted}>每一步，共同完成</Txt><Txt x={x} y={605} size={70}>一次更新</Txt><Txt x={x} y={750} size={27} color={C.muted}>教学拓扑 · 非训练实测</Txt></g>;
 if(index===1)return <g><Txt x={x} y={325} size={30} color={C.muted}>相同起点</Txt><Txt x={x} y={395} size={48} color={C.blue}>θ t  +  state t</Txt><Txt x={x} y={520} size={30} color={C.muted}>不同数据</Txt><Txt x={x} y={590} size={39}>r0：D0、D1</Txt><Txt x={x} y={650} size={39}>r31：D62、D63</Txt><Txt x={x} y={760} size={30} color={C.gold}>模型不切开，数据分开算</Txt></g>;
 if(index===5)return <g>
  <Txt x={x} y={305} size={30} color={C.gold}>ALL-REDUCE · 全部 32 卡</Txt>
  <Txt x={x} y={400} size={43}>g₀ + g₁ + … + g₃₁</Txt>
  <line x1={x} y1={435} x2={x+460} y2={435} stroke={C.gold} strokeWidth={3}/>
  <Txt x={x+230} y={495} size={45} anchor="middle" color={C.gold}>32</Txt>
  <g opacity={interpolate(progress,[.45,.65],[0,1],clamp)}><Txt x={x} y={600} size={43} color={C.green}>= ḡ 每卡相同</Txt></g>
  <Txt x={x} y={695} size={26} color={C.muted}>等量有效 token → 可等权平均</Txt>
  <Txt x={x} y={742} size={26} color={C.muted}>求和与缩放只配套执行一次</Txt>
  <Txt x={x} y={789} size={24} color={C.muted}>集合关系示意，不指定物理线路</Txt>
 </g>;
 if(index===6)return <g><Txt x={x} y={325} size={30} color={C.muted}>每个 rank 都有相同输入</Txt><Txt x={x} y={395} size={41} color={C.gold}>θ t，state t，ḡ</Txt><Txt x={x} y={500} size={52}>Update ↓</Txt><Txt x={x} y={610} size={43} color={C.green}>{progress>.48?'θ t+1，state t+1':'等待更新'}</Txt><Txt x={x} y={745} size={27} color={C.muted}>同一规则 · 同一状态 · 同一梯度</Txt><Txt x={x} y={795} size={25} color={C.muted}>假定正常有限梯度，更新成功</Txt></g>;
 return <g><Txt x={x} y={340} size={35} color={C.green}>32 / 32 副本更新完成</Txt><Txt x={x} y={455} size={68}>step + 1</Txt><Txt x={x} y={570} size={29}>换数据 → 清梯度 → 再前向</Txt><Txt x={x} y={695} size={28} color={C.muted}>后续展开：</Txt><Txt x={x} y={748} size={30} color={C.blue}>分桶通信与反向重叠</Txt></g>;
};

const Visual=({index}:{index:number})=>{
 const frame=useCurrentFrame();const {fps}=useVideoConfig();const scene=timeline.scenes[index];
 const progress=Math.max(0,Math.min(1,(frame/fps-.5)/scene.audioSeconds));
 const local=index>=2&&index<=4;
 return <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position:'absolute'}}>
  <defs><pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#253443"/></pattern></defs>
  <rect width="1920" height="1080" fill="url(#grid)" opacity=".35"/>
  <Txt x={90} y={65} size={25} color={C.blue}>并行训练图解 / 03 DATA PARALLEL</Txt>
  <Txt x={1830} y={65} size={25} color={C.muted} anchor="end">{String(index+1).padStart(2,'0')} / 08</Txt>
  <Txt x={90} y={148} size={58}>{titles[index]}</Txt>
  <Txt x={90} y={205} size={29} color={C.muted}>{tags[index]}</Txt>
  {local?<>
   <Cluster mode={index} progress={1} mini/>
   <Txt x={1390} y={468} size={24} color={C.muted}>全局位置 · S0 / G0</Txt>
   <rect x={1397} y={270} width={37} height={25} rx={4} fill="none" stroke={C.gold} strokeWidth={3}/>
   {index===3?<Loss progress={progress}/>:<LayerFlow backward={index===4} progress={progress}/>}
  </>:<><Cluster mode={index} progress={progress}/><RightNote index={index} progress={progress}/></>}
  <line x1={90} y1={860} x2={1830} y2={860} stroke={C.line}/>
  {steps.map((step,i)=>{
   const active=Math.max(0,index-1);const on=i<=active;
   return <g key={step}><circle cx={116+i*285} cy={901} r={8} fill={on?C.green:C.line}/><Txt x={140+i*285} y={912} size={27} color={on?C.text:C.muted}>{step}</Txt>{i<5&&<line x1={228+i*285} y1={901} x2={365+i*285} y2={901} stroke={C.line}/>}</g>;
  })}
 </svg>;
};

const Captions=({index}:{index:number})=>{
 const frame=useCurrentFrame();const {fps}=useVideoConfig();const ms=frame/fps*1000;
 const caption=timeline.scenes[index].captions.find(c=>ms>=c.startMs&&ms<c.endMs);
 return <div style={{position:'absolute',left:160,right:160,top:954,textAlign:'center',fontSize:43,lineHeight:1.3,color:C.text}}>{caption?.text}</div>;
};

const Scene=({index}:{index:number})=>{
 const {fps}=useVideoConfig();
 return <AbsoluteFill style={{background:C.bg,fontFamily:'"Microsoft YaHei", "Segoe UI", sans-serif'}}>
  <Visual index={index}/><Captions index={index}/>
  <Sequence from={Math.round(.5*fps)} layout="none"><OptionalAudio file={`generated/E03/${timeline.scenes[index].id}.mp3`}/></Sequence>
 </AbsoluteFill>;
};

export const E03Pilot=()=> <AbsoluteFill>
 <Sequence name="01 四机八卡" from={timeline.scenes[0].from} durationInFrames={timeline.scenes[0].frames}><Scene index={0}/></Sequence>
 <Sequence name="02 模型与数据" from={timeline.scenes[1].from} durationInFrames={timeline.scenes[1].frames}><Scene index={1}/></Sequence>
 <Sequence name="03 前向" from={timeline.scenes[2].from} durationInFrames={timeline.scenes[2].frames}><Scene index={2}/></Sequence>
 <Sequence name="04 Loss" from={timeline.scenes[3].from} durationInFrames={timeline.scenes[3].frames}><Scene index={3}/></Sequence>
 <Sequence name="05 反向" from={timeline.scenes[4].from} durationInFrames={timeline.scenes[4].frames}><Scene index={4}/></Sequence>
 <Sequence name="06 梯度同步" from={timeline.scenes[5].from} durationInFrames={timeline.scenes[5].frames}><Scene index={5}/></Sequence>
 <Sequence name="07 更新" from={timeline.scenes[6].from} durationInFrames={timeline.scenes[6].frames}><Scene index={6}/></Sequence>
 <Sequence name="08 完整 step" from={timeline.scenes[7].from} durationInFrames={timeline.scenes[7].frames}><Scene index={7}/></Sequence>
 </AbsoluteFill>;
