import {AbsoluteFill} from 'remotion';
import {GpuCard} from '../components/GpuCard';

// Teaching diagram: grouping and connections are conceptual, not a physical floorplan.
export const H100Overview=()=> <AbsoluteFill style={{background:'#f3f6fa',fontFamily:'Microsoft YaHei, sans-serif'}}>
 <svg width="1920" height="1200" viewBox="0 0 1920 1200">
  <rect width="1920" height="1200" fill="#f3f6fa"/>
  <text x="76" y="75" fontSize="43" fontWeight="800" fill="#203347">H100 SXM5 · 显卡整体示意</text>
  <text x="77" y="115" fontSize="23" fill="#647b8c">80 GB HBM3 版本 · 从模块外观放大到芯片内部</text>
  <GpuCard x={65} y={153} width={1790} height={906} id="0" status="H100 SXM5 · 训练显卡" accent="#cedae5">
   <rect x="105" y="237" width="1205" height="680" rx="28" fill="#24383b" stroke="#91a6a7" strokeWidth="4"/>
   <text x="142" y="278" fontSize="25" fontWeight="700" fill="#d3e1df">显卡模块 / 电路板</text>
   <rect x="140" y="305" width="1135" height="55" rx="12" fill="#fae8c8" stroke="#d4953c" strokeWidth="2"/>
   <text x="708" y="340" textAnchor="middle" fontSize="23" fontWeight="700" fill="#805018">供电电路 · 为芯片和显存供电</text>
   <rect x="160" y="386" width="1095" height="424" rx="20" fill="#dce9e9" stroke="#8fb9b7" strokeWidth="3"/>
   <text x="180" y="421" fontSize="22" fontWeight="700" fill="#486e70">GPU 封装 · GPU 芯片 + HBM 堆栈（位置示意）</text>
   <rect x="390" y="444" width="608" height="331" rx="20" fill="#19354d" stroke="#8db3d1" strokeWidth="3"/>
   <text x="420" y="481" fontSize="27" fontWeight="800" fill="white">GPU 芯片 · Hopper</text>
   <rect x="410" y="503" width="568" height="141" rx="13" fill="#dfeafc" stroke="#819ed8" strokeWidth="2"/>
   <text x="430" y="533" fontSize="20" fontWeight="700" fill="#354f80">SM 计算单元 × 132</text>
   {[0,1,2].map(i=><g key={i}><rect x={430+i*130} y="551" width="115" height="67" rx="9" fill="#7794d3"/><text x={487+i*130} y="593" textAnchor="middle" fontSize="22" fontWeight="700" fill="white">SM</text></g>)}
   <text x="875" y="592" textAnchor="middle" fontSize="29" fontWeight="700" fill="#506ea6">···</text>
   <rect x="410" y="658" width="268" height="83" rx="11" fill="#c7b5e6" stroke="#9176c8" strokeWidth="2"/><text x="544" y="692" textAnchor="middle" fontSize="22" fontWeight="700" fill="#513b80">L2 缓存</text><text x="544" y="720" textAnchor="middle" fontSize="18" fill="#513b80">芯片内暂存数据</text>
   <rect x="690" y="658" width="288" height="83" rx="11" fill="#b5dcd4" stroke="#65a99e" strokeWidth="2"/><text x="834" y="692" textAnchor="middle" fontSize="21" fontWeight="700" fill="#21685f">显存控制器</text><text x="834" y="720" textAnchor="middle" fontSize="18" fill="#21685f">管理 HBM 数据读写</text>
   {[0,1,2,3,4].map(i=>{const x=i<2?190:1013,y=465+(i<2?i:i-2)*103;return <g key={i}><rect x={x} y={y} width="174" height="87" rx="10" fill="#9ad8d1" stroke="#259f99" strokeWidth="2"/><text x={x+87} y={y+36} textAnchor="middle" fontSize="22" fontWeight="800" fill="#075e59">HBM3</text><text x={x+87} y={y+64} textAnchor="middle" fontSize="17" fill="#075e59">显存堆栈</text></g>})}
   <rect x="430" y="830" width="285" height="53" rx="10" fill="#f2b7aa" stroke="#c96957" strokeWidth="2"/><text x="572" y="864" textAnchor="middle" fontSize="21" fontWeight="700" fill="#813e33">SXM 模块与底板连接</text>
   <rect x="735" y="830" width="450" height="53" rx="10" fill="#bad0f0" stroke="#708fbf" strokeWidth="2"/><text x="960" y="864" textAnchor="middle" fontSize="21" fontWeight="700" fill="#304f7d">NVLink / PCIe · 逻辑连接示意</text>
   <rect x="1400" y="245" width="405" height="480" rx="20" fill="white" stroke="#d6e1e8" strokeWidth="2"/>
   <text x="1430" y="290" fontSize="27" fontWeight="800" fill="#203347">放大一个 SM</text>
   {[{y:316,c:'#f3b180',title:'Tensor Core',desc:'加速矩阵乘法'}, {y:403,c:'#8db2e8',title:'CUDA Core',desc:'执行通用数值运算'}, {y:490,c:'#c7b5e6',title:'寄存器',desc:'线程计算时的临时数据'}, {y:577,c:'#a5d5c0',title:'共享内存',desc:'线程块内共享和复用数据'}].map((a,i)=><g key={i}><rect x="1426" y={a.y} width="352" height="71" rx="12" fill={a.c} fillOpacity=".27" stroke={a.c} strokeWidth="2"/><circle cx="1451" cy={a.y+36} r="8" fill={a.c}/><text x="1472" y={a.y+30} fontSize="21" fontWeight="700" fill="#203347">{a.title}</text><text x="1472" y={a.y+55} fontSize="17" fill="#617689">{a.desc}</text></g>)}
   <path d="M980 570 C1170 570 1230 475 1380 475" fill="none" stroke="#748caf" strokeWidth="3" strokeDasharray="9 7"/><path d="M1380 475 l-13 -9 v18 z" fill="#748caf"/>
   <rect x="1400" y="754" width="405" height="130" rx="20" fill="#edf1f5" stroke="#c2d0dc" strokeWidth="2"/>
   <text x="1430" y="800" fontSize="23" fontWeight="700" fill="#304355">散热装置</text><text x="1430" y="837" fontSize="19" fill="#617689">由服务器配套，覆盖模块散热</text><text x="1430" y="867" fontSize="17" fill="#617689">此处单独画出，实际形态因机器而异</text>
   <text x="145" y="966" fontSize="20" fill="#60798b">数据示例：参数、输入、激活、梯度可存于 HBM；实际存放取决于训练方案</text>
  </GpuCard>
  <text x="78" y="1111" fontSize="19" fill="#657b8d">示意图：各模块颜色区分功能；位置、比例、图标数量及连接走向并非物理版图。</text>
  <text x="78" y="1147" fontSize="18" fill="#718595">依据：NVIDIA Hopper Architecture In-Depth（H100 SXM5 80 GB 配置）</text>
 </svg>
</AbsoluteFill>;
