import type {ReactNode} from 'react';
import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {OptionalAudio} from '../components/OptionalAudio';
import {Badge,Box,DetailViewV3,OverviewV3,Stage,T,colors,ease} from './H100ArchitectureV3';
import type {Cue} from './H100ArchitectureV3';
import {SharedViewV3} from './H100SharedV3';
import {H100OverviewV10} from './H100OverviewV10';
import {H100ComputeV10} from './H100ComputeV10';
import {H100NvlinkV10,H100PcieV10,H100ClusterV10} from './H100InterconnectV10';
import timeline from '../../content/E02/h100-lesson-yunxi-v3-timeline.json';

type Scene=typeof timeline.scenes[number];
const events=new Map(timeline.events.map(item=>[item.kind,item]));

const event=(kind:string,frame:number):Cue=>{
 const e=events.get(kind);
 if(!e)throw Error(`Missing H100 v3 cue: ${kind}`);
 return {active:frame>=e.start&&frame<e.end,done:frame>=e.end,p:ease((frame-e.start)/(e.end-e.start))};
};

function FlowRecap({cue}:{cue:(kind:string)=>Cue}){
 const beats=[
  ['flowread','读取','全局内存 → GPU','从显存取出计算需要的输入和参数。'],
  ['flowcompute','复用','共享内存','线程块可以重复读取事先放入的输入块。'],
  ['flowtensor','计算','Tensor Core','符合条件的输入和权重参与矩阵乘加。'],
  ['flowregister','暂存','寄存器','暂存线程正在使用的部分中间值。'],
  ['flowwrite','写回','全局内存','写回后续计算还需要使用的结果。'],
 ] as const;
 const current=beats.reduce((found,[key],i)=>cue(key).active||cue(key).done?i:found,-1);
 return <Stage title="把数据流连起来看" sub="以一次计算为例 · 实际访问路径取决于程序和缓存状态">
  <T x={130} y={279} size={26}>输入和参数在 HBM，计算在 SM 中完成</T>
  {beats.map(([key,verb,node],i)=>{
   const x=130+i*336,active=i===current,done=cue(key).done;
   return <g key={key} opacity={active||done?1:.68}>
    <Box x={x} y={400} w={298} h={203} theme={i===0||i===4?'teal':i===2?'orange':'purple'} active={active}>
      <T x={x+27} y={455} size={22} fill={colors.muted}>{`0${i+1} · ${verb}`}</T>
      <T x={x+27} y={534} size={32}>{node}</T>
    </Box>
    {i<4&&<T x={x+316} y={508} center size={25} fill={colors.muted}>→</T>}
    {active&&<rect x={x+17} y="585" width={264*cue(key).p} height="5" rx="2.5" fill={colors.blue}/>}
   </g>;
  })}
  <T x={132} y={733} size={26} fill={colors.blue}>{current>=0?beats[current][3]:'每个计算阶段按需读取和暂存数据。'}</T>
  <Badge x={228} y={812} label="功能路径示意" width={190} theme="gray"/>
 </Stage>;
}

function References(){
 const refs=[['NVIDIA H100 Tensor Core GPU Architecture','GH100 结构、H100 SXM5 规格与 SM 内部分区'],['NVIDIA Hopper Tuning Guide','L1 数据缓存、共享内存与每个 SM 的容量配置'],['NVIDIA Nsight Compute Profiling Guide / CUDA Programming Guide','缓存层次、读取路径、线程块共享内存及同步'],['NVIDIA Fabric Manager User Guide','HGX H100 八卡与 NVSwitch 拓扑']];
 return <AbsoluteFill style={{background:'#f6f9fc',padding:'70px 96px 0',fontFamily:'Microsoft YaHei, sans-serif',color:colors.ink}}>
  <div style={{fontSize:42,fontWeight:800,marginBottom:22}}>参考资料</div>
  {refs.map(([name,detail])=><div key={name} style={{borderLeft:`5px solid ${colors.blue}`,background:'#fff',marginBottom:18,borderRadius:12,padding:'24px 31px'}}><div style={{fontSize:28,fontWeight:800}}>{name}</div><div style={{fontSize:21,color:colors.muted,marginTop:8}}>{detail}</div></div>)}
  <div style={{fontSize:22,color:colors.muted,marginTop:17}}>模块摆放、截取的控制器和数据路径用于说明功能关系。</div>
 </AbsoluteFill>;
}

function SceneVisual({scene,frame,fps,compactOpening}:{scene:Scene;frame:number;fps:number;compactOpening:boolean}){
 const cue=(kind:string)=>event(kind,frame);
 const local=frame-scene.from;
 switch(scene.id){
  case 'intro': return compactOpening?<H100OverviewV10 compactOpening/>:<OverviewV3 mode="intro" cue={cue}/>;
  case 'sm': case 'memory': return <OverviewV3 mode={scene.id} cue={cue}/>;
  case 'hbm': {
   const items=['模型参数','激活','梯度','输入数据','优化器状态'];
   const at=local*1000/fps;
   const progress=scene.captions.find(c=>c.text.includes('训练时'))?.startMs??0;
   const shown=items.filter(label=>scene.captions.some(c=>c.startMs<=at&&c.text.includes(label))).length;
   return <OverviewV3 mode="hbm" cue={cue} hbmItems={shown} hbmProgress={ease((at-progress)/420)}/>;
  }
  case 'zoom': return <OverviewV3 mode="zoom" cue={cue} zoom={cue('zoom').p}/>;
  case 'tensor': case 'cuda': {
   const movement=events.get(scene.id)!;
   const example=ease((frame-(movement.start-10))/16);
   return <><DetailViewV3 focus={scene.id}/>{example>0&&<AbsoluteFill style={{opacity:example}}><H100ComputeV10 scene={scene.id} state={cue(scene.id)}/></AbsoluteFill>}</>;
  }
  case 'register': return <DetailViewV3 focus="register"/>;
  case 'shared': return <SharedViewV3 cue={cue}/>;
  case 'flow': return <FlowRecap cue={cue}/>;
  case 'nvlink': return <H100NvlinkV10 links={cue('nvlinks')} transfer={cue('nvpacket')}/>;
  case 'pcie': return <H100PcieV10 input={cue('pcieinput')} network={cue('pcienet')}/>;
  case 'cluster': return <H100ClusterV10 transfer={cue('clustertransfer')}/>;
  case 'refs': return <References/>;
  default: throw Error(`Unknown H100 v3 scene: ${scene.id}`);
 }
}

function Picture({compactOpening}:{compactOpening:boolean}){
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const index=timeline.scenes.findIndex(scene=>frame>=scene.from&&frame<scene.from+scene.frames);
 const scene=timeline.scenes[index];
 const previous=index>0?timeline.scenes[index-1]:undefined;
 const incoming=previous?ease((frame-scene.from)/(fps*.48)):1;
 const showPrevious=previous&&incoming<1;
 const layer=(view:ReactNode,opacity:number)=><AbsoluteFill style={{opacity}}>{view}</AbsoluteFill>;
 return <AbsoluteFill style={{background:'#f6f9fc'}}>
  {showPrevious&&<SceneVisual scene={previous} frame={scene.from-1} fps={fps} compactOpening={compactOpening}/>}
  {layer(<SceneVisual scene={scene} frame={frame} fps={fps} compactOpening={compactOpening}/>,incoming)}
 </AbsoluteFill>;
}

function Captions(){
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const scene=timeline.scenes.find(s=>frame>=s.from&&frame<s.from+s.frames);
 const ms=scene?(frame-scene.from)*1000/fps:0;
 const caption=scene?.captions.find(c=>ms>=c.startMs&&ms<c.endMs);
 return <AbsoluteFill style={{pointerEvents:'none',fontFamily:'Microsoft YaHei, sans-serif'}}>
  {caption&&<div style={{position:'absolute',left:90,right:90,bottom:45,textAlign:'center',fontSize:31,fontWeight:700,color:colors.ink}}>{caption.text}</div>}
  <div style={{position:'absolute',left:81,bottom:14,fontSize:15,color:colors.muted}}>H100 SXM5 80 GB · 硬件功能示意</div>
  <div style={{position:'absolute',left:0,bottom:0,width:`${(frame+1)/timeline.frames*100}%`,height:5,background:colors.teal}}/>
 </AbsoluteFill>;
}

export const H100LessonYunxiV3=({compactOpening=false}:{compactOpening?:boolean})=> <AbsoluteFill>
 <Picture compactOpening={compactOpening}/>
 <Captions/>
 {timeline.scenes.map(scene=><Sequence key={scene.id} name={scene.id} from={scene.from+6} durationInFrames={scene.frames-6}>
  <OptionalAudio file={`generated/E02-H100-YunxiLocalV3/${scene.id}.wav`}/>
 </Sequence>)}
</AbsoluteFill>;
