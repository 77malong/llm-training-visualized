import type {ReactNode} from 'react';

type Chapter = 'tasks' | 'placement';
type Props = {chapter: Chapter; beat: string; progress: number};
const taskBeats = ['arrays', 'threads', 'blocks', 'grid'];
const placementBeats = ['schedule', 'tpc', 'gpc', 'into-sm'];
const palette = {
  paper: '#f3f7fb', ink: '#19364b', muted: '#526b7b', line: '#bbcedb',
  a: '#146858', aFill: '#e0f2eb', b: '#285d89', bFill: '#e5eff9',
  block: '#694a89', blockFill: '#f4effb', grid: '#35698f',
  focus: '#99501b', focusFill: '#fff0dc', sm: '#a46532', smFill: '#fff4e6',
};
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {const t = clamp(v); return t * t * (3 - 2 * t);};
const range = (t: number, from: number, to: number) => ease((t - from) / (to - from));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const columns = [450, 800, 1150, 1500];

function Label({x, y, children, size = 28, color = palette.ink, weight = 650, center = false}: {
  x: number; y: number; children: ReactNode; size?: number; color?: string; weight?: number; center?: boolean;
}) {
  return <text x={x} y={y} fontSize={size} fill={color} fontWeight={weight} textAnchor={center ? 'middle' : 'start'}>{children}</text>;
}

function ThreadBadge({x, y, index, local, selected, width = 280}: {
  x: number; y: number; index: number; local: boolean; selected: boolean; width?: number;
}) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width={width} height="94" rx="13" fill={selected ? palette.focusFill : 'white'}
      stroke={selected ? palette.focus : palette.line} strokeWidth={selected ? 3.5 : 2}/>
    <Label x={width / 2} y={35} size={24} center color={selected ? palette.focus : palette.ink}>
      {local ? `块内线程 ${index % 2}` : '线程 · Thread'}
    </Label>
    <Label x={width / 2} y={74} size={31} center>{index + 1} + {(index + 1) * 10}</Label>
  </g>;
}

function Tasks({t}: {t: number}) {
  const rowA = range(t, .025, .085) * (1 - range(t, .18, .28));
  const rowB = range(t, .17, .23) * (1 - range(t, .33, .40));
  const selected = range(t, .35, .44);
  const block = range(t, 2.02, 2.35);
  const grid = range(t, 3.05, 3.41);
  return <>
    <Label x={95} y={106} size={54} weight={820}>四格加法，怎样分给线程？</Label>
    <rect x="92" y="163" width="1736" height="711" rx="24" fill="#fbfdff" stroke={palette.line} strokeWidth="2"/>
    <g opacity={selected}>
      <rect x={columns[2] - 133} y="192" width="266" height="309" rx="17" fill="#fff9ef" stroke="#c28753" strokeWidth="3"/>
    </g>
    {columns.map((x, i) => <Label key={x} x={x} y={221} center size={23} weight={700} color={i === 2 && selected > .4 ? palette.focus : palette.muted}>下标 {i}</Label>)}
    {[
      {name: '数组 A', ink: palette.a, fill: palette.aFill, emphasis: rowA, y: 244},
      {name: '数组 B', ink: palette.b, fill: palette.bFill, emphasis: rowB, y: 326},
      {name: '输出 C', ink: palette.muted, fill: '#f8fafb', emphasis: 0, y: 422},
    ].map(({name, ink, fill, emphasis, y}, row) => <g key={name}>
      <rect x="121" y={y - 6} width="1602" height="73" rx="14" fill={fill} stroke={ink} strokeWidth="3" opacity={emphasis * .88}/>
      <Label x={149} y={y + 41} size={30} color={ink}>{name}</Label>
      {columns.map((x, i) => <g key={x}>
        <rect x={x - 100} y={y} width="200" height="60" rx="11" fill={fill}
          stroke={i === 2 && selected > .3 ? palette.focus : row === 2 ? '#acbfcb' : ink}
          strokeWidth={i === 2 && selected > .3 ? 3 : 1.6} strokeDasharray={row === 2 ? '7 5' : undefined}/>
        <Label x={x} y={y + 42} size={row === 2 ? 24 : 36} weight={770} center color={ink}>
          {row === 2 ? '—' : (i + 1) * (row === 0 ? 1 : 10)}
        </Label>
      </g>)}
    </g>)}
    <g opacity={grid}>
      <rect x="251" y="530" width="1450" height="300" rx="20" fill="#edf5fc" stroke={palette.grid} strokeWidth="3"/>
      <g opacity={range(t, 3.47, 3.59)}><Label x={281} y={570} size={29} color={palette.grid}>网格 · Grid</Label></g>
      <Label x={514} y={569} size={24} color={palette.grid}>本次启动&#x3000;2 块 × 每块 2 个线程</Label>
    </g>
    {[0, 1].map(b => <g key={b} opacity={range(t, 2.02 + b * .12, 2.34 + b * .12)}>
      <rect x={279 + 700 * b} y="598" width="677" height="204" rx="15" fill={palette.blockFill} stroke={palette.block} strokeWidth="2.5"/>
      <Label x={304 + 700 * b} y={636} color={palette.block} size={27}>线程块 {b} · Block {b}</Label>
    </g>)}
    {columns.map((x, i) => {
      const appear = i === 2 ? range(t, 1.015, 1.13) : range(t, 1.23 + i * .047, 1.39 + i * .047);
      return <g key={x} opacity={appear}>
        <g opacity={(1 - grid) * (i === 2 ? 1 : .36) * (1 - block * .62)}>
          <path d={`M${x} 496 V${mix(607, 575, block)}`} stroke={i === 2 ? palette.focus : '#7891a6'}
            strokeWidth={i === 2 ? 3 : 2} strokeDasharray="7 7"/>
        </g>
        <ThreadBadge x={x - 140} y={mix(610, 666, block) + 18 * (1 - appear)} index={i} local={t >= 2.52} selected={i === 2}/>
      </g>;
    })}
    <g opacity={range(t, 2.70, 2.80)}>
      <Label x={1007} y={790} size={21} color={palette.focus}>块 1 的线程 0&#x3000;→&#x3000;全局下标 2</Label>
    </g>
  </>;
}

type Camera = {x: number; y: number; scale: number};
const cameras: Camera[] = [
  {x: 310, y: 86, scale: 1.32},
  {x: 310, y: 82, scale: 1.17},
  {x: 310, y: 198, scale: .84},
  {x: 470, y: 87, scale: 2.35},
];
function getCamera(t: number): Camera {
  const leg = Math.min(3, Math.floor(t));
  const from = cameras[Math.max(0, leg - 1)], to = cameras[leg];
  const amount = range(t, leg + .04, leg + (leg === 3 ? .74 : .48));
  return {x: mix(from.x, to.x, amount), y: mix(from.y, to.y, amount), scale: mix(from.scale, to.scale, amount)};
}

function BlockTicket({x, y, block, width = 286, dense = false}: {x: number; y: number; block: number; width?: number; dense?: boolean}) {
  const height = dense ? 83 : 96;
  return <g transform={`translate(${x} ${y})`}>
    <rect width={width} height={height} rx="12" fill={palette.blockFill} stroke={palette.block} strokeWidth="2"/>
    <Label x={13} y={28} size={dense ? 21 : 24} color={palette.block}>Block {block}</Label>
    {[0, 1].map(local => {
      const selected = block === 1 && local === 0;
      const inner = (width - 33) / 2;
      return <g key={local}>
        <rect x={11 + local * (inner + 10)} y="39" width={inner} height={height - 48} rx="7" fill={selected ? palette.focusFill : 'white'} stroke={selected ? palette.focus : '#bdafd1'} strokeWidth={selected ? 2.5 : 1.5}/>
        <Label x={11 + local * (inner + 10) + inner / 2} y={dense ? 63 : 70} center size={dense ? 16 : 19} color={selected ? palette.focus : palette.ink}>线程 {local} · i={block * 2 + local}</Label>
      </g>;
    })}
  </g>;
}

const centerX = 1281, centerY = 540;
const worldX = (x: number, cam: Camera) => centerX + (x - cam.x) * cam.scale;
const worldY = (y: number, cam: Camera) => centerY + (y - cam.y) * cam.scale;

function Placement({t}: {t: number}) {
  const cam = getCamera(t);
  const tpc = range(t, 1.06, 1.38), gpc = range(t, 2.05, 2.42);
  const close = range(t, 3.05, 3.68);
  const smName = range(t, .742, .83);
  const tpcName = range(t, 1.58, 1.71);
  const gpcName = range(t, 2.50, 2.65);
  const arrivals = [range(t, .16, .43), range(t, .245, .52)];
  return <>
    <Label x={95} y={106} size={54} weight={820}>线程块在 H100 的哪里执行？</Label>
    <rect x="93" y="174" width="565" height="686" rx="22" fill="#fbfdff" stroke={palette.line} strokeWidth="2"/>
    <Label x={124} y={230} size={34}>程序分好的任务</Label>
    <rect x="120" y="277" width="512" height="368" rx="17" fill="#edf5fc" stroke={palette.grid} strokeWidth="2.5"/>
    <Label x={148} y={324} size={27} color={palette.grid}>网格 · Grid</Label>
    {[0, 1].map(b => <BlockTicket key={b} x={150} y={352 + b * 142} block={b} width={448}/>)}
    <Label x={132} y={747} size={26} color={palette.muted}>输出数组的第三格</Label>
    <rect x="387" y="711" width="209" height="57" rx="10" fill="#fffbf4" stroke={palette.focus} strokeWidth="2.5" strokeDasharray="7 5"/>
    <Label x={492} y={750} size={26} center color={palette.focus}>C[2]&#x3000;—</Label>
    <rect x="712" y="174" width="1116" height="686" rx="22" fill="#fafcfe" stroke={palette.line} strokeWidth="2"/>
    <Label x={745} y={230} size={34}>H100 芯片局部</Label>
    <g opacity={1 - tpc}><Label x={1510} y={228} size={23} color={palette.muted}>一次可能的调度</Label></g>
    <g opacity={gpcName * (1 - close)}><Label x={1381} y={229} size={21} color={palette.grid}>全芯片&#x3000;8 GPC · 66 TPC · 132 SM</Label></g>
    <defs><clipPath id="h100-v5-hardware-crop"><rect x="727" y="250" width="1085" height="548" rx="12"/></clipPath></defs>
    <g clipPath="url(#h100-v5-hardware-crop)">
      <g transform={`translate(${centerX} ${centerY}) scale(${cam.scale}) translate(${-cam.x} ${-cam.y})`}>
        <g opacity={gpc * (1 - close)}>
          <rect x="-70" y="-137" width="760" height="641" rx="22" fill="#e5f0f9" stroke={palette.grid} strokeWidth="4"/>
          <g opacity={gpcName}>
            <Label x={-46} y={-99} size={28} color={palette.grid}>GPU 处理集群 · GPC</Label>
            <Label x={-46} y={-73} size={21} color={palette.grid}>GPU Processing Cluster</Label>
          </g>
        </g>
        {[0, 1].map(group => {
          const offset = 264 * group;
          const visible = group === 0 ? tpc : gpc;
          return <g key={group}>
            <g opacity={visible * (1 - close)}>
              <rect x="-24" y={-55 + offset} width="668" height="245" rx="15" fill="#eeeafa" stroke="#8474a7" strokeWidth="3"/>
              <g opacity={tpcName}><Label x={-4} y={-20 + offset} size={group === 0 ? 22 : 23} color="#655384">
                {group === 0 ? '纹理处理集群 · Texture Processing Cluster (TPC)' : '另一组 TPC'}
              </Label></g>
            </g>
            {[0, 1].map(side => {
              const n = 2 * group + side + 1, chosen = n === 2;
              const x = side * 320;
              return <g key={n} opacity={(group === 0 ? 1 : gpc) * (chosen ? 1 : 1 - close)}>
                <rect x={x} y={offset} width="300" height="173" rx="12" fill={chosen ? '#fff1df' : '#fff8ee'}
                  stroke={chosen ? palette.focus : '#ceaa80'} strokeWidth={chosen ? 3.5 : 2}/>
                <Label x={x + 18} y={36 + offset} size={25} color={palette.sm}>
                  {smName > .45 ? `SM ${n}` : `计算单元 ${n}`}
                </Label>
                {chosen && <g opacity={smName}><circle cx={x + 273} cy={26} r="9" fill={palette.focus}/><circle cx={x + 273} cy={26} r="14" fill="none" stroke={palette.focus} strokeWidth="1.5"/></g>}
                {group === 0 && <g opacity={arrivals[side] >= .999 ? 1 : 0}>
                  <BlockTicket x={x + 10} y={64 + offset} block={side} width={280} dense/>
                </g>}
              </g>;
            })}
          </g>;
        })}
        <g opacity={gpc * (1 - close)}><Label x={310} y={490} size={31} center color={palette.grid}>···</Label></g>
      </g>
    </g>
    <g opacity={1 - tpc}>
      {[0, 1].map((b) => {
        const travel = arrivals[b];
        if (travel <= 0) return null;
        const startX = 602, startY = 400 + b * 142;
        const destX = worldX(b * 320 + 4, cam), destY = worldY(103, cam);
        const bendY = b === 0 ? destY - 132 : destY + 151;
        const d = `M${startX} ${startY} C${startX + 105} ${startY} ${startX + 116} ${bendY} ${startX + 186} ${bendY} H${destX - 42} Q${destX - 18} ${bendY} ${destX - 18} ${destY} H${destX}`;
        return <g key={b}>
          <path d={d} fill="none" stroke={palette.block} strokeWidth="2" strokeOpacity=".55" pathLength="100" strokeDasharray="100" strokeDashoffset={100 * (1 - travel)}/>
          <path d={`M${destX-9} ${destY-5} l9 5 -9 5`} fill="none" stroke={palette.block} strokeWidth="2" opacity={range(travel, .88, 1)}/>
          {travel < .999 && <g opacity={Math.min(1, travel * 9)} transform={`translate(${mix(150, worldX(b * 320 + 10, cam), travel)} ${mix(352 + b * 142, worldY(64, cam), travel)}) scale(${mix(1, cam.scale, travel)})`}>
            <BlockTicket x={0} y={0} block={b} width={mix(448, 280, travel)} dense/>
          </g>}
        </g>;
      })}
    </g>
    <g opacity={smName * (1 - tpc)}><Label x={749} y={830} size={25} color={palette.sm}>流式多处理器 · Streaming Multiprocessor (SM)</Label></g>
    <g opacity={tpcName * (1 - gpc)}><Label x={749} y={830} size={25} color="#655384">这张 H100 的每个 TPC 包含两个 SM</Label></g>
    <g opacity={gpcName * (1 - close)}><Label x={749} y={830} size={25} color={palette.grid}>一个 GPC 包含多个 TPC</Label></g>
    <g opacity={close}><Label x={749} y={830} size={25} color={palette.focus}>SM 2&#x3000;·&#x3000;块 1 的线程 0 负责 C[2]</Label></g>
  </>;
}

export function H100CudaAssignment({chapter, beat, progress}: Props) {
  const beats = chapter === 'tasks' ? taskBeats : placementBeats;
  const t = Math.max(0, beats.indexOf(beat)) + Math.min(.99999, clamp(progress));
  return <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, fontFamily: 'Microsoft YaHei, Segoe UI, sans-serif'}}>
    <rect width="1920" height="1080" fill={palette.paper}/>
    {chapter === 'tasks' ? <Tasks t={t}/> : <Placement t={t}/>}
  </svg>;
}
