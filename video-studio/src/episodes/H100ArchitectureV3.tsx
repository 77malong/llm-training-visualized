import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {GpuCard} from '../components/GpuCard';

export const colors={ink:'#1f3547', muted:'#526c80', blue:'#276a92', purple:'#6e50a1', teal:'#147d71', orange:'#ad572f', faint:'#dbe6ee'};
export const palette={blue:['#eaf4fb','#bbd7e8',colors.blue],purple:['#f1eafa','#d7c7ed',colors.purple],teal:['#e4f5ee','#b7ddce',colors.teal],orange:['#fff2e6','#ebccaf',colors.orange],gray:['#f1f5f8','#d7e3eb',colors.muted]} as const;
export type Theme=keyof typeof palette;
export type Cue={active:boolean;done:boolean;p:number};
export type Cues=(kind:string)=>Cue;
export type Point=readonly [number,number];
export const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export const ease=(n:number)=>{const v=clamp(n);return v*v*(3-2*v);};
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;

export function Stage({title,sub,children}:{title:string;sub:string;children:ReactNode}){
 return <AbsoluteFill style={{background:'#f6f9fc',fontFamily:'Microsoft YaHei, sans-serif'}}>
  <svg width="1920" height="1080" viewBox="0 0 1920 1080">
   <text x="79" y="67" fontSize="43" fontWeight="800" fill={colors.ink}>{title}</text>
   <text x="81" y="105" fontSize="22" fill={colors.muted}>{sub}</text>
   <GpuCard x={78} y={137} width={1764} height={796} id={0} status="H100 SXM5 · 80 GB HBM3" accent="#cbdce7">{children}</GpuCard>
  </svg>
 </AbsoluteFill>;
}

export function Box({x,y,w,h,theme,active=false,children}:{x:number;y:number;w:number;h:number;theme:Theme;active?:boolean;children?:ReactNode}){
 const [fill,stroke,bright]=palette[theme];
 return <g><rect x={x} y={y} width={w} height={h} rx="16" fill={fill} stroke={active?bright:stroke} strokeWidth={active?3.5:1.6}/>{children}</g>;
}

export function T({x,y,children,size=22,fill=colors.ink,weight=700,center=false}:{x:number;y:number;children:ReactNode;size?:number;fill?:string;weight?:number;center?:boolean}){
 return <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={center?'middle':undefined}>{children}</text>;
}

export function Badge({x,y,label,theme='teal',request=false,width=104}:{x:number;y:number;label:string;theme?:Theme;request?:boolean;width?:number}){
 const [fill,,accent]=palette[theme];
 return <g transform={`translate(${x} ${y})`}><rect x={-width/2} y={-18} width={width} height="36" rx="9" fill={request?'#fff':fill} stroke={accent} strokeWidth="2.5" strokeDasharray={request?'5 3':undefined}/><T x={0} y={6} size={17} center fill={accent}>{label}</T></g>;
}

function pointAlong(points:readonly Point[],p:number):Point {
 const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
 let distance=clamp(p)*lengths.reduce((sum,next)=>sum+next,0);
 for(let i=0;i<lengths.length;i++){
  if(distance<=lengths[i]&&lengths[i]>0){const t=distance/lengths[i];return [lerp(points[i][0],points[i+1][0],t),lerp(points[i][1],points[i+1][1],t)];}
  distance-=lengths[i];
 }
 return points[points.length-1];
}

export function Travel({points,p,request=false,label='数据 A'}:{points:readonly Point[];p:number;request?:boolean;label?:string}){
 const [x,y]=pointAlong(points,p);
 const color=request?colors.orange:colors.teal;
 return <g><polyline points={points.map(pt=>pt.join(',')).join(' ')} fill="none" stroke="white" strokeWidth="11" strokeLinejoin="round" strokeLinecap="round"/>
  <polyline points={points.map(pt=>pt.join(',')).join(' ')} fill="none" stroke={color} strokeWidth="4" strokeDasharray={request?'10 7':undefined} strokeLinejoin="round" strokeLinecap="round"/>
  <Badge x={x} y={y} label={label} width={112} theme={request?'orange':'teal'} request={request}/></g>;
}

const chip={x:368,y:214,w:1184,h:572};
const smX=[589,1055];
const smW=280, smY=298, smH=198;
const consumer:Point[]=[[729,383],[1195,383]];
const l1:Point[]=[[729,458],[1195,458]];
const cache:Point=[960,643];
const ctrl:Point=[453,643];
const hbm:Point=[240,643];
const l1ToL2=(i:number):Point[]=>[l1[i],[l1[i][0],535],[960,535],cache];
const headings=[['本地查找','L1 数据缓存'],['片上查找','L2 缓存'],['去显存','显存控制器 / HBM'],['数据返回','保留缓存副本'],['另一组计算','SM 2 读取同一数据']];

const memoryPhases=[
 ['memoryl1','L1 数据缓存位于每个 SM 内部','blue',-1],
 ['memoryl2','多个 SM 可以访问片上的 L2 缓存','purple',-1],
 ['memoryctl','显存控制器安排对 HBM 的读写','teal',-1],
 ['l1miss','SM 1 查自己的 L1：未命中','orange',0],
 ['l2miss','请求经过片上互连，查 L2：未命中','orange',1],
 ['hbmread','显存控制器安排读取 HBM 中的数据 A','orange',2],
 ['memreturn','数据返回，本例在 L2 和 SM 1 的 L1 留下副本','teal',3],
 ['request2','SM 2 查自己的 L1，再向 L2 请求数据 A','orange',4],
 ['l2hit','L2 命中：显存控制器和 HBM 无需参与','purple',4],
 ['hitreturn','L2 返回数据 A，SM 2 使用自己的副本','teal',4],
] as const;

type BoardMode='intro'|'hbm'|'sm'|'memory'|'zoom';

export function OverviewV3({mode,cue,hbmItems=0,hbmProgress=0,zoom=0}:{mode:BoardMode;cue:Cues;hbmItems?:number;hbmProgress?:number;zoom?:number}){
 const memory=mode==='memory'||mode==='zoom';
 const phase=memory?[...memoryPhases].reverse().find(([k])=>cue(k).active||cue(k).done):undefined;
 const kind=phase?.[0];
 const p=kind?cue(kind).p:0;
 const cached=memory&&(cue('memreturn').done||(kind==='memreturn'&&p>=.60));
 const l1Warm=memory&&(cue('memreturn').done||(kind==='memreturn'&&p>=.94));
 const l1Warm2=memory&&(cue('hitreturn').done||(kind==='hitreturn'&&p>=.85));
 const done2=memory&&cue('hitreturn').done;
 const hbmActive=mode==='hbm'||['hbmread','memreturn'].includes(kind??'');
 const ctrlActive=['memoryctl','hbmread'].includes(kind??'')||(kind==='memreturn'&&p<.46);
 const focus=mode==='zoom';
 const hbmLocations=[274,458,643];
 const trainingData=['模型参数','前向激活','梯度','输入数据','优化器状态'];
 const path=kind==='l1miss'?[consumer[0],l1[0]]:kind==='l2miss'?l1ToL2(0):kind==='hbmread'?[cache,ctrl,hbm]:kind==='memreturn'?[hbm,ctrl,...l1ToL2(0).reverse(),consumer[0]]:kind==='request2'?[consumer[1],...l1ToL2(1)]:kind==='hitreturn'?[...l1ToL2(1).reverse(),consumer[1]]:null;
 const returning=kind==='memreturn'||kind==='hitreturn';
 const l1Miss2=kind==='request2'&&p>.16;
 const title=focus?'放大一个 SM':memory?'SM 怎样从显存取数据':'H100 SXM5 · 一张训练显卡';
 const sub=focus?'调度、计算与存储资源 · H100 Hopper':memory?'一次启用 L1 数据缓存的读取示例 · 数据 A 存在本卡的 HBM':'从 GPU 芯片和 HBM 显存，看看训练数据在哪里存、在哪里算';
 return <Stage title={title} sub={sub}>
  <defs><clipPath id="h100-v3-window"><rect x="100" y="199" width="1720" height="599" rx="14"/></clipPath></defs>
  <g clipPath="url(#h100-v3-window)">
   <g opacity={1-ease(zoom*2.2)*.95}>
    <Box {...chip} theme="gray"><T x={401} y={252} size={25}>GH100 GPU 芯片</T><T x={1508} y={251} fill={colors.muted} size={18} center>片上</T></Box>
    <path d="M535 274 V643 H665 M1255 643 H1384 V274" fill="none" stroke="#acc1d0" strokeWidth="3"/>
    {hbmLocations.map((y,i)=><g key={y}>
     <path d={`M320 ${y} H400 M507 ${y} H535`} stroke="#9db9b6" strokeWidth="3" strokeDasharray="6 5"/>
     <Box x={151} y={y-39} w={169} h={78} theme="teal" active={hbmActive&&(i===2||mode==='hbm')}><T x={235} y={y+(memory&&i===2?-7:6)} center size={19} fill={colors.teal}>{`HBM3 · ${i+1}`}</T></Box>
     <Box x={399} y={y-20} w={108} h={40} theme="teal" active={ctrlActive&&(i===2||kind==='memoryctl')}><T x={453} y={y+6} center size={15} fill={colors.teal}>控制器</T></Box>
    </g>)}
    {[274,458].map((y,i)=><g key={y}>
     <path d={`M1384 ${y} H1630`} stroke="#9db9b6" strokeWidth="3" strokeDasharray="6 5"/>
     <Box x={1413} y={y-20} w={108} h={40} theme="teal" active={ctrlActive&&kind==='memoryctl'}><T x={1467} y={y+6} center size={15} fill={colors.teal}>控制器</T></Box>
     <Box x={1630} y={y-39} w={142} h={78} theme="teal" active={mode==='hbm'}><T x={1701} y={y+6} center size={19} fill={colors.teal}>{`HBM3 · ${i+4}`}</T></Box>
    </g>)}
    <T x={235} y={733} center size={18} fill={colors.teal}>HBM3 · 5 堆栈</T>
    <T x={235} y={764} center size={22} fill={colors.teal}>80 GB</T>
    <T x={960} y={280} center size={17} fill={colors.muted}>8 GPC · 66 TPC · 132 SM（画面选取其中两个）</T>
    <path d="M729 496 V535 H1195 V496 M960 535 V591" fill="none" stroke="#acc1d0" strokeWidth="4"/>
    <rect x="764" y="521" width="392" height="31" rx="15" fill="#edf3f8"/>
    <T x={960} y={542} center size={16} fill={colors.muted}>片上互连</T>
    <Box x={665} y={591} w={590} h={112} theme="purple" active={['memoryl2','l2miss','l2hit','hitreturn'].includes(kind??'')}>
      <T x={694} y={638} size={26} fill={colors.purple}>L2 缓存</T><T x={694} y={671} size={18} fill={colors.muted}>50 MB · 多个 SM 可访问</T>
    </Box>
    <T x={960} y={755} center size={17} fill={colors.muted}>显存控制器位于 GPU 芯片内 · 10 个 512 位控制器 · 连接为示意</T>
   </g>
   {smX.map((x,i)=><g key={x} opacity={focus?1-ease(zoom*(i===0?1.9:2.4))*.98:1}>
    <Box x={x} y={smY} w={smW} h={smH} theme="blue" active={mode==='sm'||(focus&&i===0)||kind===(i===0?'l1miss':'request2')}>
      <T x={x+24} y={340} size={27} fill={colors.blue}>{`SM ${i+1}`}</T>
      <T x={x+24} y={379} size={17} fill={colors.muted}>执行线程与计算</T>
      <Box x={x+20} y={416} w={240} h={62} theme="purple" active={kind==='memoryl1'||(i===0?kind==='l1miss':l1Miss2)}>
       <T x={x+37} y={441} size={17} fill={colors.purple}>L1 数据缓存</T>
       {memory&&((i===0?l1Warm:l1Warm2)?<T x={x+223} y={467} size={16} center fill={colors.teal}>A</T>:<T x={x+223} y={466} size={15} center fill={colors.muted}>空</T>)}
      </Box>
    </Box>
   </g>)}
   {memory&&<g opacity={1-zoom}>
    <Badge x={240} y={658} label="原数据 A"/>
    {cached&&<Badge x={1070} y={643} label="副本 A" theme="purple"/>}
    {cue('memreturn').done&&<Badge x={787} y={392} label="已取到 A"/>}
    {done2&&<Badge x={1253} y={392} label="已取到 A"/>}
    {kind==='l2hit'&&<Badge x={960} y={643} label="L2 命中" theme="purple"/>}
    {path&&kind&&cue(kind).active&&<Travel points={path} p={p} request={!returning} label={returning?'数据 A':'请求 A'}/>}
   </g>}
  </g>
  {mode==='hbm'&&<g opacity={hbmProgress}>
   {trainingData.map((value,i)=><g key={value} opacity={i<hbmItems?1:.32}><Badge x={340+i*310} y={849} width={239} label={value} theme="teal"/></g>)}
  </g>}
  {memory&&!focus&&<>
   <T x={122} y={835} size={25}>{phase?.[1]??'一次读取会访问到哪一级存储？'}</T>
   <Badge x={1550} y={821} label="请求 A" theme="orange" request/><Badge x={1680} y={821} label="数据 A"/>
   {headings.map(([a,b],i)=><g key={a} opacity={phase&&phase[3]===i?1:.58}><rect x={121+i*337} y={863} width="314" height="42" rx="10" fill={phase&&phase[3]===i?'#deebf6':'#eef3f7'}/><T x={138+i*337} y={890} size={17}>{a} · {b}</T></g>)}
  </>}
  {mode==='intro'&&<T x={123} y={874} size={22} fill={colors.muted}>片上计算与缓存 · HBM 显存 · PCIe 5.0 / NVLink 4</T>}
  {mode==='sm'&&<T x={123} y={866} size={24} fill={colors.blue}>多个 SM 并行执行计算，各有自己的 L1 数据缓存。</T>}
  {focus&&<>
   <g opacity={zoom>.68?0:ease(zoom*8)} fill="none" stroke={colors.blue} strokeWidth="3" strokeDasharray="11 8"><path d={`M${smX[0]} ${smY} L${lerp(smX[0],160,zoom)} ${lerp(smY,221,zoom)}`}/><path d={`M${smX[0]+smW} ${smY+smH} L${lerp(smX[0]+smW,1760,zoom)} ${lerp(smY+smH,844,zoom)}`}/></g>
   <g opacity={1-ease((zoom-.1)/.65)}><T x={126} y={865} size={25} fill={colors.blue}>选中 SM 1，放大它的内部结构。</T></g>
   <g opacity={ease((zoom-.08)/.46)} transform={`translate(${lerp(smX[0],144,zoom)} ${lerp(smY,220,zoom)}) scale(${lerp(.175,1,zoom)} ${lerp(.31,1,zoom)})`}><SMDetail/></g>
  </>}
 </Stage>;
}

const detailRows=[['L0 指令缓存','gray'],['Warp 调度 / 指令分发','blue'],['寄存器组','purple'],['FP32 / INT32 / FP64','orange'],['第 4 代 Tensor Core','teal'],['Load/Store 与 SFU','gray']] as const;

export function SMDetail({focus}:{focus?:'tensor'|'cuda'|'register'|'shared'}){
 const target=focus==='tensor'?4:focus==='cuda'?3:focus==='register'?2:-1;
 return <>
  <rect width="1632" height="650" rx="22" fill="#fff" stroke="#aecbdf" strokeWidth="3"/>
  <T x={28} y={44} size={29} fill={colors.blue}>SM 1 · 四个处理分区</T>
  <T x={1604} y={42} size={17} fill={colors.muted} center={false} weight={500} ><tspan textAnchor="end">每分区一个 Tensor Core</tspan></T>
  <Box x={26} y={62} w={1580} h={47} theme="blue"><T x={816} y={92} center size={20} fill={colors.blue}>L1 指令缓存 · 存指令</T></Box>
  {[0,1,2,3].map(i=>{const x=26+i*401;return <g key={i}>
   <rect x={x} y={130} width="377" height="342" rx="13" fill="#f6f9fc" stroke="#d6e2eb" strokeWidth="2"/>
   <T x={x+16} y={163} size={20}>{`分区 ${i+1}`}</T>
   {detailRows.map(([name,theme],row)=><g key={name} opacity={target>=0&&target!==row ? .60 : 1}>
    <Box x={x+14} y={176+row*46} w={349} h={38} theme={theme} active={target===row}/>
    <T x={x+188} y={201+row*46} center size={17} fill={palette[theme][2]}>{name}</T>
   </g>)}
  </g>;})}
  <Box x={26} y={488} w={1580} h={44} theme="gray"><T x={816} y={517} center size={19} fill={colors.muted}>TMA · 异步搬运张量数据</T></Box>
  <Box x={26} y={547} w={1580} h={81} theme="purple" active={focus==='shared'}>
   <T x={51} y={579} size={20} fill={colors.purple}>每个 SM · 256 KB 组合资源</T>
   <T x={51} y={605} size={16} fill={colors.muted}>纹理单元 × 4</T>
   <Badge x={788} y={588} label="L1 数据 / 纹理缓存" theme="purple" width={422}/>
   <Badge x={1317} y={588} label="共享内存，最多配置 228 KB / SM" theme="teal" width={520}/>
  </Box>
 </>;
}

export function DetailViewV3({focus}:{focus?:'tensor'|'cuda'|'register'|'shared'}){
 return <Stage title="放大一个 SM" sub="调度、计算与存储资源 · H100 Hopper"><g transform="translate(144 220)"><SMDetail focus={focus}/></g>
  {focus==='register'&&<T x={146} y={907} size={22} fill={colors.purple}>寄存器暂存线程的操作数和中间结果，通常由编译器分配。</T>}
 </Stage>;
}
