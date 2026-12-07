function Introduction({f}:{f:number}){
 const save=cue('intro','保存数据',f),move=cue('intro','用这些数据做计算',f);
 return <><H100OverviewV8/><svg width="1920" height="1080" style={{position:'absolute',inset:0}}>
  <g opacity={save}><Token x={between(245,565,move)} y={between(390,465,move)} label="输入块" color={teal}/><Token x={between(245,715,move)} y={between(470,465,move)} label="参数块" color={orange}/></g>
  <g opacity={smooth((move-.65)/.35)}><rect x="780" y="448" width="175" height="50" rx="10" fill="#fff7f1" stroke={orange} strokeWidth="3"/><text x="868" y="480" textAnchor="middle" fontSize="20" fontWeight="800" fill={orange}>计算结果</text></g>
  <text x="90" y="1040" fontSize="16" fill={muted}>示意：计算时只取当前需要的数据</text>
 </svg></>;
}

function DataFlow({f}:{f:number}){
 const read=event('flowread',f),shared=event('flowcompute',f),tensor=event('flowtensor',f),reg=event('flowregister',f),write=event('flowwrite',f);
 const t=read.p,s=shared.p,c=tensor.p,r=reg.p,w=write.p;
 const token=(x:number,y:number,label:string,color:string,opacity=1)=><g opacity={opacity}><Token x={x} y={y} label={label} color={color}/></g>;
 return <Shell title="一次计算：数据怎样被使用" subtitle="一种简化示例 · 数据是否进入共享内存或写回取决于实现">
  <rect x="130" y="220" width="430" height="590" rx="22" fill="#ddf4ee" stroke="#8acbc0" strokeWidth="2"/>
  <text x="165" y="273" fontSize="28" fontWeight="800" fill={teal}>HBM 显存</text>
  <text x="165" y="312" fontSize="19" fill={muted}>保存训练中需要的数据</text>
  {token(285,390,'输入',teal)}{token(420,460,'参数',orange)}
  {write.done&&token(342,680,'计算结果',purple)}
  <rect x="630" y="220" width="1120" height="590" rx="22" fill="#e8f1fb" stroke="#a9c6e2" strokeWidth="2"/>
  <text x="670" y="273" fontSize="28" fontWeight="800" fill={blue}>GPU 芯片 · 放大一个 SM</text>
  <rect x="675" y="340" width="440" height="190" rx="16" fill="#e2f5ed" stroke="#8bc8b2" strokeWidth="2"/>
  <text x="710" y="380" fontSize="25" fontWeight="800" fill={teal}>共享内存</text><text x="710" y="410" fontSize="18" fill={muted}>同一线程块的线程可以使用</text>
  {shared.done&&token(890,468,'输入块',teal)}
  <rect x="1190" y="340" width="485" height="190" rx="16" fill="#fff7f1" stroke="#e8c6b3" strokeWidth="2"/>
  <text x="1220" y="380" fontSize="25" fontWeight="800" fill={orange}>Tensor Core</text><text x="1220" y="410" fontSize="18" fill={muted}>输入与参数的矩阵计算</text>
  <rect x="730" y="590" width="365" height="130" rx="16" fill="white" stroke="#c2d5e7" strokeWidth="2"/>
  <text x="760" y="628" fontSize="23" fontWeight="800" fill={blue}>线程 1</text><text x="760" y="661" fontSize="19" fill={purple}>寄存器</text>
  <rect x="1230" y="590" width="365" height="130" rx="16" fill="white" stroke="#c2d5e7" strokeWidth="2"/>
  <text x="1260" y="628" fontSize="23" fontWeight="800" fill={blue}>线程 2</text><text x="1260" y="661" fontSize="19" fill={purple}>寄存器</text>
  {read.active&&<>{token(between(285,820,t),between(390,480,t),'输入块',teal)}{token(between(420,1340,t),between(460,475,t),'参数块',orange)}</>}
  {read.done&&!shared.active&&!shared.done&&token(820,480,'输入块',teal)}
  {read.done&&!tensor.done&&token(1430,475,'参数块',orange)}
  {shared.active&&(s<.48?token(between(820,890,s/.48),between(480,468,s/.48),'输入块',teal):<>{token(890,468,'输入块',teal)}{token(between(890,900,(s-.48)/.52),between(468,685,(s-.48)/.52),'输入副本',teal)}{token(between(890,1405,(s-.48)/.52),between(468,685,(s-.48)/.52),'输入副本',teal)}</>)}
  {tensor.active&&token(between(890,1385,c),between(468,465,c),'输入块',teal)}
  {tensor.done&&!write.done&&token(1430,475,'计算结果',orange)}
  {reg.active&&token(930,between(625,685,r),'临时值',purple)}
  {reg.done&&token(930,685,'临时值',purple)}
  {write.active&&token(between(1430,342,w),between(475,680,w),'计算结果',orange)}
  <text x="145" y="850" fontSize="19" fill={muted}>局部数据可重复使用 · 本图没有穷举实际访问路径</text>
 </Shell>;
}

function Cluster({f}:{f:number}){
 const s=timeline.scenes.find(v=>v.id==='cluster')!;
 const enter=smooth((f-s.from)/24),net=smooth((f-(s.from+s.frames*.52))/24);
 return <AbsoluteFill style={{background:'#f7f9fc',fontFamily:'Microsoft YaHei, sans-serif'}}><svg width="1920" height="1080" viewBox="0 0 1920 1080">
  <text x="90" y="80" fontSize="40" fontWeight="800" fill={ink}>多卡训练：从一张卡到四台服务器</text>
  <text x="90" y="120" fontSize="20" fill={muted}>四台服务器 · 每台 8 张 GPU · 卡号为本机编号 · 示意连接</text>
  <g opacity={enter}>{[0,1,2,3].map(i=>{const x=85+i*455;return <g key={i}>
   <rect x={x} y="225" width="420" height="430" rx="20" fill="white" stroke="#c7d9e4" strokeWidth="3"/>
   <text x={x+25} y="275" fontSize="25" fontWeight="800" fill={ink}>服务器 {i+1}</text>
   {Array.from({length:8},(_,j)=>{const gx=x+23+(j%4)*96,gy=300+Math.floor(j/4)*115;return <GpuCard key={j} x={gx} y={gy} width={86} height={88} id={j} accent="#c6d8e6"><rect x={gx+14} y={gy+43} width={58} height={25} rx="5" fill="#e8f2fa"/></GpuCard>})}
   <rect x={x+136} y="558" width="148" height="53" rx="10" fill="#ddf4ee" stroke="#8acbc0"/><text x={x+210} y="592" textAnchor="middle" fontSize="20" fontWeight="800" fill={teal}>服务器网卡</text>
   <path d={`M${x+210} 611 V720`} stroke={teal} strokeWidth="4" opacity={net}/>
  </g>})}<path d="M295 720 H1660" stroke={teal} strokeWidth="5" opacity={net}/><text x="960" y="775" textAnchor="middle" fontSize="24" fill={teal} fontWeight="800" opacity={net}>跨服务器网络 · 实际连接依拓扑而定</text></g>
 </svg></AbsoluteFill>;
}
