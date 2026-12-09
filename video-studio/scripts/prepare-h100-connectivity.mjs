import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {probe, root, run} from './lib.mjs';

const fps = 30;
const rate = 1;
const audioOffsetFrames = 6;
const audioOffsetMs = audioOffsetFrames / fps * 1000;
const voice = 'Microsoft Yunxi';
const withHierarchy = process.argv.includes('--with-hierarchy');
const withCuda = process.argv.includes('--with-cuda');
assert(!(withHierarchy && withCuda), 'Choose one lesson variant');
const reuseCluster = withHierarchy || withCuda;
const baseAudioDir = path.join(root, 'public/generated/E02-H100-Connectivity');
const baseOutDir = path.join(root, 'out/E02/h100-connectivity-animation');
const variantSuffix = withCuda ? 'Cuda' : 'Hierarchy';
const audioDir = reuseCluster ? baseAudioDir + variantSuffix : baseAudioDir;
const fileBase = reuseCluster ? `h100-connectivity-${variantSuffix.toLowerCase()}` : 'h100-connectivity';
const outDir = reuseCluster ? path.join(root, 'out/E02', fileBase) : baseOutDir;

const hardwareGroupBeats = [
  {kind: 'tpc-pair', text: '芯片把两个这样的单元归在一组。', on: '两个这样的单元'},
  {kind: 'tpc-name', text: '这一组叫纹理处理集群，简称 TPC。', on: '纹理处理集群'},
  {kind: 'gpc-group', text: '多个这样的组，又归在芯片上的同一个区域。', on: '同一个区域'},
  withCuda
    ? {kind: 'gpc-exchange', text: '换成需要协作的计算，如果程序指定线程块集群，集群里的块就会在这个区域一起运行，也能按程序安排交换数据。', on: '在这个区域一起运行', onward: '交换数据'}
    : {kind: 'gpc-exchange', text: '如果程序把需要协作的线程块编成一个线程块集群，它们就能在这个区域一起运行、交换数据。', on: '就能在这个区域'},
  {kind: 'gpc-name', text: '这个区域叫 GPU 处理集群，简称 GPC。', on: 'GPU 处理集群'},
  {kind: 'counts', text: '这就是这张 H 一百里计算单元的三层分组。'},
  {kind: 'return-to-card', text: '放大看完，我们回到整张卡。', on: '回到整张卡'},
];

const hierarchyBeats = [
  {kind: 'assign', text: '比如，把两个数组逐项相加，不同线程可以算不同位置。', on: '逐项相加'},
  {kind: 'sm-work', text: '线程编成一组，叫线程块。图上两个单元各接手一个线程块，同时开算。', on: '各接手一个线程块', onward: '同时开算'},
  {kind: 'sm-name', text: '接手计算的单元叫流式多处理器，简称 SM。', on: '流式多处理器'},
];

const cudaBeats = [
  {kind: 'assign', text: '比如，要把这两个数组逐项相加。两边同一位置的数配成一对，一共有四对。', on: '同一位置'},
  {kind: 'thread', text: '每对数交给一个线程，英文叫 Thread。四对数，就用四个线程。', on: '一个线程', onward: '四个线程'},
  {kind: 'block', text: '把线程分成两组，每组两个。每组就是一个线程块，英文叫 Block。第一块算前两格，第二块算后两格。', on: '分成两组', onward: '第一块算前两格'},
  {kind: 'grid', text: '启动一次加法，这次启动的两个线程块合在一起，就是一个线程网格，英文叫 Grid。', on: '线程块合在一起', onward: '线程网格'},
  {kind: 'schedule', text: 'GPU 会把整个线程块分给有空闲资源的计算单元。图里两个块各去一个单元，具体分到哪儿，要看当时的调度。', on: '整个线程块', onward: '各去一个单元'},
  {kind: 'sm-name', text: '这样的计算单元叫流式多处理器，简称 SM。一个块的所有线程都在同一个 SM 上执行。资源够的话，一个 SM 也能同时运行多个块。', on: '流式多处理器', onward: '资源够的话'},
];

const chapters = [
  {
    id: 'intro', title: '一张显卡的收发路线',
    beats: [
      {kind: 'opening', text: '一批训练数据准备好了，怎么把它送进显卡？我们跟着这批输入，看看一张 H 一百怎么接数据、怎么做计算。'},
      {kind: 'host', text: '主机准备好的输入，沿粉色这条线传给显卡。这段连接叫 PCI Express，简称 PCIe。', on: '沿粉色'},
      {kind: 'hbm', text: '数据进卡后，可以先放在左边绿色的高带宽显存里，也就是 HBM。训练用的权重、前向留下的激活、反向算出的梯度，也可以放在这里。', on: '数据进卡后'},
      {kind: 'compute', text: '右边的图形处理器，也就是 GPU，会让许多计算单元分头做计算。', on: '许多计算单元'},
      ...(withCuda ? cudaBeats : []),
      ...(withHierarchy ? hierarchyBeats : []),
      ...(reuseCluster ? hardwareGroupBeats : []),
      {kind: 'nic-intro', text: '反向传播算出梯度后，要是准备发给另一台机器，就看下面这条青色线。支持直接访问显存时，训练网卡可以通过 PCIe 读出这块数据，再把它送上机间网络。', on: '通过 PCIe', onward: '再把它送上机间网络'},
      {kind: 'pullback', text: '把镜头拉远。现在是四台服务器，每台八张卡。还是这块梯度，发给同机的卡和发给另一台机器，分别怎么走？', on: '把镜头拉远'},
    ],
  },
  {
    id: 'cluster', title: '同一台机器和跨机器，梯度分别怎么走',
    beats: [
      {kind: 'local-first', text: '先看同一台。A 机三号卡把一块梯度沿 NVLink 送到机内交换芯片 NVSwitch。', on: '沿 NVLink'},
      {kind: 'local-last', text: '交换芯片再沿 NVLink，把它转给同一台的七号卡。', on: '沿 NVLink'},
      {kind: 'remote-first', text: '换个目的地，发给 B 机的零号卡。这次，A 机三号卡上的梯度先经 PCIe 到本机网卡。', on: '先经 PCIe'},
      {kind: 'remote-network', text: '网卡把数据送上网络，这里用 InfiniBand 举例。经过机间交换机，数据到了 B 机的网卡。', on: '网卡把数据送上网络'},
      {kind: 'remote-last', text: 'B 机的网卡再通过 PCIe，把数据写进零号卡的显存。', on: '再通过 PCIe'},
      {kind: 'recap', text: '两张卡在同一台机器，就沿橙线走。跨服务器，就接上两边的网卡，走青色这条路。'},
    ],
  },
];

const writeJson = (file, value) => writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const normalize = text => text.replace(/[\p{P}\p{Z}\s]/gu, '').toLowerCase();
const display = text => text.replaceAll('H 一百', 'H100 ').replaceAll('三号卡', ' 3 号卡')
  .replaceAll('七号卡', ' 7 号卡').replaceAll('零号卡', ' 0 号卡');
const toFrame = ms => Math.round(ms / 1000 * fps);

for (const dir of [audioDir, outDir]) mkdirSync(dir, {recursive: true});
const speechPlan = chapters.map(({id, title, beats}) => ({id, title, narration: beats.map(({text}) => text).join('')}));
const input = path.join(audioDir, 'lesson.json');
writeJson(input, {voice, rate, scenes: speechPlan});
const clusterFiles = ['cluster.wav', 'cluster.progress.json'];
const hasBaseCluster = clusterFiles.every(file => existsSync(path.join(baseAudioDir, file)));
if (!process.argv.includes('--timeline-only')) {
  const reuseBaseCluster = reuseCluster && hasBaseCluster;
  run('pwsh.exe', ['-NoProfile', '-File', path.join(root, 'scripts/tts-h100-yunxi-local.ps1'),
    '-Lesson', input, '-Output', audioDir, '-Rate', String(rate),
    ...(reuseBaseCluster ? ['-Only', 'intro'] : [])], {stdio: 'inherit'});
  if (reuseBaseCluster) {
    for (const file of clusterFiles) {
      copyFileSync(path.join(baseAudioDir, file), path.join(audioDir, file));
    }
  }
}

function inspectAudio(file) {
  const {streams} = probe(file);
  const stream = streams.find(value => value.codec_type === 'audio');
  assert(stream?.codec_name === 'pcm_s16le' && stream.sample_rate === '24000' && stream.channels === 1, `Unexpected WAV format ${file}`);
  const bytes = readFileSync(file);
  let peak = 0;
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const size = bytes.readUInt32LE(offset + 4);
    const end = offset + 8 + size;
    assert(end <= bytes.length, `Incomplete WAV ${file}`);
    if (bytes.toString('ascii', offset, offset + 4) === 'data') {
      for (let pos = offset + 8; pos + 2 <= end; pos += 2) {
        peak = Math.max(peak, Math.abs(bytes.readInt16LE(pos)));
      }
      break;
    }
    offset = end + (size % 2);
  }
  assert(peak > 100, `Silent WAV ${file}`);
  return {durationMs: Number(stream.duration) * 1000, peak, sha256: createHash('sha256').update(bytes).digest('hex')};
}

function alignCharacters(narration, progress, durationMs) {
  const points = [];
  for (const entry of progress) {
    assert.equal(narration.slice(entry.start, entry.start + entry.length), entry.text);
    assert((points.at(-1)?.ms ?? -1) <= entry.ms, 'Speech events must be chronological');
    if (points.at(-1)?.ms !== entry.ms) points.push(entry);
  }
  assert(points.length > 1 && !normalize(narration.slice(0, points[0].start)), 'Missing word timing');
  const chars = points.flatMap(({ms, start}, i) => {
    const next = points[i + 1];
    const end = next?.ms ?? durationMs - 15;
    const chunk = normalize(narration.slice(start, next?.start ?? narration.length));
    assert(ms >= 0 && end > ms && end <= durationMs, 'Speech timing exceeds WAV duration');
    return Array.from(chunk, (char, j) => ({char,
      start: audioOffsetMs + ms + (end - ms) * j / chunk.length,
      end: audioOffsetMs + ms + (end - ms) * (j + 1) / chunk.length,
    }));
  });
  assert.equal(chars.map(({char}) => char).join(''), normalize(narration));
  return chars;
}

const events = [];
const clipChecks = [];
const sourceClusterSha = reuseCluster && hasBaseCluster
  ? createHash('sha256').update(readFileSync(path.join(baseAudioDir, 'cluster.wav'))).digest('hex')
  : undefined;
let totalFrames = 0;
const scenes = speechPlan.map(({id, title, narration}, i) => {
  const progress = readJson(path.join(audioDir, `${id}.progress.json`));
  const audio = inspectAudio(path.join(audioDir, `${id}.wav`));
  if (sourceClusterSha && id === 'cluster') {
    assert.equal(audio.sha256, sourceClusterSha, 'Reused cluster WAV differs from the original');
  }
  const chars = alignCharacters(narration, progress, audio.durationMs);
  const from = totalFrames;
  const frames = Math.ceil((audio.durationMs + audioOffsetMs + (i === 0 ? 260 : 780)) * fps / 1000);
  totalFrames += frames;

  const captions = [];
  let offset = 0;
  for (const {kind, text, on, onward} of chapters[i].beats) {
    const normalized = normalize(text);
    const start = from + toFrame(chars[offset].start);
    const end = from + toFrame(chars[offset + normalized.length - 1].end);
    const event = {kind, start, end};
    for (const [marker, phrase] of [['action', on], ['onward', onward]]) {
      if (!phrase) continue;
      const index = normalized.indexOf(normalize(phrase));
      assert(index >= 0, `Missing cue phrase ${phrase}`);
      event[marker] = from + toFrame(chars[offset + index].start);
      assert(start <= event[marker] && event[marker] < end);
    }
    if (event.onward !== undefined) assert(event.action < event.onward);
    events.push(event);

    for (const clause of text.match(/[^，。！？；：]+[，。！？；：]?/gu) ?? []) {
      const count = normalize(clause).length;
      if (!count) continue;
      const startMs = Math.round(chars[offset].start);
      const endMs = Math.round(chars[offset + count - 1].end);
      assert(startMs < endMs && endMs < frames / fps * 1000);
      assert(startMs >= (captions.at(-1)?.endMs ?? 0));
      captions.push({text: display(clause), startMs, endMs, timestampMs: null, confidence: null});
      offset += count;
    }
  }
  assert.equal(offset, chars.length);
  clipChecks.push({id, ...audio, progressCount: progress.length});
  return {id, title, narration, from, frames, captions};
});

assert.equal(new Set(events.map(({kind}) => kind)).size, events.length);
events.forEach(({kind, start, end}, i) => {
  assert((events[i - 1]?.end ?? 0) <= start && start < end && end <= totalFrames, `Invalid visual timing ${kind}`);
});

const timing = 'Windows SpeakProgress; character times between events are interpolated';
writeJson(path.join(root, `content/E02/${fileBase}-timeline.json`), {fps, frames: totalFrames, voice, rate, timing, audioOffsetFrames, scenes, events});
writeJson(path.join(outDir, 'audio-check.json'), {voice, rate, timing, audioOffsetFrames, clips: clipChecks, eventCount: events.length});

function srtStamp(ms) {
  const rounded = Math.round(ms);
  const seconds = Math.floor(rounded / 1000);
  const clock = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return `${clock.map(value => String(value).padStart(2, '0')).join(':')},${String(rounded % 1000).padStart(3, '0')}`;
}

let index = 1;
const srt = scenes.flatMap(({from, captions}) => captions.map(({startMs, endMs, text}) => {
  const offset = from / fps * 1000;
  return `${index++}\n${srtStamp(offset + startMs)} --> ${srtStamp(offset + endMs)}\n${text}\n`;
})).join('\n');
writeFileSync(path.join(outDir, fileBase.replace(/^h100/, 'H100') + '.srt'), srt, 'utf8');
const narration = chapters.map(({title, beats}) => `## ${title}\n\n${beats.map(({text}) => display(text)).join('\n\n')}\n`).join('\n');
writeFileSync(path.join(outDir, 'narration.md'), narration, 'utf8');
console.log(`${scenes.length} clips, ${events.length} cues, ${index - 1} subtitles, ${(totalFrames / fps).toFixed(2)} s`);
