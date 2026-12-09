import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {probe, root, run} from './lib.mjs';

const fps = 30;
const rate = 1;
const audioOffsetFrames = 6;
const audioOffsetMs = audioOffsetFrames / fps * 1000;
const voice = 'Microsoft Yunxi';
const revisedOpening = process.argv.includes('--revise-opening');
const originalAudioDir = path.join(root, 'public/generated/E02-H100-OpeningSample');
const suffix = revisedOpening ? '-v2' : '';
const fileBase = `h100-opening-sample${suffix}`;
const audioDir = originalAudioDir + (revisedOpening ? 'V2' : '');
const outDir = path.join(root, 'out/E02', fileBase);
const contentDir = path.join(root, 'content/E02');

const chapters = [
  {
    id: 'intro',
    title: '一张显卡在做什么',
    beats: revisedOpening ? [
      {kind: 'opening', text: '训练大模型时，显卡既要存数据，也要做计算。我们拿一张 H 一百来看看，里面有哪些模块，各自负责什么。'},
      {kind: 'hbm', text: '左边绿色这块是高带宽显存，简称 HBM。模型权重、前向计算留下的激活，还有反向传播算出的梯度，都可以放在这里。', reveal: '简称 HBM', action: '模型权重'},
      {kind: 'gpu', text: '右边蓝色这块是图形处理器，简称 GPU。它里面有很多计算单元，可以同时处理不同的任务。', reveal: '简称 GPU'},
    ] : [
      {kind: 'opening', text: '训练时，显卡既要存数据，也要做计算。我们来看一张 H 一百。'},
      {kind: 'hbm', text: '绿色这块存输入和权重，也存训练产生的激活。它叫高带宽显存，简称 HBM。', reveal: '它叫高带宽显存'},
      {kind: 'gpu', text: '蓝色这块负责计算，叫图形处理器，简称 GPU。', reveal: '叫图形处理器'},
    ],
  },
  {
    id: 'hierarchy',
    title: '芯片里的计算单元怎么分组',
    beats: [
      {kind: 'assign', text: '把两个数组逐项相加，程序可以让不同线程算不同位置。'},
      {kind: 'sm-work', text: '线程编成一组，叫线程块。图上这两块可以同时开算。'},
      {kind: 'sm-name', text: '接手计算的单元叫流式多处理器，简称 SM。', reveal: '流式多处理器'},
      {kind: 'tpc-pair', text: '芯片把两个这样的单元归在一组。'},
      {kind: 'tpc-name', text: '这一组叫纹理处理集群，简称 TPC。', reveal: '纹理处理集群'},
      {kind: 'gpc-group', text: '多个这样的组又归在芯片上的同一个区域。'},
      {kind: 'gpc-exchange', text: '如果程序把需要协作的线程块编成一组，它们就能在这个区域一起运行、交换数据。', action: '它们就能在这个区域'},
      {kind: 'gpc-name', text: '这个区域叫 GPU 处理集群，简称 GPC。', reveal: 'GPU 处理集群'},
      {kind: 'counts', text: '这款卡有八个 GPC、六十六个 TPC、一百三十二个 SM。'},
      {kind: 'handoff', text: '那计算要用的数据，又是从哪儿读来的？'},
    ],
  },
];

const writeJson = (file, value) => writeFileSync(file, JSON.stringify(value, null, 2) + '\n', 'utf8');
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const normalize = text => text.replace(/[\p{P}\p{Z}\s]/gu, '').toLowerCase();
const display = text => text.replaceAll('H 一百', 'H100').replaceAll('一百三十二个 SM', '132 个 SM')
  .replaceAll('六十六个 TPC', '66 个 TPC').replaceAll('有八个 GPC', '有 8 个 GPC');
const toFrame = ms => Math.round(ms / 1000 * fps);

for (const dir of [audioDir, outDir]) mkdirSync(dir, {recursive: true});
const speechPlan = chapters.map(({id, title, beats}) => ({id, title, narration: beats.map(beat => beat.text).join('')}));
const input = path.join(audioDir, 'lesson.json');
writeJson(input, {voice, rate, scenes: speechPlan});
if (!process.argv.includes('--timeline-only')) {
  if (revisedOpening) {
    for (const file of ['hierarchy.wav', 'hierarchy.progress.json']) {
      copyFileSync(path.join(originalAudioDir, file), path.join(audioDir, file));
    }
  }
  run('pwsh.exe', ['-NoProfile', '-File', path.join(root, 'scripts/tts-h100-yunxi-local.ps1'),
    '-Lesson', input, '-Output', audioDir, '-Rate', String(rate),
    ...(revisedOpening ? ['-Only', 'intro'] : [])], {stdio: 'inherit'});
}

function audioInfo(file) {
  const {streams} = probe(file);
  const stream = streams.find(value => value.codec_type === 'audio');
  assert(stream?.codec_name === 'pcm_s16le' && stream.sample_rate === '24000' && stream.channels === 1, `Unexpected WAV format ${file}`);
  const bytes = readFileSync(file);
  let peak = 0;
  for (let offset = 12; offset+8 <= bytes.length;) {
    const size = bytes.readUInt32LE(offset+4);
    const end = offset + size + 8;
    assert(end <= bytes.length, `Incomplete WAV ${file}`);
    if (bytes.toString('ascii', offset, offset+4) === 'data') {
      for (let pos = offset+8; pos+2 <= end; pos += 2) peak = Math.max(peak, Math.abs(bytes.readInt16LE(pos)));
      break;
    }
    offset = end + (size % 2);
  }
  assert(peak > 100, `Silent WAV ${file}`);
  return {durationMs: Number(stream.duration) * 1000, peak, sha256: createHash('sha256').update(bytes).digest('hex')};
}

function characterTimings(narration, events, durationMs) {
  const points = [];
  for (const event of events) {
    assert.equal(narration.slice(event.start, event.start + event.length), event.text);
    assert((points.at(-1)?.ms ?? -1) <= event.ms, 'Speech events must be chronological');
    if (points.at(-1)?.ms !== event.ms) points.push(event);
  }
  assert(points.length > 1 && !normalize(narration.slice(0, points[0].start)), 'Missing word timing');
  const chars = points.flatMap(({ms, start}, i) => {
    const next = points[i+1];
    const end = next?.ms ?? durationMs - 15;
    const chunk = normalize(narration.slice(start, next?.start ?? narration.length));
    assert(ms >= 0 && end > ms && end <= durationMs, 'Speech timing exceeds WAV duration');
    return Array.from(chunk, (char, j) => ({char,
      start: audioOffsetMs + ms + (end-ms)*j/chunk.length,
      end: audioOffsetMs + ms + (end-ms)*(j+1)/chunk.length,
    }));
  });
  assert.equal(chars.map(({char}) => char).join(''), normalize(narration));
  return chars;
}

const events = [];
const clipChecks = [];
let totalFrames = 0;
const scenes = speechPlan.map(({id, title, narration}, i) => {
  const beats = chapters[i].beats;
  const progress = readJson(path.join(audioDir, `${id}.progress.json`));
  const audio = audioInfo(path.join(audioDir, `${id}.wav`));
  const chars = characterTimings(narration, progress, audio.durationMs);
  const from = totalFrames;
  const frames = Math.ceil((audio.durationMs + audioOffsetMs + (i === 0 ? 260 : 780))*fps/1000);
  totalFrames += frames;
  const captions = [];
  let offset = 0;
  for (const beat of beats) {
    const count = normalize(beat.text).length;
    const start = from + toFrame(chars[offset].start);
    const end = from + toFrame(chars[offset + count - 1].end);
    const cue = {kind: beat.kind, start, end};
    for (const marker of ['reveal', 'action']) {
      const phrase = beat[marker];
      if (phrase) {
        const index = normalize(beat.text).indexOf(normalize(phrase));
        assert(index >= 0, `Unknown frame phrase ${phrase}`);
        cue[marker] = from + toFrame(chars[offset+index].start);
      }
    }
    events.push(cue);
    for (const text of beat.text.match(/[^，。！？；：]+[，。！？；：]?/gu) ?? []) {
      const charsUsed = normalize(text).length;
      if (!charsUsed) continue;
      const startMs = chars[offset].start;
      const endMs = chars[offset + charsUsed - 1].end;
      assert(startMs < endMs && endMs <= frames/fps*1000);
      assert(startMs >= (captions.at(-1)?.endMs ?? 0));
      captions.push({text: display(text), startMs, endMs, timestampMs: null, confidence: null});
      offset += charsUsed;
    }
  }
  assert.equal(offset, chars.length);
  clipChecks.push({id, ...audio, progressCount: progress.length});
  return {id, title, narration, from, frames, captions};
});

for (let i = 0; i < events.length; i++) {
  assert(events[i].start < events[i].end && events[i].end <= totalFrames, `Invalid event ${events[i].kind}`);
  assert((events[i-1]?.end ?? 0) <= events[i].start, `Overlapping event ${events[i].kind}`);
}
const event = kind => events.find(item => item.kind === kind);
assert(event('sm-work').end <= event('sm-name').reveal);
assert(event('tpc-pair').end <= event('tpc-name').reveal);
assert(event('gpc-exchange').end <= event('gpc-name').reveal);

const timing = 'Windows SpeakProgress; character times between events are interpolated';
writeJson(path.join(contentDir, `${fileBase}-timeline.json`), {fps, frames: totalFrames, preview: false, voice, rate, timing, audioOffsetFrames, scenes, events});
writeJson(path.join(outDir, 'audio-check.json'), {voice, rate, timing, audioOffsetFrames, clips: clipChecks, eventCount: events.length});

const srtStamp = ms => {
  const rounded = Math.round(ms);
  return [Math.floor(rounded/3_600_000), Math.floor(rounded/60_000)%60, Math.floor(rounded/1_000)%60]
    .map(value => String(value).padStart(2,'0')).join(':') + ',' + String(rounded%1_000).padStart(3,'0');
};
let index = 1;
const srt = scenes.flatMap(({from, captions}) => captions.map(({startMs, endMs, text}) => {
  const offset = from/fps*1000;
  return `${index++}\n${srtStamp(offset + startMs)} --> ${srtStamp(offset + endMs)}\n${text}\n`;
})).join('\n');
writeFileSync(path.join(outDir, `H100-opening-sample${suffix}.srt`), srt, 'utf8');
writeFileSync(path.join(outDir, 'narration.md'), scenes.map(({id, title, narration}) => {
  const copy = revisedOpening && id === 'intro' ? chapters[0].beats.map(beat => beat.text).join('\n\n') : narration;
  return `## ${title}\n\n${display(copy).replaceAll('H100来', 'H100 来')}\n`;
}).join('\n'), 'utf8');
console.log(`${scenes.length} clips, ${events.length} cues, ${index-1} subtitles, ${(totalFrames/fps).toFixed(2)} s`);
