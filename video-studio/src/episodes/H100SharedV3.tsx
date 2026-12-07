import {Badge,Box,Stage,T,Travel,colors,ease} from './H100ArchitectureV3';
import type {Cues,Point} from './H100ArchitectureV3';

const register1:Point=[779,426];
const register2:Point=[1313,426];
const shared:Point=[1195,702];
const firstWrite:Point[]=[register1,[779,519],[1055,519],[1055,651],shared];
const secondRead:Point[]=[shared,[1313,651],[1313,519],register2];
const threads=[{x:522,register:register1},{x:1056,register:register2}];

export function SharedViewV3({cue}:{cue:Cues}){
 const load=cue('sharedload'),store=cue('sharedstore'),sync=cue('sharedsync'),read=cue('sharedread');
 const phase=read.active||read.done?3:sync.active||sync.done?2:store.active||store.done?1:0;
 const read1=ease(read.p*1.63),read2=ease((read.p-.38)*1.62);
 const status=[['加载','线程 1 先把数据 A 读到自己的寄存器。'],['写入','线程 1 将 A 写入线程块的共享内存。'],['同步','线程块里的所有线程都到达同步点，才继续执行。'],['读取','两个线程分别读到 A，共享内存里的 A 留在原处。']];
 return <Stage title="共享内存怎样让线程复用数据" sub="SM 1 内的一个线程块 · 画面选取其中两个线程">
  <Box x={445} y={212} w={1335} h={595} theme="blue">
   <T x={479} y={257} size={26} fill={colors.blue}>SM 1 · 正在执行的线程块</T>
   <Box x={477} y={280} w={1271} h={248} theme="gray">
    {threads.map(({x,register:[rx,ry]},i)=>{
     const hasValue=i===0?load.done:read.done||read2>.98;
     return <g key={i}>
      <Box x={x} y={305} w={514} h={190} theme="blue" active={i===0?load.active||store.active:read.active}/>
      <T x={x+23} y={344} size={23} fill={colors.blue}>{`线程 ${i+1}`}</T>
      <Box x={x+22} y={366} w={470} h={93} theme="purple">
       <T x={x+42} y={399} size={18} fill={colors.purple}>线程私有寄存器</T>
       {hasValue?<Badge x={rx} y={ry} label="A" width={64} theme="purple"/>:<T x={rx} y={ry+4} size={17} fill={colors.muted} center>等待数据</T>}
      </Box>
     </g>;
    })}
    <T x={1640} y={410} size={16} fill={colors.muted} center>其余线程</T><T x={1640} y={443} size={24} fill={colors.muted} center>···</T>
   </Box>
   <Box x={477} y={551} w={1271} h={229} theme="purple" active={read.done}>
    <T x={506} y={586} size={20} fill={colors.purple}>L1 数据 / 纹理缓存和共享内存使用同一组 256 KB 片上存储资源</T>
    <Box x={506} y={615} w={391} h={133} theme="purple" active={read.done}>
     <T x={701} y={660} size={24} fill={colors.purple} center> L1 数据 / 纹理缓存</T>
     <T x={701} y={699} size={18} fill={colors.muted} center>由硬件按缓存策略管理</T>
    </Box>
    <Box x={918} y={615} w={797} h={133} theme="teal" active={store.active||sync.active||read.active||read.done}>
     <T x={948} y={654} size={24} fill={colors.teal}>共享内存</T>
     <T x={948} y={682} size={17} fill={colors.muted}>由程序安排读写</T>
     <Badge x={1195} y={702} label={store.done?'A':'空'} width={67} theme={store.done?'teal':'gray'}/>
     {store.done&&<T x={1250} y={709} size={17} fill={colors.teal}>{read.done?'原数据仍在':'已写入'}</T>}
    </Box>
   </Box>
  </Box>
  <Box x={128} y={280} w={277} h={248} theme="teal" active={load.active}>
   <T x={266} y={330} center size={23} fill={colors.teal}>全局内存</T>
   <T x={266} y={371} center size={17} fill={colors.muted}>数据 A 的来源</T>
   <Badge x={266} y={425} label="原数据 A"/>
   <T x={266} y={485} center size={15} fill={colors.muted}>加载路径沿用上一节示意</T>
  </Box>
  {load.active&&<Travel points={[[318,426],[422,426],[422,449],[700,449],register1]} p={load.p}/>}
  {store.active&&<Travel points={firstWrite} p={store.p}/>}
  {sync.active&&<g opacity={ease(sync.p*4)}>
   <rect x="530" y="501" width="1166" height="28" rx="12" fill="#fff0da" stroke="#c98342" strokeWidth="2"/>
   <T x={1113} y={521} size={17} fill={colors.orange} center>线程块同步 · 等待所有线程到达</T>
   <Badge x={1530} y={702} label="写入完成" theme="orange" width={135}/>
  </g>}
  {read.active&&read1<1&&<Travel points={[...firstWrite].reverse()} p={read1} label="A 的副本"/>}
  {read.active&&read2>0&&read2<1&&<Travel points={secondRead} p={read2} label="A 的副本"/>}
  {read.active&&read1>=1&&<Badge x={955} y={425} label="已读到 A" theme="teal"/>}
  {read.done&&<><Badge x={955} y={425} label="已读到 A" theme="teal"/><Badge x={1489} y={425} label="已读到 A" theme="teal"/></>}
  <T x={128} y={853} size={23}>{status[phase][1]}</T>
  {status.map(([name],i)=><g key={name}><rect x={128+i*404} y="871" width="380" height="36" rx="9" fill={i===phase?'#dfedf6':'#eef3f7'}/><T x={148+i*404} y={896} size={17} fill={i===phase?colors.blue:colors.muted}>{`${i+1} · ${name}`}</T></g>)}
 </Stage>;
}
