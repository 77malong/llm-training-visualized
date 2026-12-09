import type {ReactNode} from 'react';

type CudaTaskProgress = {
  thread: number;
  block: number;
  grid: number;
  dispatch: number;
  smName: number;
  writeback: number;
  reviewed?: {focus: number; coResidence: number};
  inputFocus?: {a: number; b: number; pairs: number};
};

const theme = {
  ink: '#1b3449',
  muted: '#52697d',
  a: {fill: '#dff1ea', edge: '#8ebdac', ink: '#166252'},
  b: {fill: '#e3edf8', edge: '#9db8d9', ink: '#285884'},
  block: {fill: '#f1eafd', edge: '#ad97ce', ink: '#62478a'},
  grid: {fill: '#edf5fe', edge: '#779cc5', ink: '#2a5c87'},
  sm: {fill: '#fff0df', edge: '#e4b986', ink: '#8e4c20'},
  write: {fill: '#d9efe5', edge: '#82b8a2', ink: '#165c50'},
};

const columns = [
  {x: 480, a: 1, b: 10, local: 0},
  {x: 800, a: 2, b: 20, local: 1},
  {x: 1120, a: 3, b: 30, local: 0},
  {x: 1440, a: 4, b: 40, local: 1},
];

const groupX = [328, 968];
const threadTop = 479;
const threadHeight = 81;
const dispatchDistance = 165;
const outputY = 786;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const acrossColumns = (value: number, index: number) => clamp(value * columns.length - index);
const interpolate = (start: number, end: number, progress: number) => start + (end - start) * progress;
const cubic = (a: number, b: number, c: number, d: number, t: number) =>
  (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t ** 2 * c + t ** 3 * d;

function Label({x, y, size, fill = theme.ink, weight = 650, center, children}: {
  x: number;
  y: number;
  size: number;
  fill?: string;
  weight?: number;
  center?: boolean;
  children: ReactNode;
}) {
  return <text x={x} y={y} fontSize={size} fill={fill} fontWeight={weight} textAnchor={center ? 'middle' : 'start'}>{children}</text>;
}

function NumberToken({x, y, value, color}: {x: number; y: number; value: number; color: string}) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-25" y="-17" width="50" height="34" rx="8" fill={color} stroke="#fff" strokeWidth="2"/>
    <Label x={0} y={7} size={22} fill="#fff" weight={800} center>{value}</Label>
  </g>;
}

function ReadPath({x, progress, a, b}: {x: number; progress: number; a: number; b: number}) {
  const routeA = `M${x} 296 H${x + 96} C${x + 140} 296 ${x + 146} 314 ${x + 146} 355 C${x + 146} 411 ${x + 111} 442 ${x + 36} ${threadTop}`;
  const routeB = `M${x} 364 L${x - 33} 400 V${threadTop}`;
  const active = progress > 0 && progress < 1;
  const leavingA = clamp(progress / .27);
  const turnA = clamp((progress - .27) / .28);
  const returnA = clamp((progress - .55) / .45);
  const moveX = progress < .27 ? interpolate(0, 96, leavingA)
    : progress < .55 ? cubic(96, 140, 146, 146, turnA) : cubic(146, 146, 111, 36, returnA);
  const moveY = progress < .27 ? 296
    : progress < .55 ? cubic(296, 296, 314, 355, turnA) : cubic(355, 411, 442, threadTop, returnA);
  const leavingB = clamp(progress / .37);
  const descendB = clamp((progress - .37) / .63);
  return <g opacity={active ? 1 : .37}>
    <path d={routeA} fill="none" stroke={theme.a.ink} strokeWidth={active ? 3 : 2} pathLength="100" strokeDasharray={active ? '100' : '2 3'} strokeDashoffset={active ? 100 * (1 - progress) : 0}/>
    <path d={routeB} fill="none" stroke={theme.b.ink} strokeWidth={active ? 3 : 2} pathLength="100" strokeDasharray={active ? '100' : '2 3'} strokeDashoffset={active ? 100 * (1 - progress) : 0}/>
    {active && <>
      <NumberToken x={x + moveX} y={moveY} value={a} color={theme.a.ink}/>
      <NumberToken x={x - 33 * leavingB} y={progress < .37 ? interpolate(364, 400, leavingB) : interpolate(400, threadTop, descendB)} value={b} color={theme.b.ink}/>
    </>}
  </g>;
}

export function H100CudaTaskWide({thread, block, grid, dispatch, smName, writeback, reviewed, inputFocus}: CudaTaskProgress) {
  const workTop = threadTop + dispatchDistance * dispatch;
  const readGuideOpacity = 1 - Math.max(block, grid, dispatch);
  const showHardware = clamp(dispatch * 7);
  const outputOpacity = clamp((dispatch - .75) * 4);
  const activeWrite = writeback > 0 && writeback < 1;
  const columnWrite = (index: number) => reviewed ? writeback : acrossColumns(writeback, index);
  const status = writeback > 0 ? (activeWrite ? (reviewed ? '结果写回输出数组' : '逐列查看写回') : '结果已写回')
    : dispatch > 0 ? '硬件调度'
    : grid > 0 ? '一次启动的网格'
    : block > 0 ? '组成线程块'
    : inputFocus && (inputFocus.a > 0 || inputFocus.b > 0) ? '两个输入数组'
    : inputFocus && inputFocus.pairs > 0 && inputFocus.pairs < 1 ? '同一位置配成一对'
    : '每个线程读两个输入';

  return <g>
    <rect x="90" y="181" width="1740" height="709" rx="23" fill="#f9fcff" stroke="#adc8df" strokeWidth="2"/>
    <Label x={138} y={reviewed ? 226 : 234} size={35} weight={800}>两个数组按对应位置相加</Label>
    <Label x={1648} y={233} size={21} fill={theme.muted} center>{status}</Label>

    {columns.map(({x}, index) => {
      const read = acrossColumns(thread, index);
      const write = columnWrite(index);
      const reading = read > 0 && read < 1 && block === 0;
      const writing = !reviewed && write > 0 && write < 1;
      if (!reading && !writing) return null;
      return <rect key={x} x={x - 119} y="241" width="238" height={writing ? 629 : 328} rx="14"
        fill={writing ? theme.write.fill : theme.grid.fill} stroke={writing ? theme.write.edge : theme.grid.edge}
        fillOpacity=".48" strokeOpacity=".65" strokeWidth="1.5"/>;
    })}

    {inputFocus && <>
      {(['a', 'b'] as const).map((row, index) => <g key={row} opacity={inputFocus[row]}>
        <rect x="124" y={263 + index * 68} width="1430" height="66" rx="13" fill={theme[row].fill} stroke={theme[row].ink} strokeWidth="3"/>
        <path d={`M124 ${276 + index * 68} v40`} stroke={theme[row].ink} strokeWidth="6" strokeLinecap="round"/>
      </g>)}
      {columns.map(({x}, index) => {
        const opacity = Math.sin(Math.PI * acrossColumns(inputFocus.pairs, index));
        return opacity > .01 && <rect key={x} x={x - 105} y="264" width="210" height="132" rx="13"
          fill={theme.grid.fill} stroke={theme.grid.ink} strokeWidth="3" opacity={opacity}/>;
      })}
    </>}
    <Label x={142} y={303} size={26} fill={theme.a.ink} weight={800}>数组 A</Label>
    <Label x={142} y={371} size={26} fill={theme.b.ink} weight={800}>数组 B</Label>
    {columns.map(({x, a, b}, index) => {
      const amount = acrossColumns(thread, index);
      const active = amount > 0 && amount < 1;
      return <g key={x}>
        <Label x={x} y={257} size={19} fill={theme.muted} center>{`位置 ${index}`}</Label>
        <rect x={x - 96} y="270" width="192" height="52" rx="10" fill={theme.a.fill} stroke={active ? theme.a.ink : theme.a.edge} strokeWidth={active ? 2.6 : 1.3}/>
        <Label x={x} y={307} size={35} fill={theme.a.ink} weight={800} center>{a}</Label>
        <rect x={x - 96} y="338" width="192" height="52" rx="10" fill={theme.b.fill} stroke={active ? theme.b.ink : theme.b.edge} strokeWidth={active ? 2.6 : 1.3}/>
        <Label x={x} y={375} size={35} fill={theme.b.ink} weight={800} center>{b}</Label>
        {amount > 0 && <g opacity={readGuideOpacity}><ReadPath x={x} progress={amount} a={a} b={b}/></g>}
      </g>;
    })}

    <g opacity={grid}>
      <rect x="304" y="413" width="1312" height="165" rx="16" fill={theme.grid.fill} fillOpacity={.7 * (1 - dispatch)} stroke={theme.grid.edge} strokeWidth="2.6" pathLength="100" strokeDasharray={dispatch > 0 ? '.35 .26' : '100'} strokeDashoffset={dispatch > 0 ? 0 : 100 * (1 - grid)}/>
      <Label x={331} y={443} size={23} fill={theme.grid.ink} weight={800}>网格（Grid） · 一次启动包含这些线程块</Label>
      {reviewed && groupX.map((x, index) => {
        const center = x + 312;
        return <g key={x} opacity={clamp((dispatch - .18) * 2)}>
          <rect x={center - 127} y="468" width="254" height="51" rx="10" fill={theme.block.fill} stroke={theme.block.edge} strokeWidth="1.6"/>
          <Label x={center} y={502} size={24} fill={theme.block.ink} center>{`线程块（Block）${index}`}</Label>
          <path d={`M${center} 522 V570 m-8 -8 8 8 8 -8`} fill="none" stroke={theme.sm.ink} strokeWidth="2.5" opacity=".74"/>
        </g>;
      })}
    </g>

    <g opacity={showHardware}>
      {groupX.map((x, index) => <g key={x}>
        <rect x={x - 4} y="581" width="632" height="160" rx="15" fill={theme.sm.fill} stroke={theme.sm.edge} strokeWidth="2.3"/>
        <Label x={x + 13} y={605} size={22} fill={theme.sm.ink} weight={800}>
          {smName > .5 ? `流式多处理器（SM）${index + 1}` : `硬件执行单元 ${index + 1}`}
        </Label>
      </g>)}
    </g>

    {groupX.map((x, i) => <g key={x} transform={`translate(0 ${dispatchDistance * dispatch})`}>
      <g opacity={block}>
        <rect x={x} y="449" width="624" height="118" rx="12" fill={theme.block.fill} stroke={theme.block.edge} strokeWidth="2" pathLength="100" strokeDasharray="100" strokeDashoffset={100 * (1 - block)}/>
        <Label x={x + 18} y={473} size={20} fill={theme.block.ink} weight={800}>{`线程块（Block）${i}`}</Label>
      </g>
      {columns.slice(i * 2, i * 2 + 2).map(({x: center, a, b, local}, offset) => {
        const index = i * 2 + offset;
        const amount = acrossColumns(thread, index);
        const write = columnWrite(index);
        const writingHere = write > 0 && write < 1;
        const readingHere = amount > 0 && amount < 1 && block === 0;
        return <g key={center}>
          <rect x={center - 107} y={threadTop} width="214" height={threadHeight} rx="10" fill="#fff" stroke={writingHere ? theme.write.ink : readingHere ? theme.grid.ink : block > .5 ? theme.block.edge : '#b8cbdc'} strokeWidth={writingHere || readingHere ? 3 : 1.8}/>
          <Label x={center} y={507} size={22} fill={block > .5 ? theme.block.ink : theme.muted} center>
            {block > .5 ? `线程 ${local} · 位置 ${index}` : `线程 · 位置 ${index}`}
          </Label>
          <Label x={center} y={543} size={29} weight={750} center>
            {write > 0 ? `${a} + ${b} = ${a + b}` : amount >= .92 ? `${a} + ${b}` : '···'}
          </Label>
        </g>;
      })}
    </g>)}

    <g opacity={outputOpacity}>
      <Label x={142} y={818} size={26} fill={theme.write.ink} weight={800}>输出数组</Label>
      {columns.map(({x, a, b}, index) => {
        const write = columnWrite(index);
        const focus = reviewed && write >= 1 ? Math.sin(Math.PI * acrossColumns(reviewed.focus, index)) : 0;
        const writingHere = write > 0 && write < 1;
        const startY = workTop + threadHeight;
        const tokenY = startY + (outputY - startY + 20) * write;
        return <g key={x}>
          <path d={`M${x} ${startY} V${outputY}`} fill="none" stroke={theme.write.ink} strokeWidth={writingHere ? 3 : 1.6} strokeDasharray={write === 0 ? '6 7' : undefined} opacity={writingHere ? 1 : .3}/>
          <rect x={x - 96} y={outputY} width="192" height="53" rx="10" fill={write >= 1 ? theme.write.fill : '#f3f8f7'} stroke={writingHere ? theme.write.ink : theme.write.edge} strokeWidth={writingHere ? 2.5 : 1.5}/>
          <Label x={x} y={824} size={35} fill={theme.write.ink} weight={800} center>{write >= 1 ? a + b : '·'}</Label>
          <Label x={x} y={861} size={17} fill={theme.muted} center>{`位置 ${index}`}</Label>
          {focus > .01 && <rect x={x - 100} y={outputY - 4} width="200" height="61" rx="13"
            fill="none" stroke={theme.write.ink} strokeWidth="3.5" opacity={focus}/>}
          {writingHere && <NumberToken x={x} y={tokenY} value={a + b} color={theme.write.ink}/>}
        </g>;
      })}
    </g>
    {reviewed && <g opacity={reviewed.coResidence}>
      <Label x={1721} y={542} size={23} weight={800} center>另一种调度</Label>
      <rect x="1628" y="560" width="186" height="181" rx="15" fill={theme.sm.fill} stroke={theme.sm.edge} strokeWidth="2.3"/>
      <Label x={1721} y={596} size={24} fill={theme.sm.ink} weight={800} center>同一个 SM</Label>
      {[0, 1].map(index => <g key={index} transform={`translate(0 ${index * 58})`}>
        <rect x="1644" y="613" width="154" height="46" rx="9" fill={theme.block.fill} stroke={theme.block.edge} strokeWidth="2"/>
        <Label x={1721} y={644} size={23} fill={theme.block.ink} center>{`线程块 ${index}`}</Label>
      </g>)}
    </g>}
    <g opacity={reviewed ? 0 : smName}>
      <text x="1782" y="880" fontSize="16" fill={theme.muted} textAnchor="end">图中展示一种调度。资源足够时，一个 SM 可同时驻留多个线程块。</text>
    </g>
  </g>;
}
