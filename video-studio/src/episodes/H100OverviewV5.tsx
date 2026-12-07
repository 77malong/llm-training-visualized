import {AbsoluteFill} from 'remotion';
import {GpuCard} from '../components/GpuCard';

const ink='#192d40',muted='#627a8e';
export const H100OverviewV5=()=> <AbsoluteFill style={{fontFamily:'Microsoft YaHei, sans-serif',background:'#eef2f6'}}>
 <svg width="1920" height="1080" viewBox="0 0 1920 1080">
  <rect width="1920" height="1080" fill="#eef2f6"/>
  <text x="90" y="70" fontSize="40" fontWeight="800" fill={ink}>H100 SXM5 · 一张训练显卡</text>
  <text x="90" y="105" fontSize="19" fill={muted}>80 GB HBM3 版本　/　模块与芯片内部功能示意</text>
  <GpuCard x={80} y={135} width={1760} height={822} id="0" status="H100 SXM5 · 模块示意" accent="#ccd9e4">
   <rect x="110" y="211" width="1192" height="634" rx="23" fill="#233738" stroke="#8ca4a3" strokeWidth="3"/>
   <text x="145" y="252" fontSize="23" fontWeight="700" fill="#e1eded">显卡模块 / 电路板</text>
   <rect x="142" y="270" width="1128" height="48" rx="10" fill="#fae2b7" stroke="#e4ab54" strokeWidth="2"/>
   <text x="706" y="302" textAnchor="middle" fontSize="21" fontWeight="700" fill="#80531b">供电电路 · 为 GPU 芯片和显存供电</text>
   <text x="165" y="365" fontSize="20" fontWeight="700" fill="#c4dddc">同一封装内的两个部分 · 不同芯片，分别绘制</text>
   <rect x="160" y="390" width="175" height="332" rx="15" fill="#d9ebea" stroke="#91bdbb" strokeWidth="2"/>
   <rect x="350" y="390" width="692" height="332" rx="15" fill="#17324a" stroke="#83a6c1" strokeWidth="3"/>
   <text x="380" y="426" fontSize="25" fontWeight="800" fill="white">GPU 芯片 · Hopper</text>
   <rect x="370" y="444" width="650" height="140" rx="11" fill="#dce8fb" stroke="#8daade" strokeWidth="2"/>
   <text x="390" y="475" fontSize="20" fontWeight="700" fill="#365882">SM 计算单元 × 132</text>
   {[0,1,2,3].map(i=><g key={i}><rect x={390+i*125} y="492" width="106" height="67" rx="8" fill={i===3?'#3976aa':'#7997d1'}/><text x={443+i*125} y="534" textAnchor="middle" fontSize="21" fontWeight="700" fill="white">SM</text></g>)}
   <text x="945" y="535" textAnchor="middle" fontSize="32" fontWeight="700" fill="#5a76a4">···</text>
   <rect x="370" y="598" width="310" height="94" rx="10" fill="#cbbbe7" stroke="#997bc7" strokeWidth="2"/><text x="525" y="636" textAnchor="middle" fontSize="22" fontWeight="700" fill="#4e3b77">L2 缓存</text><text x="525" y="666" textAnchor="middle" fontSize="17" fill="#5a4a7b">芯片内暂存数据</text>
   <rect x="694" y="598" width="326" height="94" rx="10" fill="#a8d9cb" stroke="#66b29e" strokeWidth="2"/><text x="857" y="636" textAnchor="middle" fontSize="22" fontWeight="700" fill="#245f56">显存控制器</text><text x="857" y="666" textAnchor="middle" fontSize="17" fill="#35776b">管理 HBM 数据读写</text>
   {[0,1,2,3,4].map(i=>{const x=172,y=401+i*61;return <g key={i}><rect x={x} y={y} width="151" height="54" rx="9" fill="#8dd5cd" stroke="#249b94" strokeWidth="2"/><text x={x+75} y={y+25} textAnchor="middle" fontSize="19" fontWeight="800" fill="#075e59">HBM3</text><text x={x+75} y={y+44} textAnchor="middle" fontSize="14" fill="#176c65">显存堆栈 {i+1}</text></g>})}
   <rect x="142" y="767" width="320" height="48" rx="10" fill="#f3b5a8"/><text x="302" y="798" textAnchor="middle" fontSize="20" fontWeight="700" fill="#773f34">SXM 与底板连接</text>
   <rect x="476" y="767" width="385" height="48" rx="10" fill="#b8d7ef"/><text x="668" y="798" textAnchor="middle" fontSize="20" fontWeight="700" fill="#28567a">NVLink · GPU 互连</text>
   <rect x="875" y="767" width="395" height="48" rx="10" fill="#e6c5dc"/><text x="1072" y="798" textAnchor="middle" fontSize="20" fontWeight="700" fill="#743b65">PCIe · 系统互连</text>
   <rect x="1320" y="211" width="483" height="445" rx="19" fill="#f8fafc" stroke="#cddbe5" strokeWidth="2"/>
   <text x="1345" y="250" fontSize="25" fontWeight="800" fill={ink}>放大一个 SM</text>
   <text x="1345" y="281" fontSize="16" fill={muted}>H100 的 SM 内含这些功能单元</text>
   {[{title:'Tensor Core',desc:'加速矩阵乘法',c:'#e79a62'},{title:'CUDA Core',desc:'执行通用数值运算',c:'#7da5df'},{title:'寄存器',desc:'线程计算的临时数据',c:'#ad98d6'},{title:'共享内存',desc:'线程块内共享和复用数据',c:'#83c6ad'}].map((v,i)=>{const x=1345+(i%2)*215,y=305+Math.floor(i/2)*155;return <g key={i}><rect x={x} y={y} width="200" height="136" rx="12" fill={v.c} fillOpacity=".16" stroke={v.c} strokeWidth="2"/><circle cx={x+22} cy={y+28} r="7" fill={v.c}/><text x={x+38} y={y+35} fontSize="20" fontWeight="700" fill={ink}>{v.title}</text>{Array.from({length:6},(_,j)=><rect key={j} x={x+20+j*22} y={y+55} width="14" height="12" rx="2" fill={v.c} opacity=".75"/>)}<text x={x+18} y={y+112} fontSize="16" fill={muted}>{v.desc}</text></g>})}
   <path d="M871 492 L1320 305 M871 559 L1320 597" fill="none" stroke="white" strokeWidth="9" opacity=".85"/>
   <path d="M871 492 L1320 305 M871 559 L1320 597" fill="none" stroke="#245b8a" strokeWidth="4" strokeDasharray="13 8"/>
   <rect x="1320" y="673" width="483" height="172" rx="19" fill="#edf2f6" stroke="#cddbe5" strokeWidth="2"/>
   <text x="1345" y="708" fontSize="21" fontWeight="700" fill={ink}>服务器中的连接（示例）</text>
   <rect x="1344" y="724" width="72" height="42" rx="8" fill="#d7e1eb"/><text x="1380" y="751" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink}>GPU</text><text x="1422" y="750" fontSize="18" fill={muted}>↔</text><rect x="1444" y="724" width="98" height="42" rx="8" fill="#b8d7ef"/><text x="1493" y="751" textAnchor="middle" fontSize="16" fontWeight="700" fill="#28567a">NVLink</text><text x="1548" y="750" fontSize="18" fill={muted}>↔</text><text x="1574" y="751" fontSize="16" fill={muted}>GPU / NVSwitch</text>
   <rect x="1344" y="777" width="72" height="42" rx="8" fill="#d7e1eb"/><text x="1380" y="804" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink}>GPU</text><text x="1422" y="803" fontSize="18" fill={muted}>↔</text><rect x="1444" y="777" width="98" height="42" rx="8" fill="#e6c5dc"/><text x="1493" y="804" textAnchor="middle" fontSize="16" fontWeight="700" fill="#743b65">PCIe</text><text x="1548" y="803" fontSize="18" fill={muted}>↔</text><rect x="1573" y="777" width="72" height="42" rx="8" fill="#f4ddb6"/><text x="1609" y="804" textAnchor="middle" fontSize="16" fontWeight="700" fill="#80531b">网卡</text><text x="1651" y="803" fontSize="18" fill={muted}>↔</text><text x="1674" y="794" fontSize="15" fill={muted}>以太网 /</text><text x="1674" y="813" fontSize="15" fill={muted}>InfiniBand</text>
   <text x="142" y="905" fontSize="19" fill={muted}>HBM 存放示例：参数、输入、激活、梯度；实际存放取决于训练方案</text>
  </GpuCard>
  <text x="90" y="1001" fontSize="17" fill={muted}>五个 HBM 方块表示五组堆栈，不标识物理位置；接口位置与连接方式按服务器拓扑而定。</text>
  <text x="90" y="1033" fontSize="16" fill={muted}>依据：NVIDIA Hopper Architecture In-Depth · H100 SXM5 80 GB</text>
 </svg>
</AbsoluteFill>;
