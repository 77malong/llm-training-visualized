import {AbsoluteFill} from 'remotion';
export type CollectiveKind='tree'|'ring'|'double';
export const ncclCommit='3e46c089f4ae4732722a419eb6096aead7e47a30';
const papers={
 tree:{authors:'R. Thakur · R. Rabenseifner · W. Gropp',title:'Optimization of Collective Communication Operations in MPICH',journal:'International Journal of High Performance Computing Applications 19(1), 49–66 (2005)',doi:'10.1177/1094342005051521',scope:'§4–5：树形归约、广播与消息大小的取舍；具体父子编号依据下方代码'},
 ring:{authors:'P. Patarasuk · X. Yuan',title:'Bandwidth optimal all-reduce algorithms for clusters of workstations',journal:'Journal of Parallel and Distributed Computing 69(2), 117–124 (2009)',doi:'10.1016/j.jpdc.2008.09.002',scope:'§4.1：逻辑环分块 Reduce-Scatter + All-Gather；带宽结论有模型前提'},
 double:{authors:'P. Sanders · J. Speck · J. L. Träff',title:'Two-tree algorithms for full bandwidth broadcast, reduction and scan',journal:'Parallel Computing 35(12), 581–594 (2009)',doi:'10.1016/j.parco.2009.09.001',scope:'双树并行、数据分工的理论来源；期刊元数据与公开摘要已核对'}
};
export function SourceRibbon({kind}:{kind:CollectiveKind}){return <div style={{position:'absolute',left:65,bottom:12,fontSize:15,color:'#78889a'}}>依据：{kind==='ring'?'Patarasuk & Yuan, JPDC 2009 · runRing':kind==='tree'?'Thakur et al., IJHPCA 2005 · ncclGetBtree / runTreeUpDown':'Sanders et al., Parallel Computing 2009 · ncclGetDtree'} · NCCL {ncclCommit.slice(0,12)} · 完整出处见片尾</div>;}
export function ReferenceScreen({kind,caption}:{kind:CollectiveKind;caption?:string}){
 const p=papers[kind];return <AbsoluteFill style={{background:'#f5f7fb',fontFamily:'Microsoft YaHei, sans-serif',color:'#203347',padding:'65px 95px'}}>
 <div style={{fontSize:42,fontWeight:800}}>原理参考与代码出处</div>
 <div style={{marginTop:30,padding:28,background:'white',borderRadius:20,border:'2px solid #d8e1eb'}}>
 <div style={{fontSize:22,color:'#009c9b',fontWeight:700}}>正式期刊论文</div><div style={{fontSize:24,marginTop:12}}>{p.authors}</div>
 <div style={{fontSize:28,fontWeight:700,marginTop:10}}>{p.title}</div><div style={{fontSize:23,marginTop:12}}>{p.journal}</div>
 <div style={{fontSize:23,marginTop:12}}>DOI：{p.doi}</div><div style={{fontSize:20,color:'#78889a',marginTop:12}}>{p.scope}</div>
 </div>
 <div style={{marginTop:24,padding:28,background:'white',borderRadius:20,border:'2px solid #d8e1eb'}}>
 <div style={{fontSize:22,color:'#009c9b',fontWeight:700}}>NVIDIA / nccl · github.com/NVIDIA/nccl</div>
 <div style={{fontSize:23,marginTop:12}}>固定 commit：{ncclCommit}</div>
 {kind!=='ring'?<div style={{fontSize:25,marginTop:15}}>src/graph/trees.cc → {kind==='tree'?'ncclGetBtree(8, rank)':'ncclGetBtree + ncclGetDtree（偶数镜像）'}</div>:null}
 <div style={{fontSize:25,marginTop:15}}>src/device/all_reduce.h → {kind==='ring'?'runRing':'runTreeUpDown / runTreeSplit'}</div>
 <div style={{fontSize:21,color:'#78889a',marginTop:18}}>{kind==='ring'?'按单通道逻辑次序演示；实际 chunk 对齐、通道和物理路线由实现决定。':'八个逻辑参与者画成 GPU；不宣称单机八卡实际通道必然采用此树。'}</div>
 {kind==='double'?<div style={{fontSize:18,color:'#78889a',marginTop:12}}>工程补充：NVIDIA Technical Blog，NCCL 2.4，2019；论文全文链接本次未能访问。</div>:null}
 </div>
 <div style={{position:'absolute',bottom:56,left:70,right:70,textAlign:'center',fontSize:29,fontWeight:600}}>{caption??''}</div>
 </AbsoluteFill>;
}
