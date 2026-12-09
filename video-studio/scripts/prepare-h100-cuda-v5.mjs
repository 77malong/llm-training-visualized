import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {probe, root, run} from './lib.mjs';

const content = path.join(root, 'content/E02');
const voiceOptimized = process.argv.includes('--voice-optimized');
const version = voiceOptimized ? 6 : 5;
const versionedOutput = path.join(root, 'out/E02', `h100-connectivity-cuda-v${version}`);
const audioBase = `generated/E02-H100-ConnectivityCudaV${version}`;
const audioDir = path.join(root, 'public', audioBase);
const scratch = path.join(root, '.cache', `h100-cuda-v${version}-tts`);
const {chapters} = readJson(path.join(content, 'h100-cuda-v5-script.json'));
const previous = readJson(path.join(content, 'h100-connectivity-cuda-timeline.json'));
const {fps} = previous;
const sampleRate = 24000;
const samplesPerFrame = sampleRate / fps;
function cueStart(kind) {
  const cue = previous.events.find(event => event.kind === kind);
  assert(cue, `Missing source cue ${kind}`);
  return cue.start;
}
const introFrames = cueStart('assign');
const outroOffset = cueStart('nic-intro');
const voice = 'Microsoft Yunxi';
const rate = 1;
const leadFrames = 4;

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

function writeJson(file, value) {
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n', 'utf8');
}

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const normalize = text => text.replace(/[\p{P}\p{Z}\s]/gu, '').toLowerCase();
const frameMs = frame => frame / fps * 1000;
const numbers = {'0': '零', '1': '一', '3': '三', '30': '三十', '33': '三十三', '35': '三十五'};
const spokenTerms = text => text.replaceAll('H100', 'H 一百').replaceAll('L1', 'L 一').replaceAll('L2', 'L 二')
  .replace(/\b(?:0|1|3|30|33|35)\b/gu, value => numbers[value]);
const hanSpacing = /(?<=\p{Script=Han})[\p{Zs}\t]+(?=\p{Script=Han})/gu;
const forVoice = text => {
  const spoken = spokenTerms(text);
  return voiceOptimized ? spoken.replace(hanSpacing, '') : spoken;
};

function inspectWave(file) {
  const bytes = readFileSync(file);
  const {streams} = probe(file);
  const audio = streams.find(stream => stream.codec_type === 'audio');
  assert(audio?.codec_name === 'pcm_s16le' && audio.sample_rate === String(sampleRate) && audio.channels === 1,
    `Unexpected audio format in ${file}`);
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const size = bytes.readUInt32LE(offset + 4);
    const end = offset + 8 + size;
    assert(end <= bytes.length, `Incomplete WAV ${file}`);
    if (bytes.toString('ascii', offset, offset + 4) === 'data') {
      assert(size > 0 && size % 2 === 0, `Invalid PCM length ${file}`);
      return bytes.subarray(offset + 8, end);
    }
    offset = end + (size % 2);
  }
  throw new Error(`Missing PCM data in ${file}`);
}

function writeWave(file, parts) {
  const pcm = Buffer.concat(parts);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVEfmt ', 8, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(pcm.length, 40);
  writeFileSync(file, Buffer.concat([header, pcm]));
}

function alignSpeech(narration, progress, durationMs, id) {
  const points = [];
  for (const event of progress) {
    assert.equal(narration.slice(event.start, event.start + event.length), event.text, id);
    assert((points.at(-1)?.ms ?? -1) <= event.ms, `Non-monotonic speech timing ${id}`);
    if (points.at(-1)?.ms !== event.ms) points.push(event);
  }
  assert(points.length > 1 && !normalize(narration.slice(0, points[0].start)), `Missing speech timing ${id}`);
  const letters = points.flatMap(({ms, start}, index) => {
    const next = points[index + 1];
    const end = next?.ms ?? durationMs - 15;
    assert(ms >= 0 && end > ms && end <= durationMs, `Speech outside WAV range ${id}`);
    const chars = Array.from(normalize(narration.slice(start, next?.start)));
    return chars.map((char, position) => ({
      char,
      start: frameMs(leadFrames) + ms + (end - ms) * position / chars.length,
      end: frameMs(leadFrames) + ms + (end - ms) * (position + 1) / chars.length,
    }));
  });
  assert.equal(letters.map(({char}) => char).join(''), normalize(narration), id);
  return letters;
}

for (const dir of [versionedOutput, audioDir, scratch]) mkdirSync(dir, {recursive: true});
assert.equal(sampleRate % fps, 0);
assert.deepEqual(chapters.map(chapter => chapter.id), ['tasks', 'placement', 'sm']);
const speech = chapters.flatMap(chapter => chapter.beats.map(beat => ({
  id: `${chapter.id}-${beat.id}`,
  title: chapter.title,
  narration: beat.captions.map(forVoice).join(''),
})));
assert.equal(new Set(speech.map(beat => beat.id)).size, speech.length);
const lesson = path.join(scratch, 'lesson.json');
const speechSource = {voice, rate, scenes: speech};
if (process.argv.includes('--timeline-only')) {
  assert.deepEqual(readJson(lesson), speechSource, 'Current narration differs from the synthesized script');
} else {
  writeJson(lesson, speechSource);
  run('pwsh.exe', ['-NoProfile', '-File', path.join(root, 'scripts/tts-h100-yunxi-local.ps1'),
    '-Lesson', lesson, '-Output', scratch, '-Rate', String(rate)], {stdio: 'inherit'});
}

let from = introFrames;
const checks = [];
const recorded = chapters.map(({id, title, beats}) => {
  let chapterFrames = 0;
  const pcm = [];
  const timedBeats = beats.map(({id: beatId, captions, hold = .24}) => {
    const speechId = `${id}-${beatId}`;
    const spoken = captions.map(forVoice);
    const clip = inspectWave(path.join(scratch, `${speechId}.wav`));
    let peak = 0;
    for (let index = 0; index < clip.length; index += 2) peak = Math.max(peak, Math.abs(clip.readInt16LE(index)));
    assert(peak > 100, `Silent voice clip ${speechId}`);
    assert(Number.isFinite(hold) && hold >= 0, `Invalid hold time ${speechId}`);
    const tailFrames = Math.ceil(hold * fps);
    const frames = leadFrames + Math.ceil(clip.length / 2 / samplesPerFrame) + tailFrames;
    const durationMs = clip.length / 2 / sampleRate * 1000;
    const progress = readJson(path.join(scratch, `${speechId}.progress.json`));
    const letters = alignSpeech(spoken.join(''), progress, durationMs, speechId);
    let position = 0;
    const aligned = captions.map((text, index) => {
      const count = Array.from(normalize(spoken[index])).length;
      const startMs = Math.round(letters[position].start);
      const endMs = Math.round(letters[position + count - 1].end);
      position += count;
      assert(startMs < endMs && endMs <= frameMs(frames), `Caption outside beat ${speechId}`);
      return {text, startMs, endMs, timestampMs: null, confidence: null};
    });
    assert.equal(position, letters.length);
    assert(aligned.every((caption, index) => !index || caption.startMs >= aligned[index - 1].endMs),
      `Overlapping captions ${speechId}`);
    const result = {id: beatId, from: chapterFrames, frames, captions: aligned};
    chapterFrames += frames;
    const preRollBytes = leadFrames * samplesPerFrame * 2;
    pcm.push(Buffer.alloc(preRollBytes), clip, Buffer.alloc(frames * samplesPerFrame * 2 - clip.length - preRollBytes));
    checks.push({id: speechId, frames, durationMs, peak, progressCount: progress.length});
    return result;
  });
  const file = path.join(audioDir, `${id}.wav`);
  writeWave(file, pcm);
  assert.equal(inspectWave(file).length, chapterFrames * samplesPerFrame * 2);
  const chapter = {id, title, from, frames: chapterFrames, audio: `${audioBase}/${id}.wav`, beats: timedBeats};
  from += chapterFrames;
  return chapter;
});

const outroStart = from;
const frames = outroStart + previous.frames - outroOffset;
const timing = 'Windows SpeakProgress, with interpolation between events and frame-aligned audio per beat';
writeJson(path.join(content, `h100-cuda-v${version}-timeline.json`), {
  fps, frames, introFrames, outroStart, outroOffset, chapters: recorded,
});

function srtStamp(ms) {
  const value = Math.round(ms);
  const seconds = Math.floor(value / 1000);
  const clock = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return `${clock.map(part => String(part).padStart(2, '0')).join(':')},${String(value % 1000).padStart(3, '0')}`;
}

// Match the two reviewed merges in src/episodes/h100ReviewedCaptions.ts.
const reviewedTransition = {intro: '比如，', cluster: '这次，'};
const oldCaptions = previous.scenes.flatMap(({id, from, captions}) => {
  const transition = reviewedTransition[id];
  if (!transition) throw new Error(`Unexpected CUDA connectivity scene: ${id}`);
  const index = captions.findIndex(({text}) => text === transition);
  assert(index >= 0 && index < captions.length - 1, `Missing reviewed caption merge in ${id}`);
  assert.equal(captions.filter(({text}) => text === transition).length, 1, `Ambiguous caption merge in ${id}`);
  const first = captions[index];
  const next = captions[index + 1];
  const reviewed = [
    ...captions.slice(0, index),
    {...first, text: first.text + next.text, endMs: next.endMs},
    ...captions.slice(index + 2),
  ];
  // Round absolute source times before cutting, as in the CUDA v4 SRT export.
  return reviewed.map(({text, startMs, endMs}) => ({
    text,
    startMs: Math.round(frameMs(from) + startMs),
    endMs: Math.round(frameMs(from) + endMs),
  }));
});
const newMiddleIndex = oldCaptions.findIndex(({text}) => text === '比如，要把这两个数组逐项相加。');
const retainedOutroIndex = oldCaptions.findIndex(({text}) => text === '反向传播算出梯度后，');
assert(newMiddleIndex > 0 && retainedOutroIndex > newMiddleIndex, 'Missing source caption cuts');
const intro = oldCaptions.slice(0, newMiddleIndex)
  .map(caption => ({...caption, endMs: Math.min(caption.endMs, frameMs(introFrames))}));
const outro = oldCaptions.slice(retainedOutroIndex)
  .map(caption => ({
    ...caption,
    startMs: Math.max(caption.startMs, frameMs(outroOffset)) + frameMs(outroStart - outroOffset),
    endMs: caption.endMs + frameMs(outroStart - outroOffset),
  }));
const newCaptions = recorded.flatMap(chapter => chapter.beats.flatMap(beat => {
  const offsetMs = frameMs(chapter.from + beat.from);
  return beat.captions.map(caption => ({
    ...caption,
    startMs: caption.startMs + offsetMs,
    endMs: caption.endMs + offsetMs,
  }));
}));
const all = [...intro, ...newCaptions, ...outro];
assert(all.every(({startMs, endMs}, index) => startMs < endMs && endMs <= frameMs(frames) &&
  (!index || startMs >= all[index - 1].endMs)));
const srt = all.map(({text, startMs, endMs}, index) =>
  `${index + 1}\n${srtStamp(startMs)} --> ${srtStamp(endMs)}\n${text}\n`).join('\n');
writeFileSync(path.join(versionedOutput, `H100-connectivity-cuda-v${version}.srt`), srt, 'utf8');
const baselineSpeech = chapters.flatMap(chapter => chapter.beats.map(beat => beat.captions.map(spokenTerms).join('')));
const changedInputClips = speech.filter((beat, index) => beat.narration !== baselineSpeech[index]).length;
writeJson(path.join(versionedOutput, 'audio-check.json'), {
  voice, rate, sampleRate, timing, introFrames, outroStart, outroOffset, frames,
  chapters: recorded.map(chapter => ({id: chapter.id, frames: chapter.frames, sha256: digest(readFileSync(path.join(audioDir, `${chapter.id}.wav`)))})),
  beats: checks,
  captionCount: all.length,
  ...(voiceOptimized ? {voiceInput: {rule: 'Remove horizontal whitespace between Han characters after spoken-term conversion', changedInputClips}} : {}),
});
console.log(`${recorded.length} chapter tracks, ${checks.length} speech clips, ${all.length} subtitles, ${(frames / fps).toFixed(2)} s`);
