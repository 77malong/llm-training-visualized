import {OptionalAudio} from '../../components/OptionalAudio';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import stopPoints from '../../../content/E02/h100/animation-cues.json';
import connectivitySegments from '../../../content/E02/h100/connectivity-segments.json';
import timing from '../../../content/E02/h100/cuda-timeline.json';
import {H100FourNodeOverview, h100ClusterRoutes} from './H100FourNodeOverview';
import {H100OpeningOverview, type H100OpeningFocus} from './H100OpeningOverview';
import {H100CudaAssignment} from './H100CudaAssignment';
import {H100CudaSm} from './H100CudaSm';
import {reviewH100Captions, type H100Caption} from './h100ReviewedCaptions';

type Point = readonly [number, number];

type ConnectivityCue = {kind: string; start: number; end: number; action?: number; onward?: number};
type CueLookup = (kind: string) => ConnectivityCue;

function makeLookup(events: ConnectivityCue[]): CueLookup {
  const cues = new Map(events.map(event => [event.kind, event]));
  return kind => {
    const event = cues.get(kind);
    if (!event) throw new Error(`Missing connectivity cue: ${kind}`);
    return event;
  };
}

const connectivityCue = makeLookup(connectivitySegments.events);

const cam = Easing.inOut(Easing.cubic);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const tween = (frame: number, from: number, to: number, easing: (t: number) => number = cam) =>
  interpolate(frame, [from, to], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
const begin = (event: ConnectivityCue) => event.action ?? event.start;

const host = '#913e69';
const local = '#9e541e';
const remote = '#0b7388';
const hostPath: Point[] = [[1355, 368], [1339, 368], [1327, 373], [1322, 385], [1322, 419], [1317, 432], [1303, 438], [1192, 438]];
const nicPciePath: Point[] = [[1192, 472], [1303, 472], [1317, 477], [1322, 491], [1322, 518], [1327, 530], [1339, 536], [1365, 536]];
// The dashed lane links the I/O and HBM endpoints at the functional level.
const hostToHbm: Point[] = [[1192, 438], [1172, 438], [1172, 302], [546, 302], [546, 430], [285, 430]];
const hbmToNicPcie: Point[] = [[285, 497], [546, 497], [546, 302], [1172, 302], [1172, 472], [1192, 472]];
const insideNic: Point[] = [[1365, 536], [1385, 569], [1567, 569], [1587, 536]];
const nicNetworkPath: Point[] = [[1587, 536], [1651, 536]];
const localIn = h100ClusterRoutes.local.slice(0, 2);
const localOut = h100ClusterRoutes.local.slice(1);
const remoteIn = h100ClusterRoutes.remote.slice(0, 2);
const remoteAcross = h100ClusterRoutes.remote.slice(2, 10);
const remoteOut = h100ClusterRoutes.remote.slice(10);

function prefixOfPath(points: readonly Point[], amount: number): Point[] {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  let distance = lengths.reduce((sum, length) => sum + length, 0) * amount;
  const prefix = [points[0]];
  for (const [index, length] of lengths.entries()) {
    const [x0, y0] = points[index];
    const [x1, y1] = points[index + 1];
    if (distance < length) {
      prefix.push([mix(x0, x1, distance / length), mix(y0, y1, distance / length)]);
      break;
    }
    prefix.push([x1, y1]);
    distance -= length;
  }
  return prefix;
}

function Route({points, amount, color, dashed = false}: {points: readonly Point[]; amount: number; color: string; dashed?: boolean}) {
  if (amount <= 0) return null;
  const drawn = prefixOfPath(points, amount).map(([x, y]) => `${x},${y}`).join(' ');
  return <g>
    <polyline points={drawn} fill="none" stroke={color} opacity=".15" strokeWidth="17" strokeLinejoin="round" strokeLinecap="round"/>
    <polyline points={drawn} fill="none" stroke={color} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dashed ? '9 7' : undefined}/>
  </g>;
}

function Packet({point: [x, y], color, word, side = 'above'}: {point: Point; color: string; word: string; side?: 'above' | 'right' | 'below'}) {
  const left = side === 'right' ? 18 : -49;
  const top = side === 'above' ? -44 : side === 'below' ? 15 : -16;
  return <g transform={`translate(${x} ${y})`}>
    <circle r="13" fill={color} opacity=".19"/>
    <circle r="9" fill="white"/>
    <circle r="6" fill={color}/>
    <rect x={left} y={top} width="98" height="31" rx="9" fill={color} stroke="white" strokeWidth="2"/>
    <text x={left + 49} y={top + 21} fill="white" textAnchor="middle" fontSize="16" fontWeight="800">{word}</text>
  </g>;
}

function endOf(points: readonly Point[]): Point {
  return points[points.length - 1];
}

function at(points: readonly Point[], amount: number) {
  return endOf(prefixOfPath(points, amount));
}

function PayloadSlot({x, y, color, children}: {x: number; y: number; color: string; children: string}) {
  return <g>
    <rect x={x} y={y} width="82" height="22" rx="5" fill={color} stroke="white" strokeWidth="1.5"/>
    <text x={x + 41} y={y + 16} fill="white" textAnchor="middle" fontSize="14" fontWeight="750">{children}</text>
  </g>;
}

function StageNote({x, y, color, children}: {x: number; y: number; color: string; children: string}) {
  return <g>
    <rect x={x} y={y} width="244" height="40" rx="9" fill="#fff" stroke={color} strokeWidth="1.3"/>
    <text x={x + 122} y={y + 26} textAnchor="middle" fill={color} fontSize="18" fontWeight="750">{children}</text>
  </g>;
}

function MemoryHandoff({progress, points, color}: {progress: number; points: Point[]; color: string}) {
  return <g>
    <Route points={points} amount={progress} color={color} dashed/>
    <text x="775" y="283" textAnchor="middle" fill={color} fontSize="18" fontWeight="750">显存读写 · 功能路径</text>
  </g>;
}

function SingleCard({frame, cue}: {frame: number; cue: CueLookup}) {
  const first = cue('host').start;
  const hbm = cue('hbm').start;
  const compute = cue('compute').start;
  const nic = cue('nic-intro').start;
  const pullback = cue('pullback').start;
  const slices: [number, H100OpeningFocus][] = [[pullback, 'pullback'], [nic, 'nic'], [compute, 'compute'], [hbm, 'hbm'], [first, 'host'], [0, 'opening']];
  const focus = slices.find(([start]) => frame >= start)?.[1];
  const hostStart = begin(cue('host'));
  const input = tween(frame, hostStart, hostStart + 55);
  const nicCue = cue('nic-intro');
  const onward = nicCue.onward ?? begin(nicCue) + 60;
  const nicArrival = onward - 22;
  const outgoing = tween(frame, begin(nicCue), nicArrival);
  const throughNic = tween(frame, nicArrival, onward, Easing.linear);
  const onNetwork = tween(frame, onward, nicCue.end - 8);
  const nicPacket = onNetwork > 0 ? at(nicNetworkPath, onNetwork) : outgoing === 1 ? at(insideNic, throughNic) : at(nicPciePath, outgoing);
  const storeInput = tween(frame, hbm - 14, hbm + 58, Easing.inOut(Easing.sin));
  const readGradient = tween(frame, begin(nicCue) - 60, begin(nicCue), Easing.inOut(Easing.sin));
  return <>
    <H100OpeningOverview animated focus={focus}/>
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: 'absolute', fontFamily: 'Microsoft YaHei, sans-serif'}}>
      {frame < compute && <g opacity={1 - tween(frame, compute - 17, compute)}>
        {frame < hbm + 4 && <Route points={hostPath} amount={input} color={host}/>}
        {input === 0 && <PayloadSlot x={1390} y={385} color={host}>训练输入</PayloadSlot>}
        {storeInput > 0 && <g opacity={1 - tween(frame, hbm + 58, hbm + 78)}>
          <MemoryHandoff progress={storeInput} points={hostToHbm} color={host}/>
        </g>}
        {input > 0 && <Packet point={storeInput > 0 ? at(hostToHbm, storeInput) : at(hostPath, input)} word="训练输入" color={host}/>}
      </g>}
      {focus === 'compute' && Array.from({length: 4}, (_, i) => {
        const start = begin(cue('compute')) + i * 4;
        const active = tween(frame, start - 12, start + 1);
        return <rect key={i} x={571 + i * 125} y="425" width="36" height="21" rx="5" fill="#e69c59" opacity={active * .77}/>;
      })}
      {focus === 'nic' && <>
        {readGradient > 0 && <g opacity={1 - tween(frame, begin(nicCue), nicArrival)}>
          <MemoryHandoff progress={readGradient} points={hbmToNicPcie} color={remote}/>
        </g>}
        <Route points={nicPciePath} amount={outgoing} color={remote} dashed/>
        <Route points={nicNetworkPath} amount={onNetwork} color={remote}/>
        <g opacity={tween(frame, nic, nic + 14)}>
          <Packet point={readGradient < 1 ? at(hbmToNicPcie, readGradient) : nicPacket} word="梯度块" color={remote} side="below"/>
        </g>
      </>}
    </svg>
  </>;
}

function FourServers({frame, reveal, cue}: {frame: number; reveal: number; cue: CueLookup}) {
  const first = cue('local-first');
  const newDestination = cue('remote-first').start;
  const recap = cue('recap').start;
  const a = tween(frame, begin(first), first.end - 8);
  const b = tween(frame, begin(cue('local-last')), cue('local-last').end - 13);
  const c = tween(frame, begin(cue('remote-first')), cue('remote-first').end - 8);
  const network = cue('remote-network');
  const d = tween(frame, begin(network), network.end - 12, Easing.linear);
  const e = tween(frame, begin(cue('remote-last')), cue('remote-last').end - 15);
  const movingLocally = frame >= first.start && frame < newDestination;
  const movingRemotely = frame >= newDestination && frame < recap;
  return <>
    <H100FourNodeOverview animated/>
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: 'absolute', fontFamily: 'Microsoft YaHei, sans-serif'}}>
      {frame < first.start && <rect x="436" y="262" width="105" height="64" rx="8" fill="none" stroke={remote} strokeWidth="4" opacity={Math.sin(reveal * Math.PI) * .85}/>}
      {movingLocally && <>
        <Route points={localIn} amount={a} color={local}/>
        <Route points={localOut} amount={b} color={local}/>
        {a === 0 && <PayloadSlot x={447} y={298} color={local}>梯度块</PayloadSlot>}
        {a > 0 && b < 1 && <Packet point={b > 0 ? at(localOut, b) : at(localIn, a)} word="梯度块" color={local} side="right"/>}
        {b === 1 && <PayloadSlot x={447} y={460} color={local}>梯度已到</PayloadSlot>}
        <StageNote x={572} y={443} color={local}>{b === 1 ? 'A 机 GPU 7 已收到' : 'A 机 GPU 3 → GPU 7'}</StageNote>
      </>}
      {(movingRemotely || frame >= recap) && <>
        <Route points={remoteIn} amount={c} color={remote} dashed/>
        <Route points={remoteAcross} amount={d} color={remote}/>
        <Route points={remoteOut} amount={e} color={remote} dashed/>
        {c === 0 && <PayloadSlot x={447} y={298} color={remote}>梯度块</PayloadSlot>}
        {c > 0 && c < 1 && <Packet point={at(remoteIn, c)} word="梯度块" color={remote} side="below"/>}
        {c === 1 && d === 0 && <Packet point={[749, 319]} word="梯度块" color={remote} side="below"/>}
        {d > 0 && d < 1 && <Packet point={at(remoteAcross, d)} word="梯度块" color={remote}/>}
        {d === 1 && e === 0 && <Packet point={[1170, 319]} word="梯度块" color={remote} side="below"/>}
        {e > 0 && e < 1 && <Packet point={at(remoteOut, e)} word="梯度块" color={remote} side="below"/>}
        {e === 1 && <PayloadSlot x={1383} y={298} color={remote}>梯度已到</PayloadSlot>}
        <StageNote x={1088} y={396} color={remote}>{e === 1 ? 'B 机 GPU 0 已收到' : 'A 机 GPU 3 → B 机 GPU 0'}</StageNote>
      </>}
      {frame >= recap && <>
        <Route points={h100ClusterRoutes.local} amount={1} color={local}/>
        <PayloadSlot x={447} y={460} color={local}>梯度已到</PayloadSlot>
        <StageNote x={572} y={443} color={local}>机内 · 到 A 机 GPU 7</StageNote>
      </>}
    </svg>
  </>;
}

function Diagram({cue}: {cue: CueLookup}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pullback = begin(cue('pullback'));
  const zoom = tween(frame, pullback, pullback + Math.round(fps * 1.9), Easing.linear);
  const motion = cam(zoom);
  return <>
    {zoom < .57 && <AbsoluteFill style={{transformOrigin: '35% 46%', transform: `scale(${mix(1, .84, motion)})`, opacity: 1 - tween(zoom, .08, .57)}}>
      <SingleCard frame={frame} cue={cue}/>
    </AbsoluteFill>}
    {zoom > .42 && <AbsoluteFill style={{transformOrigin: '488.5px 294px', transform: `translate(${mix(151, 0, motion)}px, ${mix(178, 0, motion)}px) scale(${mix(1.47, 1, motion)})`, opacity: tween(zoom, .42, .86)}}>
      <FourServers frame={frame} reveal={zoom} cue={cue}/>
    </AbsoluteFill>}
  </>;
}

function SceneCaption({captions}: {captions: readonly H100Caption[]}) {
  const {fps} = useVideoConfig();
  const ms = useCurrentFrame() * 1000 / fps;
  const text = captions.find(part => part.startMs <= ms && ms < part.endMs)?.text;
  if (!text) return null;
  return <div style={{position: 'absolute', top: 915, left: 90, right: 90, textAlign: 'center', color: '#1b3449', fontFamily: 'Microsoft YaHei, sans-serif', fontSize: 29, fontWeight: 750, lineHeight: '35px'}}>{text}</div>;
}

function ConnectivitySegments() {
  return <AbsoluteFill style={{background: '#f3f7fb', overflow: 'hidden'}}>
    <Diagram cue={connectivityCue}/>
    {connectivitySegments.scenes.map(scene => <Sequence key={scene.id} name={scene.title} from={scene.from} durationInFrames={scene.frames}>
      <Sequence from={connectivitySegments.audioOffsetFrames} durationInFrames={scene.frames - connectivitySegments.audioOffsetFrames} layout="none">
        <OptionalAudio file={`generated/E02-H100-ConnectivityCuda/${scene.id}.wav`}/>
      </Sequence>
      <SceneCaption captions={reviewH100Captions(scene.id, scene.captions)}/>
    </Sequence>)}
  </AbsoluteFill>;
}

type TeachingBeat = typeof timing.chapters[number]['beats'][number];
const animationCues: Readonly<Record<string, readonly number[]>> = stopPoints;

function TeachingPicture({chapter, beat}: {chapter: string; beat: TeachingBeat}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const end = Math.max(1, beat.frames - 1);
  const progress = interpolate(frame * 1000 / fps,
    [0, ...beat.captions.map(caption => caption.startMs), end * 1000 / fps],
    animationCues[beat.id],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (chapter !== 'sm') {
    return <>
      <H100CudaAssignment chapter={chapter === 'tasks' ? 'tasks' : 'placement'} beat={beat.id} progress={progress}/>
      {beat.id === 'arrays' && frame < 18 && <AbsoluteFill style={{opacity: 1 - tween(frame, 0, 18)}}>
        <H100OpeningOverview animated focus="compute"/>
      </AbsoluteFill>}
    </>;
  }
  if (beat.id === 'miss' && frame < 15) {
    return <>
      <H100CudaSm beat={beat.id} progress={progress}/>
      <AbsoluteFill style={{opacity: 1 - tween(frame, 0, 15)}}>
        <H100CudaAssignment chapter="placement" beat="into-sm" progress={1}/>
      </AbsoluteFill>
    </>;
  }
  if (beat.id === 'return') {
    const reveal = tween(progress, .06, .66);
    return <>
      <H100OpeningOverview animated focus="nic"/>
      {reveal < 1 && <AbsoluteFill style={{opacity: 1 - reveal, transformOrigin: '62% 48%', scale: 1 - reveal * .12}}>
        <H100CudaSm beat="tensor" progress={1}/>
      </AbsoluteFill>}
    </>;
  }
  return <H100CudaSm beat={beat.id} progress={progress}/>;
}

export const h100CudaVoiceOptimizedDuration = timing.frames;

export function H100ConnectivityCudaV6() {
  return <AbsoluteFill style={{background: '#f3f7fb', overflow: 'hidden'}}>
    <Sequence name="H100 总览" durationInFrames={timing.introFrames}>
      <ConnectivitySegments/>
    </Sequence>
    {timing.chapters.map(chapter => <Sequence key={chapter.id} name={chapter.title} from={chapter.from} durationInFrames={chapter.frames}>
      <OptionalAudio file={chapter.audio}/>
      {chapter.beats.map(beat => <Sequence key={beat.id} name={beat.captions[0].text} from={beat.from} durationInFrames={beat.frames}>
        <TeachingPicture chapter={chapter.id} beat={beat}/>
        <SceneCaption captions={beat.captions}/>
      </Sequence>)}
    </Sequence>)}
    <Sequence name="从单卡到四机八卡" from={timing.outroStart} trimBefore={timing.outroOffset} durationInFrames={timing.frames - timing.outroStart}>
      <ConnectivitySegments/>
    </Sequence>
  </AbsoluteFill>;
}
