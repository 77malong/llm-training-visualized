import assert from 'node:assert/strict';
import {copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {root, run} from './lib.mjs';

const FPS = 30;
const AUDIO_OFFSET_MS = 200;
const contentDir = path.join(root, 'content/E02');
const publicDir = path.join(root, 'public/generated');
const previousDir = path.join(publicDir, 'E02-H100-YunxiLocalV2');
const audioDir = path.join(publicDir, 'E02-H100-YunxiLocalV3');
const outDir = path.join(root, 'out/E02/h100-lesson-yunxi-v3');
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const writeJson = (file, value) => writeFileSync(file, JSON.stringify(value, null, 2) + '\n', 'utf8');
const oldTimeline = readJson(path.join(contentDir, 'h100-lesson-yunxi-v2-timeline.json'));
const {order, edits} = readJson(path.join(contentDir, 'h100-lesson-yunxi-v3-script.json'));
const scenes = order.map((id) => {
  const updated = edits[id];
  const previous = oldTimeline.scenes.find((scene) => scene.id === id);
  assert(updated || previous, `No narration for ${id}`);
  return {
    id,
    title: updated?.title ?? previous.title,
    narration: updated ? updated.beats.map(({text}) => text).join('') : previous.narration,
  };
});
for (const dir of [audioDir, outDir]) mkdirSync(dir, {recursive: true});

const lessonPath = path.join(audioDir, 'lesson.json');
const voice = 'Microsoft Yunxi';
const rate = '0 (memory and shared: -1)';
writeJson(lessonPath, {voice, rate, scenes});

if (!process.argv.includes('--timeline-only')) {
  const clips = (id) => [`${id}.wav`, `${id}.progress.json`];
  for (const {id} of scenes.filter((scene) => !edits[scene.id])) {
    for (const file of clips(id)) copyFileSync(path.join(previousDir, file), path.join(audioDir, file));
  }
  for (const voiceRate of new Set(Object.values(edits).map((edit) => edit.rate))) {
    // Batch clips using the same SAPI rate in one PowerShell runtime.
    const batchDir = mkdtempSync(path.join(tmpdir(), 'h100-yunxi-v3-'));
    const batchPath = path.join(batchDir, 'lesson.json');
    writeJson(batchPath, {scenes: scenes.filter(({id}) => edits[id]?.rate === voiceRate)});
    try {
      run('pwsh.exe', [
        '-NoProfile', '-File', path.join(root, 'scripts/tts-h100-yunxi-local.ps1'),
        '-Lesson', batchPath, '-Output', audioDir, '-Rate', String(voiceRate),
      ], {stdio: 'inherit'});
    } finally {
      unlinkSync(batchPath);
      rmdirSync(batchDir);
    }
  }
}

function inspectWave(wav, id) {
  assert(wav.toString('ascii', 0, 4) === 'RIFF' && wav.toString('ascii', 8, 12) === 'WAVE', `Invalid WAV ${id}`);
  let data;
  let format;
  for (let offset = 12; offset + 8 <= wav.length;) {
    const kind = wav.toString('ascii', offset, offset + 4);
    const size = wav.readUInt32LE(offset + 4);
    const next = offset + 8 + size;
    assert(next <= wav.length, `Invalid WAV chunk ${id}`);
    if (kind === 'fmt ') format = wav.subarray(offset + 8, next);
    if (kind === 'data') data = wav.subarray(offset + 8, next);
    offset = next + (size % 2);
  }
  assert(format && data?.length, `Missing WAV format/data ${id}`);
  assert.equal(format.readUInt16LE(0), 1, `Expected PCM ${id}`);
  assert.equal(format.readUInt16LE(2), 1, `Expected mono ${id}`);
  const sampleRate = format.readUInt32LE(4);
  assert.equal(sampleRate, 24000, `Unexpected sample rate ${id}`);
  assert.equal(format.readUInt16LE(14), 16, `Expected 16-bit samples ${id}`);
  let peak = 0;
  for (let i = 0; i < data.length; i += 2) peak = Math.max(peak, Math.abs(data.readInt16LE(i)));
  assert(peak > 100, `Silent clip ${id}`);
  return {sampleRate, durationMs: data.length / 2 / sampleRate * 1000, peak};
}

const normalized = (value) => value.replace(/[\p{P}\p{Z}\s]/gu, '').toLowerCase();
const framesForMs = (ms) => Math.round(ms * FPS / 1000);
const timingByScene = new Map();
const audioChecks = [];

function estimateCharacterTiming(narration, progress, durationMs, id) {
  const points = [];
  for (const event of progress) {
    assert.equal(narration.slice(event.start, event.start + event.length), event.text, `Speech text mismatch ${id}`);
    assert((points.at(-1)?.ms ?? -1) <= event.ms, `Speech timestamps out of order ${id}`);
    if (points.at(-1)?.ms !== event.ms) points.push(event);
  }
  assert(points.length >= 2, `Missing speech timestamps ${id}`);
  assert(!normalized(narration.slice(0, points[0].start)), `Missing opening speech timestamp ${id}`);
  const chars = [];
  for (let i = 0; i < points.length; i++) {
    const {ms, start} = points[i];
    const next = points[i + 1];
    const endMs = next?.ms ?? durationMs - 20;
    assert(ms >= 0 && endMs > ms && endMs <= durationMs, `Invalid speech timing ${id}`);
    const text = normalized(narration.slice(start, next?.start ?? narration.length));
    // When a SAPI clip has fewer timing events than characters, interpolate within adjacent starts.
    for (let char = 0; char < text.length; char++) {
      chars.push({
        text: text[char],
        startMs: AUDIO_OFFSET_MS + ms + (endMs - ms) * char / text.length,
        endMs: AUDIO_OFFSET_MS + ms + (endMs - ms) * (char + 1) / text.length,
      });
    }
  }
  assert.equal(chars.map((char) => char.text).join(''), normalized(narration), `Incomplete transcript timing ${id}`);
  return chars;
}

function displayText(text) {
  return text
    .replaceAll('H 一百', 'H100')
    .replaceAll('L 一', 'L1')
    .replaceAll('L 二', 'L2')
    .replaceAll('SM 一', 'SM 1')
    .replaceAll('SM 二', 'SM 2')
    .replaceAll('GPU 零', 'GPU 0')
    .replaceAll('GPU 一', 'GPU 1')
    .replace(/(H100|L1|L2|SM [12])(?=[\u4e00-\u9fff])/gu, '$1 ');
}

let totalFrames = 0;
for (const scene of scenes) {
  const clip = readFileSync(path.join(audioDir, `${scene.id}.wav`));
  const wav = inspectWave(clip, scene.id);
  const progress = readJson(path.join(audioDir, `${scene.id}.progress.json`));
  const chars = estimateCharacterTiming(scene.narration, progress, wav.durationMs, scene.id);
  const reused = !edits[scene.id];
  if (reused) {
    assert(clip.equals(readFileSync(path.join(previousDir, `${scene.id}.wav`))), `Reused clip changed ${scene.id}`);
  }
  audioChecks.push({
    id: scene.id,
    reused,
    ...wav,
    progressCount: progress.length,
    sha256: createHash('sha256').update(clip).digest('hex'),
  });
  scene.from = totalFrames;
  scene.frames = Math.ceil((wav.durationMs + 800) * FPS / 1000);
  totalFrames += scene.frames;
  let offset = 0;
  scene.captions = [];
  for (const text of scene.narration.match(/[^，。！？；：]+[，。！？；：]?/g) ?? []) {
    const count = normalized(text).length;
    if (!count) continue;
    const start = chars[offset].startMs;
    const end = chars[offset + count - 1].endMs;
    assert(scene.captions.at(-1)?.endMs === undefined || start >= scene.captions.at(-1).endMs, `Caption overlap ${scene.id}`);
    assert(start < end && end <= scene.frames / FPS * 1000, `Caption outside scene ${scene.id}`);
    scene.captions.push({text: displayText(text), startMs: start, endMs: end, timestampMs: null, confidence: null});
    offset += count;
  }
  assert.equal(offset, chars.length, `Incomplete captions ${scene.id}`);
  timingByScene.set(scene.id, {scene, chars});
}

function eventFromText(id, kind, phrase, {from = phrase} = {}) {
  const {scene, chars} = timingByScene.get(id);
  const haystack = normalized(scene.narration);
  const startIndex = haystack.indexOf(normalized(from));
  const phraseIndex = haystack.indexOf(normalized(phrase), Math.max(0, startIndex));
  assert(startIndex >= 0 && phraseIndex >= 0, `Missing cue phrase ${id}/${kind}`);
  const endIndex = phraseIndex + normalized(phrase).length - 1;
  const start = scene.from + framesForMs(chars[startIndex].startMs);
  const end = scene.from + framesForMs(chars[endIndex].endMs);
  assert(start >= scene.from && start < end && end <= scene.from + scene.frames, `Cue outside scene ${id}/${kind}`);
  return {kind, start, end};
}

const reusedCueKinds = [
  'cuda', 'reg', 'flowread', 'flowcompute', 'flowtensor', 'flowregister', 'flowwrite',
  'nvlinks', 'nvpacket', 'pcieinput', 'pcienet', 'clustertransfer',
];
const events = oldTimeline.events.filter(({kind}) => reusedCueKinds.includes(kind)).map((cue) => {
  const previous = oldTimeline.scenes.find(({from, frames}) => from <= cue.start && cue.start < from + frames);
  assert(previous && !edits[previous.id], `Cannot reuse changed scene cue ${cue.kind}`);
  const {scene} = timingByScene.get(previous.id);
  assert.equal(scene.frames, previous.frames, `Reused scene duration changed ${scene.id}`);
  const offset = scene.from - previous.from;
  return {kind: cue.kind, start: cue.start + offset, end: cue.end + offset};
});
assert.equal(events.length, reusedCueKinds.length, 'Missing reused cue');
for (const [id, change] of Object.entries(edits)) {
  for (const {text, cue, from} of change.beats) {
    if (cue) events.push(eventFromText(id, cue, text, {from}));
  }
}
events.push(eventFromText('tensor', 'tensor', '这类计算可以用 Tensor Core 加速', {from: '输入和权重'}));
events.sort((a, b) => a.start - b.start);
assert.equal(new Set(events.map(({kind}) => kind)).size, events.length, 'Duplicate visual cue');
for (const kinds of [
  ['memoryl1', 'memoryl2', 'memoryctl', 'l1miss', 'l2miss', 'hbmread', 'memreturn', 'request2', 'l2hit', 'hitreturn'],
  ['sharedload', 'sharedstore', 'sharedsync', 'sharedread'],
]) {
  const ordered = kinds.map((kind) => events.find((cue) => cue.kind === kind));
  assert(ordered.every(Boolean), `Missing action from ${kinds.join(', ')}`);
  for (let i = 1; i < ordered.length; i++) {
    assert(ordered[i - 1].end <= ordered[i].start, `Overlapping actions near ${ordered[i].kind}`);
  }
}

writeJson(path.join(contentDir, 'h100-lesson-yunxi-v3-timeline.json'), {
  fps: FPS, frames: totalFrames, preview: false, voice, rate,
  timing: 'Windows SpeakProgress starts; estimated character boundaries and ends',
  scenes, events,
});
writeJson(path.join(outDir, 'audio-check.json'), {voice, rate, audioOffsetMs: AUDIO_OFFSET_MS, clips: audioChecks, eventCount: events.length});

function srtStamp(ms) {
  const rounded = Math.round(ms);
  const parts = [Math.floor(rounded / 3600000), Math.floor(rounded / 60000) % 60, Math.floor(rounded / 1000) % 60];
  return parts.map((part) => String(part).padStart(2, '0')).join(':') + ',' + String(rounded % 1000).padStart(3, '0');
}

let index = 1;
const subtitles = scenes.flatMap(({from, captions}) => captions.map(({text, startMs, endMs}) => {
  const offset = from * 1000 / FPS;
  return `${index++}\n${srtStamp(offset + startMs)} --> ${srtStamp(offset + endMs)}\n${text}\n`;
}));
writeFileSync(path.join(outDir, 'H100-lesson-yunxi-v3.srt'), subtitles.join('\n'), 'utf8');
writeFileSync(path.join(outDir, 'narration.md'), scenes.map(({title, narration}) => `## ${title}\n\n${displayText(narration)}\n`).join('\n'), 'utf8');
console.log(`${scenes.length} clips, ${events.length} cues, ${subtitles.length} captions, ${(totalFrames / FPS).toFixed(2)} s`);
