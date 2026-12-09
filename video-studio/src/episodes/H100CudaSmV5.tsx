import type {ReactNode} from 'react';

type BeatProps = {beat: string; progress: number};
type Point = readonly [number, number];
type Tone = {ink: string; fill: string; edge: string};

const ink = '#19344b';
const muted = '#536b80';
const blue = {ink: '#285981', fill: '#e9f3fe', edge: '#98b8d5'};
const green = {ink: '#176253', fill: '#e3f3eb', edge: '#8fbba8'};
const violet = {ink: '#62488b', fill: '#f1ebfa', edge: '#b5a3d4'};
const amber = {ink: '#8b4a22', fill: '#fff1e3', edge: '#e2b98c'};
const neutral = {ink: muted, fill: '#f4f8fb', edge: '#c7d7e3'};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const cut = (value: number, start: number, end: number) => clamp((value - start) / (end - start));
const soften = (value: number) => value * value * (3 - 2 * value);

function Text({x, y, children, size = 23, color = ink, weight = 650, center = false}: {
  x: number; y: number; children: ReactNode; size?: number; color?: string; weight?: number; center?: boolean;
}) {
  return <text x={x} y={y} fontSize={size} fill={color} fontWeight={weight} textAnchor={center ? 'middle' : 'start'}>{children}</text>;
}

function Box({x, y, w, h, tone = neutral, active = false, children}: {
  x: number; y: number; w: number; h: number; tone?: Tone; active?: boolean; children?: ReactNode;
}) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="15" fill={tone.fill} stroke={active ? tone.ink : tone.edge} strokeWidth={active ? 3 : 1.8}/>
    {children}
  </g>;
}

function Stamp({x, y, word, tone, ghost = false}: {x: number; y: number; word: string; tone: Tone; ghost?: boolean}) {
  const width = word.length > 3 ? 96 : 62;
  return <g>
    <rect x={x - width / 2} y={y - 18} width={width} height="36" rx="9" fill={ghost ? '#fff' : tone.ink} stroke={tone.ink}
      strokeWidth={ghost ? 2.5 : 1} strokeDasharray={ghost ? '5 4' : undefined}/>
    <Text x={x} y={y + 8} size={22} color={ghost ? tone.ink : '#fff'} weight={750} center>{word}</Text>
  </g>;
}

function Track({points, progress, tone, word, request = false}: {
  points: readonly Point[]; progress: number; tone: Tone; word: string; request?: boolean;
}) {
  if (progress <= 0) return null;
  const distances = points.slice(1).map(([x, y], index) => Math.hypot(x - points[index][0], y - points[index][1]));
  let distance = progress * distances.reduce((sum, length) => sum + length, 0);
  const trace = [points[0]];
  for (const [index, length] of distances.entries()) {
    const [x, y] = points[index];
    const [nextX, nextY] = points[index + 1];
    if (distance < length) {
      trace.push([x + (nextX - x) * distance / length, y + (nextY - y) * distance / length]);
      break;
    }
    trace.push(points[index + 1]);
    distance -= length;
  }
  const [x, y] = trace[trace.length - 1];
  return <g>
    <polyline points={trace.map(point => point.join(',')).join(' ')} fill="none" stroke={tone.ink} strokeWidth={request ? 3 : 5}
      strokeDasharray={request ? '8 7' : undefined} strokeLinecap="round" strokeLinejoin="round" opacity={progress === 1 ? .4 : .84}/>
    {progress < 1 && <Stamp x={x} y={y} word={word} tone={tone} ghost={request}/>}
  </g>;
}

const requestToHbm: Point[] = [[555, 459], [952, 459], [1148, 459], [1387, 459], [1648, 459]];
const replyFromHbm: Point[] = [[1648, 459], [1387, 459], [1148, 459], [839, 459], [555, 459], [290, 459]];
const requestToL2: Point[] = [[555, 459], [839, 459], [1148, 459]];
const replyFromL2: Point[] = [[1148, 459], [839, 459], [555, 459], [210, 459]];
const loadA: Point[] = [[555, 459], [210, 459]];
const aToCore: Point[] = [[210, 502], [210, 530], [265, 570]];
const bToCore: Point[] = [[290, 502], [290, 530], [330, 570]];
const coreToRegister: Point[] = [[370, 570], [370, 465]];
const storeC: Point[] = [[370, 470], [555, 470], [658, 470], [658, 648], [896, 648], [896, 770]];
const registerToShared: Point[] = [[210, 459], [555, 459], [658, 459], [658, 546], [918, 546]];

function Register({values, active}: {values: readonly string[]; active: boolean}) {
  return <Box x={157} y={356} w={286} h={152} tone={blue} active={active}>
    <Text x={175} y={391} size={25} weight={800}>寄存器</Text>
    <Text x={175} y={418} size={17} color={blue.ink}>当前线程的操作数和结果</Text>
    {values.map((value, index) => <g key={index}>
      <rect x={175 + index * 80} y="444" width="70" height="44" rx="8" fill="#fff" stroke={blue.edge} strokeWidth="1.5"/>
      <Text x={210 + index * 80} y={475} size={26} color={blue.ink} center>{value}</Text>
    </g>)}
  </Box>;
}

function Calculation({beat, progress}: BeatProps) {
  const miss = beat === 'miss';
  const add = beat === 'add';
  const hit = beat === 'l2-hit';
  const share = beat === 'share';
  const reuse = hit || share;
  const p = clamp(progress);
  const missRequest = miss ? cut(p, .12, .64) : 0;
  const missReply = miss ? cut(p, .66, .86) : 0;
  const aReply = miss ? cut(p, .89, .97) : 0;
  const l2Request = hit ? cut(p, .55, .79) : 0;
  const l2Reply = hit ? cut(p, .82, .97) : 0;
  const inputsReady = add || missReply === 1;
  const valueThree = add || aReply === 1;
  const sumReady = add && p >= .29;
  const inResultRegister = add && p >= .43;
  const outputReady = add && p >= .72;
  const allReady = add && p >= .85;
  const l2Copy = !miss || missReply >= .39;
  const l1State = (miss && missRequest >= .26 || hit && l2Request >= .48) && !inputsReady && l2Reply < 1 ? '未命中' : '自动缓存';
  const l2State = hit && l2Request === 1 ? '命中' : miss && missRequest >= .54 && !l2Copy ? '未命中' : '多个 SM 共用';
  const sharedStored = share && p >= .4;
  const sharedSync = share && p >= .43 && p < .58;
  const sharedRead = share ? cut(p, .58, .73) : 0;
  const sharedDone = share && p >= .83;
  const registerValues = reuse ? [hit && l2Reply < 1 ? '·' : '30'] : [valueThree ? '3' : '·', inputsReady ? '30' : '·', inResultRegister ? '33' : '·'];
  const stage = reuse ? '同一个 B[2] 供两行使用' : 'Block 1 · 线程 0 · 下标 2';

  return <g>
    <Text x={137} y={233} size={34} weight={800}>{reuse ? '同一个数怎样被复用？' : '一个 SM 怎样算出第三格？'}</Text>
    <Text x={1746} y={232} size={19} color={muted} weight={600} center>{reuse ? '下一次启动' : 'FP32 数组加法'}</Text>
    <rect x="117" y="279" width="1430" height="369" rx="19" fill="#f4f8fd" stroke="#afc9de" strokeWidth="2"/>
    <Text x={139} y={309} size={19} color={blue.ink}>GPU 芯片</Text>
    <Box x={137} y={319} w={867} h={310} tone={amber} active>
      <Text x={157} y={345} size={22} color={amber.ink} weight={800}>{share || hit && p >= .55 ? 'SM 1 · 接手新的线程块' : 'SM 2 · 接手 Block 1'}</Text>
      <Register values={registerValues} active={add || missReply > .85 || l2Reply > .82}/>
      <Box x={465} y={357} w={185} h={151} tone={blue} active={missRequest > 0 || add && p > .49 || l2Request > 0}>
        <Text x={557} y={394} size={24} weight={800} center>加载／存储</Text>
        <Text x={557} y={420} size={18} color={blue.ink} center>发出读写请求</Text>
      </Box>
      <Box x={676} y={356} w={307} h={235} tone={neutral}>
        <Box x={689} y={369} w={281} h={121} tone={violet} active={missRequest > .08 && missRequest < .75 || l2Request > .1 && l2Request < .8}>
          <Text x={706} y={401} size={25} weight={800}>L1 数据缓存</Text>
          <Text x={706} y={427} size={18} color={l1State === '未命中' ? amber.ink : violet.ink}>{l1State}</Text>
        </Box>
        <Box x={689} y={498} w={281} h={79} tone={violet} active={share && p > .06}>
          <Text x={706} y={527} size={23} weight={800}>共享内存</Text>
          <Text x={706} y={556} size={17} color={violet.ink}>块内线程共用</Text>
          {sharedStored && <Stamp x={918} y={541} word="30" tone={violet}/>}
        </Box>
      </Box>
      <Box x={157} y={530} w={286} h={75} tone={add ? amber : neutral} active={add && p > .12 && p < .58}>
        <Text x={175} y={560} size={23} weight={800}>CUDA Core</Text>
        <Text x={175} y={586} size={17} color={amber.ink}>{sumReady ? '3 + 30 = 33' : '普通 FP32 加法'}</Text>
      </Box>
      <Box x={465} y={530} w={185} h={75}>
        <Text x={557} y={560} size={22} weight={800} center>Tensor Core</Text>
        <Text x={557} y={586} size={16} color={muted} center>矩阵乘加</Text>
      </Box>
      <Text x={825} y={617} size={16} color={muted} center>L1 与共享内存使用同一片上资源</Text>
    </Box>

    <Box x={1040} y={356} w={218} h={161} tone={violet} active={l2Copy || missRequest > .35}>
      <Text x={1060} y={393} size={25} weight={800}>L2 缓存</Text>
      <Text x={1060} y={422} size={19} color={l2State === '命中' ? green.ink : violet.ink}>{l2State}</Text>
      {l2Copy && <Text x={1060} y={500} size={18} color={blue.ink}>B[2] 的副本 · 30</Text>}
    </Box>
    <Box x={1290} y={356} w={205} h={161} tone={miss ? blue : neutral} active={missRequest > .65 || missReply > 0 && missReply < .3}>
      <Text x={1310} y={393} size={25} weight={800}>显存控制器</Text>
      <Text x={1310} y={422} size={18} color={blue.ink}>安排 HBM 读写</Text>
    </Box>
    <Box x={1567} y={356} w={213} h={161} tone={green} active={missRequest > .91 || missReply > 0 && missReply < .16}>
      <Text x={1587} y={393} size={25} weight={800}>HBM 显存</Text>
      <Text x={1587} y={421} size={17} color={green.ink}>存放原数组</Text>
      <Text x={1587} y={500} size={20} color={green.ink}>B[2] = 30</Text>
    </Box>
    <Text x={1120} y={600} size={18} color={muted}>{hit && l2Request === 1 ? '本次从 L2 返回' : '普通全局读取示意'}</Text>
    <Text x={1583} y={555} size={17} color={muted}>在 GPU 芯片外</Text>

    {!reuse && <g>
      <Text x={137} y={703} size={25} weight={800}>{stage}</Text>
      <Text x={137} y={783} size={22} color={green.ink}>全局输出 C</Text>
      {[11, 22, 33, 44].map((value, index) => {
        const x = 291 + index * 260;
        const visible = index === 2 ? outputReady : allReady;
        return <g key={index}>
          <Box x={x} y={735} w={170} h={70} tone={index === 2 ? green : neutral} active={index === 2}/>
          <Text x={x + 85} y={782} size={32} weight={800} color={visible ? green.ink : muted} center>{visible ? value : '·'}</Text>
          <Text x={x + 85} y={831} size={18} color={muted} center>{`下标 ${index}`}</Text>
        </g>;
      })}
      <Text x={137} y={864} size={17} color={muted}>{miss ? '空心标记为读请求，实心数字为返回数据。' : '结果经存储指令写回全局数组。'}</Text>
    </g>}
    {reuse && <g>
      <Text x={137} y={703} size={25} weight={800}>{stage}</Text>
      <Box x={137} y={726} w={1080} h={112} tone={violet} active={sharedSync}>
        <Text x={157} y={754} size={17} color={violet.ink}>同一个线程块 · 两行各算第三格</Text>
        {[3, 5].map((value, index) => {
          const x = 157 + 511 * index;
          return <g key={value}>
            <Box x={x} y={767} w={495} h={51} tone={sharedRead > 0 ? green : neutral} active={sharedDone}/>
            <Text x={x + 18} y={799} size={21} weight={750}>{`第 ${index + 1} 行 · ${value} + ${sharedRead > 0 ? '30' : '·'} = ${sharedDone ? value + 30 : '·'}`}</Text>
          </g>;
        })}
      </Box>
      <Box x={1260} y={726} w={520} h={112} tone={sharedSync ? amber : blue} active={sharedSync}>
        <Text x={1280} y={772} size={24} weight={800}>{hit ? '先到 L2 取同一个数' : p < .43 ? '先写共享内存' : sharedSync ? '全块同步 · 确认写入完成' : '两条线程各读一份'}</Text>
        <Text x={1280} y={808} size={18} color={muted}>{hit ? '假设刚才的副本还在' : sharedStored ? '共享内存中的 30 仍保留' : '由同一块中的一个线程写入'}</Text>
      </Box>
    </g>}

    {miss && <>
      {missReply === 0 && <Track points={requestToHbm} progress={missRequest} tone={blue} word="读 B[2]" request/>}
      {aReply === 0 && <Track points={replyFromHbm} progress={missReply} tone={blue} word="30"/>}
      <Track points={loadA} progress={aReply} tone={green} word="3"/>
    </>}
    {add && <>
      {p < .29 && <>
        <Track points={aToCore} progress={cut(p, .06, .25)} tone={green} word="3"/>
        <Track points={bToCore} progress={cut(p, .06, .25)} tone={blue} word="30"/>
      </>}
      {p >= .29 && p < .5 && <Track points={coreToRegister} progress={cut(p, .29, .43)} tone={green} word="33"/>}
      <Track points={storeC} progress={cut(p, .5, .72)} tone={green} word="33"/>
    </>}
    {hit && <>
      {l2Reply === 0 && <Track points={requestToL2} progress={l2Request} tone={blue} word="读 B[2]" request/>}
      <Track points={replyFromL2} progress={l2Reply} tone={blue} word="30"/>
    </>}
    {share && <>
      {p < .43 && <Track points={registerToShared} progress={cut(p, .23, .4)} tone={violet} word="30"/>}
      {sharedRead > 0 && <>
        <Track points={[[918, 552], [918, 663], [410, 663], [410, 767]]} progress={sharedRead} tone={violet} word="30"/>
        <Track points={[[918, 552], [918, 663], [921, 663], [921, 767]]} progress={sharedRead} tone={violet} word="30"/>
      </>}
    </>}
  </g>;
}

function Matrix({x, label, values, focus, tone, progress = 1}: {
  x: number; label: string; values: number[]; focus: number[]; tone: Tone; progress?: number;
}) {
  return <g>
    <Text x={x + 143} y={399} size={26} weight={800} color={tone.ink} center>{label}</Text>
    {values.map((value, index) => {
      const cellX = x + 146 * (index % 2);
      const cellY = 422 + 111 * Math.floor(index / 2);
      return <g key={index}>
        <Box x={cellX} y={cellY} w={139} h={103} tone={focus.includes(index) ? tone : neutral} active={focus.includes(index)}/>
        <Text x={cellX + 69} y={cellY + 68} size={47} weight={800} color={tone.ink} center>{progress > .72 || focus.includes(index) && progress > .43 ? value : '·'}</Text>
      </g>;
    })}
  </g>;
}

function Tensor({progress}: {progress: number}) {
  const p = clamp(progress);
  const focused = p > .2 && p < .75;
  const reshape = soften(cut(p, .82, 1));
  return <g>
    <Text x={137} y={233} size={34} weight={800}>训练里的矩阵乘加</Text>
    <Text x={1746} y={232} size={19} color={muted} center>线性层 · 小矩阵示意</Text>
    <Box x={137} y={282} w={1643} h={392} tone={amber} active>
      <Text x={157} y={321} size={23} color={amber.ink} weight={800}>SM 特写</Text>
      <Matrix x={170} label="输入 X" values={[1, 0, 2, 1]} focus={focused ? [2, 3] : []} tone={green}/>
      <Text x={494} y={534} size={39} color={muted} center>×</Text>
      <Matrix x={531} label="权重 W" values={[1, 2, 1, 0]} focus={focused ? [0, 2] : []} tone={blue}/>
      <Box x={865} y={447} w={316} h={139} tone={violet} active={p > .12 && p < .8}>
        <Text x={1023} y={499} size={30} weight={800} color={violet.ink} center>Tensor Core</Text>
        <Text x={1023} y={546} size={23} color={violet.ink} center>{p > .32 ? '2×1 + 1×1 = 3' : '矩阵乘加'}</Text>
      </Box>
      <Track points={[[826, 515], [863, 515]]} progress={cut(p, .15, .32)} tone={violet} word="乘加"/>
      <Matrix x={1320} label="结果块 Y" values={[1, 2, 3, 4]} focus={focused ? [2] : []} tone={green} progress={p}/>
      {p < .68 && <Track points={[[1184, 515], [1245, 515], [1245, 584], [1389, 584]]} progress={cut(p, .47, .6)} tone={violet} word="3"/>}
    </Box>
    <g opacity={reshape} transform={`translate(0 ${14 * (1 - reshape)})`}>
      <Text x={137} y={734} size={23} weight={800}>按行展开，可以得到刚才的数组 A</Text>
      {[1, 2, 3, 4].map((value, index) => <Box key={value} x={137 + index * 138} y={751} w={120} h={57} tone={green} active={index === 2}>
        <Text x={197 + index * 138} y={790} size={30} weight={800} color={green.ink} center>{value}</Text>
      </Box>)}
    </g>
    <Text x={137} y={864} size={17} color={muted}>矩阵格数用于演示乘加含义，实际运算使用实现选定的指令和分块。</Text>
  </g>;
}

export function H100CudaSmV5({beat, progress}: BeatProps) {
  const p = clamp(progress);
  const returnToCard = beat === 'return';
  return <svg width="1920" height="1080" viewBox="0 0 1920 1080" aria-label="一个 SM 的取数、计算与写回" style={{position: 'absolute', inset: 0, fontFamily: 'Microsoft YaHei, sans-serif'}}>
    <g opacity={returnToCard ? 1 - soften(p) : 1}>
      <rect width="1920" height="1080" fill="#f3f7fb"/>
      <Text x={80} y={96} size={53} weight={800}>一张 H100 怎样参与训练？</Text>
      <rect x="90" y="178" width="1740" height="714" rx="23" fill="#fbfdff" stroke="#abc5d9" strokeWidth="2"/>
      {beat === 'tensor' || returnToCard ? <Tensor progress={returnToCard ? 1 : p}/> : <Calculation beat={beat} progress={p}/>}
      <Text x={83} y={1029} size={18} color={muted}>H100 SXM5 80 GB · 局部功能示意</Text>
    </g>
  </svg>;
}
