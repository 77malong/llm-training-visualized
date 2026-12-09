import {AbsoluteFill} from 'remotion';
import {GpuCard} from '../components/GpuCard';

const ink='#192d40',muted='#627a8e';
export const H100OverviewV10=({compactOpening=false}:{compactOpening?:boolean})=> <AbsoluteFill style={{fontFamily:'Microsoft YaHei, sans-serif',background:'#f7f9fc'}}>
 <svg width="1920" height="1080" viewBox="0 0 1920 1080">
  <rect width="1920" height="1080" fill="#f7f9fc"/>
  <text x="90" y="70" fontSize="40" fontWeight="800" fill={ink}>H100 SXM5 · 一张训练显卡</text>
  <text x="90" y="105" fontSize="19" fill={muted}>80 GB HBM3 版本　/　模块与芯片内部功能示意</text>
  <GpuCard x={80} y={135} width={1760} height={822} id="0" status="H100 SXM5 · 模块示意" accent="#ccd9e4">
   <rect x="110" y="211" width="1192" height="634" rx="23" fill="#eef4fa" stroke="#cfdfeb" strokeWidth="2"/>
   <text x="145" y="252" fontSize="23" fontWeight="700" fill="#334f68">显卡内部结构示意图</text>
   <text x="172" y="310" fontSize="20" fontWeight="700" fill="#537087">HBM 显存</text><text x="380" y="310" fontSize="20" fontWeight="700" fill="#537087">GPU 芯片与片上模块</text>
   <rect x="350" y="343" width="898" height="395" rx="15" fill="#e0ecfa" stroke="#a1c1df" strokeWidth="2"/>
   <text x="380" y="380" fontSize="25" fontWeight="800" fill="#234d73">GPU 芯片 · Hopper</text>
   <rect x={compactOpening?513:370} y="397" width={compactOpening?715:858} height="151" rx="11" fill="#f7faff" stroke="#aac2e4" strokeWidth="2"/>
   <text x={compactOpening?533:390} y="428" fontSize="20" fontWeight="700" fill="#365882">SM 计算单元 × 132</text>
   {[0,1,2,3,4].map(i=>{const x=compactOpening?533+i*114:390+i*150;return <g key={i}><rect x={x} y="450" width="106" height="70" rx="8" fill={i===4?'#3976aa':'#7997d1'}/><text x={x+53} y="494" textAnchor="middle" fontSize="21" fontWeight="700" fill="white">SM</text></g>;})}
   <text x="1190" y="495" textAnchor="middle" fontSize="32" fontWeight="700" fill="#5a76a4">···</text>
   {compactOpening?<>
    <path d="M323 378 H337 M323 457 H337 M323 536 H367 M323 615 H337 M323 694 H337 M337 378 V694 M493 635 H513" fill="none" stroke="#6da997" strokeWidth="2.5"/>
    <rect x="367" y="397" width="126" height="311" rx="11" fill="#d5eee6" stroke="#8bcab4" strokeWidth="2"/>
    <text x="430" y="522" textAnchor="middle" fontSize="18" fontWeight="800" fill="#245f56">显存控制器</text>
    <text x="430" y="552" textAnchor="middle" fontSize="16" fill="#35776b">10 × 512 位</text>
    <text x="430" y="577" textAnchor="middle" fontSize="16" fill="#35776b">管理 HBM 读写</text>
    <rect x="513" y="563" width="715" height="145" rx="10" fill="#e7ddf4" stroke="#b8a1db" strokeWidth="2"/>
    <text x="870" y="618" textAnchor="middle" fontSize="24" fontWeight="800" fill="#4e3b77">L2 缓存</text>
    <text x="870" y="650" textAnchor="middle" fontSize="18" fill="#5a4a7b">50 MB · 多个 SM 可以访问</text>
   </>:<>
    <rect x="370" y="563" width="410" height="145" rx="10" fill="#e7ddf4" stroke="#b8a1db" strokeWidth="2"/><text x="575" y="620" textAnchor="middle" fontSize="22" fontWeight="700" fill="#4e3b77">L2 缓存</text><text x="575" y="650" textAnchor="middle" fontSize="17" fill="#5a4a7b">芯片内暂存数据</text>
    <rect x="794" y="563" width="434" height="145" rx="10" fill="#d5eee6" stroke="#8bcab4" strokeWidth="2"/><text x="1011" y="620" textAnchor="middle" fontSize="22" fontWeight="700" fill="#245f56">显存控制器</text><text x="1011" y="650" textAnchor="middle" fontSize="17" fill="#35776b">管理 HBM 数据读写</text>
   </>}
   {[0,1,2,3,4].map(i=>{const x=172,y=343+i*79;return <g key={i}><rect x={x} y={y} width="151" height="70" rx="9" fill="#c4ebe6" stroke="#6dbdb4" strokeWidth="2"/><text x={x+75} y={y+32} textAnchor="middle" fontSize="19" fontWeight="800" fill="#126a62">HBM3</text><text x={x+75} y={y+54} textAnchor="middle" fontSize="14" fill="#28776f">显存堆栈 {i+1}</text></g>})}
   <rect x="142" y="767" width="552" height="48" rx="10" fill="#b8d7ef"/><text x="418" y="798" textAnchor="middle" fontSize="20" fontWeight="700" fill="#28567a">NVLink · GPU 互连</text>
   <rect x="708" y="767" width="562" height="48" rx="10" fill="#e6c5dc"/><text x="989" y="798" textAnchor="middle" fontSize="20" fontWeight="700" fill="#743b65">PCIe · 连接服务器设备</text>
   <rect x="1320" y="211" width="483" height="445" rx="19" fill="#f8fafc" stroke="#cddbe5" strokeWidth="2"/>
   <text x="1345" y="250" fontSize="25" fontWeight="800" fill={ink}>放大一个 SM</text>
   <text x="1345" y="281" fontSize="16" fill={muted}>H100 的 SM 内含这些功能单元</text>
   {[{title:'Tensor Core',desc:'加速矩阵乘法',c:'#e79a62'},{title:'CUDA Core',desc:'执行通用数值运算',c:'#7da5df'},{title:'寄存器',desc:'线程计算的临时数据',c:'#ad98d6'},{title:'共享内存',desc:'线程块内共享和复用数据',c:'#83c6ad'}].map((v,i)=>{const x=1345+(i%2)*215,y=305+Math.floor(i/2)*155;return <g key={i}><rect x={x} y={y} width="200" height="136" rx="12" fill={v.c} fillOpacity=".16" stroke={v.c} strokeWidth="2"/><circle cx={x+22} cy={y+28} r="7" fill={v.c}/><text x={x+38} y={y+35} fontSize="20" fontWeight="700" fill={ink}>{v.title}</text><text x={x+18} y={y+92} fontSize="16" fill={muted}>{v.desc}</text></g>})}
   <path d={compactOpening?'M1095 450 L1320 305 M1095 520 L1320 597':'M1096 450 L1320 305 M1096 520 L1320 597'} fill="none" stroke="white" strokeWidth="9" opacity=".85"/>
   <path d={compactOpening?'M1095 450 L1320 305 M1095 520 L1320 597':'M1096 450 L1320 305 M1096 520 L1320 597'} fill="none" stroke="#245b8a" strokeWidth="4" strokeDasharray="13 8"/>
   <rect x="1320" y="673" width="483" height="172" rx="19" fill="#edf2f6" stroke="#cddbe5" strokeWidth="2"/>
   <text x="1345" y="708" fontSize="21" fontWeight="700" fill={ink}>服务器设备连接（示例）</text>
   <rect x="1342" y="724" width="73" height="42" rx="8" fill="#f3b5a8"/><text x="1378" y="751" textAnchor="middle" fontSize="15" fontWeight="700" fill="#773f34">GPU</text><text x="1419" y="750" fontSize="17" fill={muted}>↔</text><rect x="1444" y="724" width="93" height="42" rx="8" fill="#b8d7ef"/><text x="1490" y="751" textAnchor="middle" fontSize="15" fontWeight="700" fill="#28567a">NVLink</text><text x="1543" y="750" fontSize="17" fill={muted}>↔</text><text x="1570" y="751" fontSize="15" fill={muted}>GPU / NVSwitch</text>
   <rect x="1342" y="777" width="73" height="42" rx="8" fill="#f3b5a8"/><text x="1378" y="804" textAnchor="middle" fontSize="15" fontWeight="700" fill="#773f34">GPU</text><text x="1419" y="803" fontSize="17" fill={muted}>↔</text><rect x="1444" y="777" width="80" height="42" rx="8" fill="#e6c5dc"/><text x="1484" y="804" textAnchor="middle" fontSize="15" fontWeight="700" fill="#743b65">PCIe</text><text x="1529" y="803" fontSize="17" fill={muted}>↔</text><rect x="1552" y="777" width="61" height="42" rx="8" fill="#f4ddb6"/><text x="1582" y="804" textAnchor="middle" fontSize="15" fontWeight="700" fill="#80531b">网卡</text><text x="1618" y="803" fontSize="17" fill={muted}>↔</text><text x="1640" y="794" fontSize="14" fill={muted}>以太网 /</text><text x="1640" y="813" fontSize="14" fill={muted}>InfiniBand</text>
   <text x="142" y="895" fontSize="19" fill={muted}>HBM 存放示例：模型参数、激活、梯度、输入与优化器状态</text>
   <text x="142" y="925" fontSize="17" fill={muted}>{compactOpening?'五个方块对应启用的 HBM 堆栈。模块位置、比例和连线为功能示意。':'堆栈位置、连接关系和比例为示意，服务器拓扑可不同。'}</text>
  </GpuCard>
  {!compactOpening&&<>
   <text x="90" y="1001" fontSize="17" fill={muted}>五个 HBM 方块表示五组堆栈，不标识物理位置；接口位置与连接方式按服务器拓扑而定。</text>
   <text x="90" y="1033" fontSize="16" fill={muted}>依据：NVIDIA Hopper Architecture In-Depth · H100 SXM5 80 GB</text>
  </>}
 </svg>
</AbsoluteFill>;
