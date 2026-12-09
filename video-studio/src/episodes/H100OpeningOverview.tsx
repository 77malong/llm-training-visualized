import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {GpuCard} from '../components/GpuCard';

const ink = '#1b3449';
const muted = '#52697d';
const colors = {
  memory: {fill: '#e6f6ef', edge: '#a8d2c3', text: '#1b7566'},
  compute: {fill: '#e1effd', edge: '#a7c6e6', text: '#2a6292'},
  cache: {fill: '#efeafa', edge: '#c8b7e8', text: '#61458a'},
  pcie: {fill: '#faeaf3', edge: '#dcafc8', text: '#913e69'},
  nic: {fill: '#e5f4f7', edge: '#9bcbd6', text: '#0b7388'},
  nvlink: {fill: '#fff0de', edge: '#e5bd88', text: '#8e4c20'},
};

export type H100OpeningFocus = 'opening' | 'host' | 'hbm' | 'compute' | 'nic' | 'pullback';

type OverviewProps = {
  animated?: boolean;
  focus?: H100OpeningFocus;
  connectionsOpacity?: number;
};

const neutralColor = {fill: '#edf2f7', edge: '#c1cfdb', text: '#50677b'};
const focusedColors = {
  memory: {fill: '#d3f1e5', edge: '#579c89', text: '#175d51'},
  compute: {fill: '#d9eaff', edge: '#6e9dce', text: '#235780'},
  pcie: {fill: '#f9e1f0', edge: '#bd7aa0', text: '#813759'},
  nic: {fill: '#d8f0f4', edge: '#5a9caa', text: '#095f70'},
};

function Label({x, y, children, size = 23, color = ink, weight = 650, center = false}: {
  x: number; y: number; children: ReactNode; size?: number; color?: string; weight?: number; center?: boolean;
}) {
  return <text x={x} y={y} fontSize={size} fill={color} fontWeight={weight} textAnchor={center ? 'middle' : 'start'}>{children}</text>;
}

function ComputeGroups({tone = 'normal'}: {tone?: 'normal' | 'focused' | 'neutral'}) {
  const group = tone === 'neutral' ? neutralColor : {fill: '#f0f7fe', edge: tone === 'focused' ? '#6e9dce' : '#abc9e6'};
  const pair = tone === 'neutral' ? {fill: '#e4ebf1', edge: '#bdcbd8'} : {fill: '#eee9f8', edge: tone === 'focused' ? '#ac95cd' : '#cebee5'};
  const unit = tone === 'neutral' ? {fill: '#f7f9fc', edge: '#c1cfdb'} : {fill: '#ffe3c7', edge: tone === 'focused' ? '#d5a16d' : '#edc49a'};

  return Array.from({length: 8}, (_, index) => {
    const x = 556 + (index % 4) * 125;
    const y = index < 4 ? 397 : 626;
    return <g key={index}>
      <rect x={x} y={y} width="110" height="104" rx="11" fill={group.fill} stroke={group.edge} strokeWidth={tone === 'focused' ? 2.5 : 1.8}/>
      {[0, 1].map(column => <g key={column}>
        <rect x={x + 12 + column * 45} y={y + 19} width="41" height="64" rx="7" fill={pair.fill} stroke={pair.edge}/>
        {[0, 1].map(row => <rect key={row} x={x + 18 + column * 45} y={y + 30 + row * 25} width="29" height="17" rx="4" fill={unit.fill} stroke={unit.edge}/>)}
      </g>)}
    </g>;
  });
}

const stackY = [407, 474, 541, 608, 675];

function H100OpeningOverviewDrawing({showNetworkCard, animated = false, focus = 'opening', connectionsOpacity = 1}: OverviewProps & {showNetworkCard: boolean}) {
  const hasFocus = animated && focus !== 'opening' && focus !== 'pullback';
  const memoryFocused = hasFocus && focus === 'hbm';
  const computeFocused = hasFocus && focus === 'compute';
  const pcieFocused = hasFocus && (focus === 'host' || focus === 'nic');
  const nicFocused = hasFocus && focus === 'nic';
  const memory = memoryFocused ? focusedColors.memory : hasFocus ? neutralColor : colors.memory;
  const compute = computeFocused ? focusedColors.compute : hasFocus ? neutralColor : colors.compute;
  const cache = hasFocus ? neutralColor : colors.cache;
  const pcie = pcieFocused ? focusedColors.pcie : hasFocus ? neutralColor : colors.pcie;
  const host = hasFocus && focus !== 'host' ? neutralColor : pcie;
  const nic = nicFocused ? focusedColors.nic : hasFocus ? neutralColor : colors.nic;
  const nvlink = hasFocus ? neutralColor : colors.nvlink;
  return <AbsoluteFill style={{background: '#f3f7fb', fontFamily: 'Microsoft YaHei, sans-serif'}}>
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" role="img" aria-label="H100 显卡结构与服务器内连接示意图">
      <defs>
        <marker id="h100-pcie-arrow" markerWidth="7" markerHeight="7" refX="5.8" refY="3.5" orient="auto-start-reverse">
          <path d="M1 1 L6 3.5 L1 6" fill="none" stroke={host.text} strokeWidth="1.2"/>
        </marker>
        {showNetworkCard && <marker id="h100-nic-arrow" markerWidth="7" markerHeight="7" refX="5.8" refY="3.5" orient="auto-start-reverse">
          <path d="M1 1 L6 3.5 L1 6" fill="none" stroke={nic.text} strokeWidth="1.2"/>
        </marker>}
        <marker id="h100-nvlink-arrow" markerWidth="7" markerHeight="7" refX="5.8" refY="3.5" orient="auto-start-reverse">
          <path d="M1 1 L6 3.5 L1 6" fill="none" stroke={nvlink.text} strokeWidth="1.2"/>
        </marker>
      </defs>

      <Label x={80} y={95} size={53} weight={800}>一张 H100 怎样参与训练？</Label>
      {!animated && <Label x={83} y={142} size={24} color={muted} weight={500}>数据存在哪里，计算怎么取数，显卡又和谁交换数据？</Label>}

      <rect x="1286" y="190" width="554" height="690" rx="18" fill="white" stroke="#c7d9e7" strokeWidth="2"/>
      <g opacity={connectionsOpacity}>
      <Label x={1320} y={animated ? 253 : 239} size={animated ? 35 : 28} weight={800}>服务器里的连接</Label>
      {!animated && <Label x={1320} y={278} size={18} color={muted} weight={500}>以 HGX H100 八卡服务器为例</Label>}
      </g>

      <GpuCard x={80} y={190} width={1168} height={690} id={0} title="H100 训练显卡" status="单卡局部" accent="#c7d9e7">
        <rect x="102" y="259" width="1124" height="597" rx="17" fill="#f4f8fc" stroke="#d8e4ee" strokeWidth="1.6"/>
        <Label x={125} y={292} size={17} color={muted} weight={550}>GPU 与显存封装</Label>

        <Label x={126} y={343} size={animated ? 30 : 29} color={memory.text} weight={800}>高带宽显存</Label>
        <rect x="279" y="319" width="66" height="31" rx="8" fill={memory.fill} stroke={memory.edge}/>
        <Label x={312} y={341} size={17} color={memory.text} weight={800} center>HBM</Label>
        <Label x={126} y={375} size={18} color={memory.text}>HBM3 · 5 个堆栈 · 80 GB</Label>

        <rect x="409" y="310" width="785" height="522" rx="17" fill={compute.fill} stroke={compute.edge} strokeWidth={computeFocused ? 3 : 2}/>
        <Label x={431} y={354} size={animated ? 34 : 31} color={compute.text} weight={800}>图形处理器芯片（GPU）</Label>
        <Label x={556} y={384} size={17} color={compute.text}>并行执行训练计算</Label>

        <rect x="426" y="393" width="110" height="340" rx="14" fill={memory.fill} stroke={memory.edge} strokeWidth={memoryFocused ? 2.7 : 1.8}/>
        <Label x={481} y={535} size={18} color={memory.text} weight={800} center>显存控制器</Label>
        <Label x={481} y={564} size={16} color={memory.text} center>共 10 个</Label>
        <Label x={481} y={596} size={16} color={muted} center>读写显存</Label>

        {stackY.map((y, index) => <g key={y}>
          <path d={`M345 ${y + 23} H426`} stroke={memory.edge} strokeWidth="2.7"/>
          <circle cx="426" cy={y + 23} r="3.5" fill={memory.text}/>
          <rect x="126" y={y} width="219" height="46" rx="9" fill={memory.fill} stroke={memory.edge} strokeWidth={memoryFocused ? 2.7 : 1.8}/>
          <Label x={235} y={y + 30} color={memory.text} size={18} center>{`堆栈 ${index + 1}`}</Label>
        </g>)}
        <Label x={126} y={767} size={18} color={memory.text}>存放权重、激活和梯度</Label>

        <ComputeGroups tone={computeFocused ? 'focused' : hasFocus ? 'neutral' : 'normal'}/>
        <path d="M536 563 H556" stroke={memory.text} strokeWidth="2.8"/>
        <path d="M736 501 V524 M862 603 V626" stroke={cache.text} strokeWidth="2.6" opacity=".6"/>
        <rect x="556" y="524" width="485" height="79" rx="12" fill={cache.fill} stroke={cache.edge} strokeWidth="2"/>
        <Label x={573} y={555} size={23} color={cache.text} weight={800}>二级缓存（L2）</Label>
        <Label x={573} y={582} size={17} color={cache.text}>暂存可复用的数据</Label>
        <Label x={978} y={557} size={18} color={cache.text} weight={800} center>50 MB</Label>
        {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={890 + 20 * i} y="572" width="14" height="11" rx="3" fill={hasFocus ? '#cbd7e3' : '#d4c5ec'}/>)}

        <rect x="1063" y="423" width="129" height="62" rx="9" fill={pcie.fill} stroke={pcie.edge} strokeWidth={pcieFocused ? 2.7 : 1.8}/>
        <Label x={1127} y={451} size={23} color={pcie.text} weight={800} center>PCIe</Label>
        <Label x={1127} y={473} size={14} color={pcie.text} center>PCI Express</Label>
        <rect x="1063" y="663" width="129" height="62" rx="9" fill={nvlink.fill} stroke={nvlink.edge} strokeWidth="1.8"/>
        <Label x={1127} y={702} size={25} color={nvlink.text} weight={800} center>NVLink</Label>
      </GpuCard>

      <g opacity={connectionsOpacity}>
      {showNetworkCard ? <>
        <path d="M1200 438 H1303 Q1322 438 1322 419 V385 Q1322 368 1339 368 H1354" fill="none" stroke={host.text} strokeWidth="3" opacity={hasFocus && focus !== 'host' ? .36 : 1} markerStart="url(#h100-pcie-arrow)" markerEnd="url(#h100-pcie-arrow)"/>
        <rect x="1365" y="323" width="432" height="90" rx="13" fill={host.fill} stroke={host.edge} strokeWidth={hasFocus && focus === 'host' ? 2.7 : 1.8}/>
        <Label x={1388} y={animated ? 379 : 359} size={animated ? 31 : 24} color={host.text} weight={800}>主机（CPU）</Label>
        {!animated && <Label x={1388} y={390} size={17} color={pcie.text}>例如，把主机准备好的输入送给显卡</Label>}

        <path d="M1200 472 H1303 Q1322 472 1322 491 V518 Q1322 536 1339 536 H1354" fill="none" stroke={nic.text} strokeWidth="3" strokeDasharray="9 6" opacity={hasFocus && !nicFocused ? .36 : 1} markerStart="url(#h100-nic-arrow)" markerEnd="url(#h100-nic-arrow)"/>
        <rect x="1365" y="489" width="222" height="94" rx="13" fill={nic.fill} stroke={nic.edge} strokeWidth={nicFocused ? 2.7 : 1.8}/>
        <Label x={1476} y={animated ? 546 : 526} size={animated ? 29 : 24} color={nic.text} weight={800} center>训练网卡</Label>
        {!animated && <Label x={1476} y={557} size={17} color={nic.text} center>服务器里的独立设备</Label>}
        <path d="M1597 536 H1641" fill="none" stroke={nic.text} strokeWidth="3" opacity={hasFocus && !nicFocused ? .36 : 1} markerStart="url(#h100-nic-arrow)" markerEnd="url(#h100-nic-arrow)"/>
        <rect x="1651" y="489" width="146" height="94" rx="13" fill={nic.fill} stroke={nic.edge} strokeWidth={nicFocused ? 2.7 : 1.8}/>
        <Label x={1724} y={animated ? 546 : 526} size={animated ? 24 : 20} color={nic.text} weight={800} center>机间网络</Label>
        {!animated && <Label x={1724} y={557} size={16} color={nic.text} center>如 InfiniBand</Label>}
        {!animated && <Label x={1366} y={608} size={17} color={nic.text}>例如，经网卡把张量发给另一台服务器</Label>}
      </> : <>
        <path d="M1200 454 H1354" fill="none" stroke={pcie.text} strokeWidth="3" markerStart="url(#h100-pcie-arrow)" markerEnd="url(#h100-pcie-arrow)"/>
        <rect x="1365" y="400" width="432" height="112" rx="13" fill={pcie.fill} stroke={pcie.edge} strokeWidth="1.8"/>
        <Label x={1390} y={442} size={27} color={pcie.text} weight={800}>主机（CPU）</Label>
        <Label x={1390} y={478} size={20} color={pcie.text}>例如，把一批训练输入传给 GPU</Label>
      </>}

      <path d="M1200 694 H1354" fill="none" stroke={nvlink.text} strokeWidth="3" opacity={hasFocus ? .36 : 1} markerStart="url(#h100-nvlink-arrow)" markerEnd="url(#h100-nvlink-arrow)"/>
      <rect x="1365" y="638" width="174" height="112" rx="13" fill={nvlink.fill} stroke={nvlink.edge} strokeWidth="1.8"/>
      <Label x={1452} y={animated ? 704 : 687} size={animated ? 28 : 25} color={nvlink.text} weight={800} center>NVSwitch</Label>
      {!animated && <Label x={1452} y={718} size={17} color={nvlink.text} center>机内交换芯片</Label>}
      <path d="M1549 694 H1607" fill="none" stroke={nvlink.text} strokeWidth="3" opacity={hasFocus ? .36 : 1} markerStart="url(#h100-nvlink-arrow)" markerEnd="url(#h100-nvlink-arrow)"/>
      <GpuCard x={1618} y={638} width={179} height={112} id={1} status="同机" accent={nvlink.edge}>
        <rect x="1637" y="692" width="141" height="39" rx="7" fill={nvlink.fill} stroke={nvlink.edge}/>
        <Label x={1708} y={719} size={19} color={nvlink.text} center>另一张显卡</Label>
      </GpuCard>
      {!animated && <Label x={1366} y={794} size={20} color={nvlink.text}>例如，两张显卡交换训练梯度</Label>}
      </g>

      <Label x={82} y={1029} size={18} color={muted} weight={500}>H100 SXM5 80 GB · 模块位置、比例和连线为功能示意</Label>
    </svg>
  </AbsoluteFill>;
}

export function H100OpeningOverview() {
  return <H100OpeningOverviewDrawing showNetworkCard={false}/>;
}

export function H100OpeningOverviewV2(props: OverviewProps) {
  return <H100OpeningOverviewDrawing {...props} showNetworkCard/>;
}
