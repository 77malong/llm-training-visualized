import type {ReactNode} from 'react';

type CudaTaskProps = {
  thread: number;
  block: number;
  grid: number;
  dispatch: number;
  smName: number;
};

const color = {
  ink: '#1b3449',
  muted: '#52697d',
  operandA: '#207461',
  operandB: '#3b6597',
  grid: '#285a85',
  block: '#61458a',
  sm: '#985224',
};

const inputA = [1, 2, 3, 4];
const inputB = [10, 20, 30, 40];
const blockX = [1317, 1552];
const positionX = [1375, 1477, 1610, 1712];

function Label({x, y, size, color: fill = color.ink, weight = 650, center = false, children}: {
  x: number;
  y: number;
  size: number;
  color?: string;
  weight?: number;
  center?: boolean;
  children: ReactNode;
}) {
  return <text x={x} y={y} fontSize={size} fill={fill} fontWeight={weight} textAnchor={center ? 'middle' : 'start'}>{children}</text>;
}

export function H100CudaTaskCloseUp({thread, block, grid, dispatch, smName}: CudaTaskProps) {
  const travel = Math.min(1, dispatch / .86);
  const writing = Math.max(0, (dispatch - .86) / .14);
  const drop = 59 * travel;
  const revealUnits = Math.min(1, dispatch * 5);
  const software = 1 - travel;
  const guides = thread * (1 - grid) * software;

  return <g>
    <Label x={1310} y={309} size={32} weight={800}>CUDA 任务怎样交给 GPU？</Label>
    <rect x="1298" y="346" width="513" height="518" rx="18" fill="#f7fbfe" stroke="#a6c8e5" strokeWidth="1.8"/>

    <Label x={1319} y={377} size={20} weight={800}>两个数组，按对应位置相加</Label>
    <Label x={1319} y={418} size={20} color={color.operandA} weight={800}>A</Label>
    <Label x={1319} y={458} size={20} color={color.operandB} weight={800}>B</Label>
    {positionX.map((x, i) => <g key={x}>
      <rect x={x - 31} y="392" width="62" height="35" rx="7" fill="#e2f1eb" stroke="#a0cdbd"/>
      <Label x={x} y={416} size={19} color={color.operandA} center>{inputA[i]}</Label>
      <rect x={x - 31} y="432" width="62" height="35" rx="7" fill="#e3edf8" stroke="#afc9e7"/>
      <Label x={x} y={456} size={19} color={color.operandB} center>{inputB[i]}</Label>
      <g opacity={guides} fill="none" strokeWidth="2.2" strokeLinejoin="round">
        <path d={`M${x + 22} 427 L${x + 39} 436 V480 L${x + 15} 513`} stroke={color.operandA}/>
        <path d={`M${x - 12} 467 V513`} stroke={color.operandB}/>
      </g>
    </g>)}

    <g opacity={grid * software}>
      <rect x="1308" y="474" width="471" height="112" rx="11" fill="#e6f0fb" stroke="#5684b1" strokeWidth="2"/>
      <Label x={1323} y={494} size={16} color={color.grid} weight={800}>本次启动的网格（Grid）</Label>
    </g>

    <g opacity={revealUnits}>
      {blockX.map((x, i) => <g key={x}>
        <rect x={x} y="541" width="216" height="86" rx="10" fill="#ffe9d2" stroke="#edc49a" strokeWidth="2"/>
        <g opacity={smName}>
          <Label x={x + 108} y={650} size={17} color={color.sm} center>{`流式多处理器（SM）${i + 1}`}</Label>
        </g>
      </g>)}
    </g>

    {blockX.map((x, i) => <g key={x} opacity={thread} transform={`translate(0 ${drop})`}>
      <g opacity={block}>
        <rect x={x + 8} y="498" width="200" height="66" rx="8" fill="#f0ebfa" stroke="#a690cb" strokeWidth="2"/>
        <Label x={x + 19} y={513} size={13} color={color.block} weight={800}>{`线程块（Block）${i}`}</Label>
      </g>
      {[0, 1].map(localIndex => {
        const index = i * 2 + localIndex;
        const center = positionX[index];
        return <g key={localIndex}>
          <rect x={center - 43} y="517" width="86" height="42" rx="5" fill="#fff" stroke={block > .5 ? '#cbb9e3' : '#c1d0de'}/>
          <Label x={center} y={534} size={13} color={block > .5 ? color.block : color.muted} center>
            {block > .5 ? `线程 ${localIndex} · 位置 ${index}` : `线程 · 位置 ${index}`}
          </Label>
          <Label x={center} y={551} size={14} center>{`${inputA[index]} + ${inputB[index]}`}</Label>
        </g>;
      })}
    </g>)}

    <g opacity={thread * software}>
      <Label x={1319} y={635} size={19} weight={800}>这里一个线程算一个位置</Label>
      <g opacity={block}>
        <Label x={1319} y={667} size={17} color={color.block}>每两个线程归入一个线程块，线程编号在块内从 0 开始。</Label>
      </g>
      <g opacity={grid}>
        <Label x={1319} y={700} size={17} color={color.grid}>这次启动的两个线程块组成一个网格。</Label>
      </g>
    </g>
    <g opacity={smName}>
      <Label x={1319} y={688} size={16} color={color.sm}>这次示意把两个线程块分到了两个 SM。</Label>
      <Label x={1319} y={714} size={16} color={color.sm}>资源足够时，一个 SM 可以同时驻留多个线程块。</Label>
    </g>

    {writing > 0 && <g opacity={Math.min(1, writing * 2)}>
      <Label x={1319} y={760} size={19} weight={800}>各线程把结果写回对应位置</Label>
      {positionX.map((x, i) => <g key={x}>
        <path d={`M${x} 767 V${767 + writing * 12}`} stroke={color.operandA} strokeWidth="2" strokeLinecap="round"/>
        <rect x={x - 34} y="785" width="68" height="45" rx="8" fill="#d8efe5" stroke="#83b6a3" strokeWidth="1.5"/>
        <Label x={x} y={814} size={23} color={color.operandA} weight={800} center>{inputA[i] + inputB[i]}</Label>
        <Label x={x} y={848} size={13} color={color.muted} center>{`位置 ${i}`}</Label>
      </g>)}
    </g>}
  </g>;
}
