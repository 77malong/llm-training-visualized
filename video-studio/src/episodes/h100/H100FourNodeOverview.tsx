import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {GpuCard} from '../../components/GpuCard';

const ink = '#1b3449';
const muted = '#52697d';
const nvlink = {ink: '#8e4c20', line: '#bd752e', fill: '#fff0de', edge: '#e5bd88'};
const network = {ink: '#0b7388', line: '#0b7388', fill: '#e9f7f9', edge: '#9bcfd9'};

function Label({x, y, children, color = ink, size = 23, weight = 650, center = false}: {
  x: number; y: number; children: ReactNode; color?: string; size?: number; weight?: number; center?: boolean;
}) {
  return <text x={x} y={y} fill={color} fontSize={size} fontWeight={weight} textAnchor={center ? 'middle' : 'start'}>{children}</text>;
}

const nodes = [
  {id: 'A', x: 72, y: 189, nicOnRight: true, highlighted: true},
  {id: 'B', x: 1068, y: 189, nicOnRight: false, highlighted: true},
  {id: 'C', x: 72, y: 573, nicOnRight: true, highlighted: false},
  {id: 'D', x: 1068, y: 573, nicOnRight: false, highlighted: false},
] as const;

const serverWidth = 780;
const nicWidth = 150;
const nicY = 105;
const nicX = (nicOnRight: boolean) => nicOnRight ? 602 : 27;

const gpuGridX = (nicOnRight: boolean) => nicOnRight ? 26 : 305;
const gpuColumnStride = 113;
const gpuWidth = 103;
const westNetworkLane = 924;
const eastNetworkLane = 996;
const switchTop = 465;
const switchBottom = 619;
const [sourceServer, destinationServer] = nodes;
const sourceGpuX = sourceServer.x + gpuGridX(sourceServer.nicOnRight) + 3 * gpuColumnStride;
const sourceGpuCenter = sourceGpuX + gpuWidth / 2;
const sourceNicX = sourceServer.x + nicX(sourceServer.nicOnRight);
const destinationNicX = destinationServer.x + nicX(destinationServer.nicOnRight);
const transferY = sourceServer.y + nicY;

export const h100ClusterRoutes = {
  local: [
    [sourceGpuCenter, sourceServer.y + 136],
    [sourceGpuCenter, sourceServer.y + 164],
    [sourceGpuCenter, sourceServer.y + 206],
    [sourceGpuCenter, sourceServer.y + 234],
  ],
  remote: [
    [sourceGpuX + gpuWidth, transferY],
    [sourceNicX, transferY],
    [sourceNicX + nicWidth, transferY],
    [westNetworkLane, transferY],
    [westNetworkLane, switchTop],
    [westNetworkLane, 525],
    [eastNetworkLane, 525],
    [eastNetworkLane, switchTop],
    [eastNetworkLane, transferY],
    [destinationNicX, transferY],
    [destinationNicX + nicWidth, transferY],
    [destinationServer.x + gpuGridX(destinationServer.nicOnRight), transferY],
  ],
} as const;

function Server({id, x, y, nicOnRight, highlighted, animated}: typeof nodes[number] & {animated: boolean}) {
  const gridX = gpuGridX(nicOnRight);
  const nic = nicX(nicOnRight);
  const gpuEdge = nicOnRight ? gridX + 442 : gridX;
  const nicEdge = nicOnRight ? nic : nic + nicWidth;
  const sampleGpu = nicOnRight ? 3 : 0;
  const highlight = highlighted && !animated;

  return <g transform={`translate(${x} ${y})`}>
    <rect width={serverWidth} height="336" rx="18" fill="#fff" stroke="#c7d9e7" strokeWidth="2"/>
    <Label x={26} y={43} size={29} weight={800}>{`服务器 ${id}`}</Label>
    <Label x={211} y={41} size={19} color={muted} weight={500}>HGX H100 · 8 张显卡</Label>
    <path d="M26 57 H754" stroke="#e1ebf2" strokeWidth="1.4"/>

    <path d={`M${gpuEdge} ${nicY} H${nicEdge}`} stroke={network.line} strokeWidth={highlight ? 4 : 2.5} strokeOpacity={animated ? .28 : highlight ? 1 : .62} strokeDasharray="9 6"/>
    <Label x={(gpuEdge + nicEdge) / 2} y={nicY - 11} size={18} color={network.ink} center>PCIe</Label>
    <rect x={nic} y="76" width={nicWidth} height="58" rx="10" fill={network.fill} stroke={network.edge} strokeWidth="2"/>
    <Label x={nic + nicWidth / 2} y={113} size={23} color={network.ink} weight={800} center>训练网卡</Label>

    {Array.from({length: 4}, (_, column) => {
      const cx = gridX + gpuWidth / 2 + gpuColumnStride * column;
      return <path key={column} d={`M${cx} 136 V164 M${cx} 206 V234`} fill="none" stroke={nvlink.line} strokeWidth="2.8" strokeOpacity={animated ? .30 : 1}/>;
    })}
    <rect x={gridX} y="164" width="442" height="42" rx="10" fill={nvlink.fill} stroke={nvlink.edge} strokeWidth="1.8"/>
    <Label x={gridX + 221} y={191} size={22} color={nvlink.ink} weight={800} center>NVSwitch × 4</Label>

    {Array.from({length: 8}, (_, index) => {
      const gx = gridX + gpuColumnStride * (index % 4);
      const gy = index < 4 ? 74 : 234;
      const active = highlight && index === sampleGpu;
      return <GpuCard key={index} x={gx} y={gy} width={gpuWidth} height={62} id={index} accent={active ? network.line : '#c7d9e7'}>
        <rect x={gx + 12} y={gy + 37} width="35" height="13" rx="4" fill="#e3eef8"/>
        <rect x={gx + 55} y={gy + 37} width="35" height="13" rx="4" fill="#e3eef8"/>
      </GpuCard>;
    })}
  </g>;
}

export function H100FourNodeOverview({animated = false}: {animated?: boolean}) {
  return <AbsoluteFill style={{background: '#f3f7fb', fontFamily: 'Microsoft YaHei, sans-serif'}}>
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" role="img" aria-label="四台 HGX H100 服务器各八张显卡，机内经 NVLink 通信，机间通过网卡和网络交换机通信">
      <Label x={80} y={94} size={53} weight={800}>32 张显卡怎么交换数据？</Label>
      <Label x={83} y={142} size={24} color={muted} weight={500}>四台 HGX H100 服务器，每台八张卡</Label>

      {nodes.map(node => <Server key={node.id} {...node} animated={animated}/>)}

      {nodes.map(node => {
        const start = node.x + nicX(node.nicOnRight) + (node.nicOnRight ? nicWidth : 0);
        const lane = node.nicOnRight ? westNetworkLane : eastNetworkLane;
        const endpoint = node.highlighted ? switchTop : switchBottom;
        const highlight = node.highlighted && !animated;
        return <path key={node.id} d={`M${start} ${node.y + nicY} H${lane} V${endpoint}`} fill="none" stroke={network.line} strokeWidth={animated ? 3 : highlight ? 5 : 3.5} strokeOpacity={animated ? .28 : highlight ? 1 : .62} strokeLinejoin="round"/>;
      })}
      <rect x="875" y="465" width="170" height="154" rx="18" fill={network.fill} stroke={network.edge} strokeWidth="2"/>
      <path d="M911 497 H1009 M911 509 H1009" stroke={network.edge} strokeWidth="2"/>
      {[920, 940, 960, 980, 1000].map(x => <rect key={x} x={x - 5} y="495" width="10" height="7" rx="2" fill={network.ink}/>)}
      <Label x={960} y={555} size={23} color={network.ink} center weight={800}>机间交换机</Label>
      <Label x={960} y={585} size={17} color={network.ink} center>InfiniBand 示例</Label>

      <path d="M76 963 H126" stroke={nvlink.line} strokeWidth="4" strokeLinecap="round"/>
      <Label x={142} y={972} size={22} color={nvlink.ink} weight={750}>机内卡间 · NVLink</Label>
      <path d="M456 963 H506" stroke={network.line} strokeWidth="4" strokeDasharray="9 6"/>
      <Label x={522} y={972} size={22} color={network.ink} weight={750}>GPU 到本机网卡 · PCIe</Label>
      <path d="M949 963 H999" stroke={network.line} strokeWidth="4" strokeLinecap="round"/>
      <Label x={1015} y={972} size={22} color={network.ink} weight={750}>机间 · 网卡经网络交换机传输</Label>
      <Label x={79} y={animated ? 1040 : 1023} size={17} color={muted} weight={500}>
        {animated ? '每台仅示意一条网卡路径，机间网络简化为一台交换机。' : '粗青线为 A 机 GPU 3 ↔ B 机 GPU 0 的 GPUDirect RDMA 示例。每台仅画一条网卡路径，机间网络简化为一台交换机。'}
      </Label>
    </svg>
  </AbsoluteFill>;
}
