import fs from 'node:fs';
const edit=(path,fn)=>{const old=fs.readFileSync(path,'utf8'),next=fn(old);if(next===old)throw Error('No change: '+path);fs.writeFileSync(path,next)};
edit('src/episodes/H100OverviewV10.tsx',s=>s.replaceAll('>SXM</text>','>GPU</text>'));
edit('src/episodes/H100LessonV10.tsx',s=>{
 s=s.slice(0,s.indexOf('function Cores('))+s.slice(s.indexOf('function Storage('));
 s=s.slice(0,s.indexOf('function Cluster('))+s.slice(s.indexOf('function Overview('));
 return s.replace('<Cores f={f} scene={s.id}/>','<H100ComputeV10 scene={s.id} state={event(s.id,f)}/>')
  .replace("s.id==='cluster'?<Cluster f={f}/>","s.id==='nvlink'?<H100NvlinkV10 links={event('nvlinks',f)} transfer={event('nvpacket',f)}/>:s.id==='pcie'?<H100PcieV10 input={event('pcieinput',f)} network={event('pcienet',f)}/>:s.id==='cluster'?<H100ClusterV10 transfer={event('clustertransfer',f)}/>")
  .replace("timeline.preview&&['intro','flow','cluster'].includes(s.id)","timeline.preview&&['nvlink','pcie','cluster'].includes(s.id)")
  .replace('<b>NVIDIA · CUDA Programming Guide</b><br/>线程、寄存器、共享内存与 GPU 内存层次','<b>NVIDIA · CUDA Programming Guide / Fabric Manager User Guide</b><br/>GPU 内存层次与 HGX H100 八卡互连拓扑');
});
