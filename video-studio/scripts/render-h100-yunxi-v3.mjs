import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {ffmpeg, findBrowser, probe, root, run} from './lib.mjs';

const compositionId = 'E02-H100-YunxiLocal-v3';
const out = path.join(root, 'out/E02/h100-lesson-yunxi-v3');
const audio = path.join(root, 'public/generated/E02-H100-YunxiLocalV3');
const fileBase = 'H100-lesson-yunxi-v3';
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const timeline = readJson(path.join(root, 'content/E02/h100-lesson-yunxi-v3-timeline.json'));
const audioCheck = readJson(path.join(out, 'audio-check.json'));

const cuesByScene = {
  intro: [],
  hbm: [],
  sm: [],
  memory: ['memoryl1', 'memoryl2', 'memoryctl', 'l1miss', 'l2miss', 'hbmread', 'memreturn', 'request2', 'l2hit', 'hitreturn'],
  zoom: ['zoom'],
  tensor: ['tensor'],
  cuda: ['cuda'],
  register: ['reg'],
  shared: ['sharedload', 'sharedstore', 'sharedsync', 'sharedread'],
  flow: ['flowread', 'flowcompute', 'flowtensor', 'flowregister', 'flowwrite'],
  nvlink: ['nvlinks', 'nvpacket'],
  pcie: ['pcieinput', 'pcienet'],
  cluster: ['clustertransfer'],
  refs: [],
};

const {fps, frames, scenes, events} = timeline;
const frameMs = 1000 / fps;
assert.equal(fps, 30, 'Frame rate');
assert.equal(timeline.preview, false, 'The render requires a narrated timeline');
assert.equal(timeline.voice, 'Microsoft Yunxi', 'Voice');
assert.equal(audioCheck.voice, timeline.voice, 'Audio voice report');
assert.equal(audioCheck.rate, timeline.rate, 'Audio rate report');
assert.equal(audioCheck.audioOffsetMs, 200, 'The audio sequence starts six frames into each scene');
assert.deepEqual(scenes.map(({id}) => id), Object.keys(cuesByScene), 'Scene order');
assert.deepEqual(events.map(({kind}) => kind), Object.values(cuesByScene).flat(), 'Cue order');
assert.equal(audioCheck.eventCount, events.length, 'Audio report cue count');
assert.deepEqual(audioCheck.clips.map(({id}) => id), scenes.map(({id}) => id), 'Audio report clip order');

let endOfPreviousScene = 0;
let captionCount = 0;
for (const [index, scene] of scenes.entries()) {
  const {id, from, frames: duration, captions} = scene;
  assert.equal(from, endOfPreviousScene, `${id}: consecutive scene boundary`);
  assert(Number.isInteger(duration) && duration > 0, `${id}: scene length`);
  endOfPreviousScene = from + duration;

  const file = path.join(audio, `${id}.wav`);
  const report = audioCheck.clips[index];
  const media = probe(file);
  const stream = media.streams[0];
  assert.equal(media.streams.length, 1, `${id}: only one audio stream`);
  assert.equal(media.format.format_name, 'wav', `${id}: WAV container`);
  assert.equal(stream.codec_type, 'audio', `${id}: audio stream`);
  assert.equal(stream.codec_name, 'pcm_s16le', `${id}: PCM voice track`);
  assert.equal(Number(stream.sample_rate), 24000, `${id}: voice sample rate`);
  assert.equal(stream.channels, 1, `${id}: mono voice track`);
  assert(report.peak > 0 && report.progressCount > 0, `${id}: voice and progress events`);
  const digest = createHash('sha256').update(readFileSync(file)).digest('hex');
  assert.equal(digest, report.sha256, `${id}: WAV matches the non-silence and duration report`);
  const audioDurationMs = Number(media.format.duration) * 1000;
  assert(Math.abs(audioDurationMs - report.durationMs) < 1, `${id}: measured voice duration`);
  const audioEndMs = audioCheck.audioOffsetMs + audioDurationMs;
  assert(audioDurationMs > 1000 && audioEndMs <= duration * frameMs, `${id}: whole voice clip fits the scene`);

  assert(captions.length > 0, `${id}: captions exist`);
  let captionEndMs = audioCheck.audioOffsetMs;
  for (const {text, startMs, endMs} of captions) {
    assert(text.trim() && Number.isFinite(startMs) && Number.isFinite(endMs), `${id}: caption text and timestamps`);
    assert(startMs >= captionEndMs && endMs > startMs && endMs <= audioEndMs + 1, `${id}: caption fits the WAV and follows the prior caption`);
    captionEndMs = endMs;
    captionCount++;
  }

  let previousCueEnd = from;
  for (const kind of cuesByScene[id]) {
    const {start, end} = events.find((cue) => cue.kind === kind);
    assert(Number.isInteger(start) && Number.isInteger(end), `${kind}: cue frame numbers`);
    assert(start >= previousCueEnd && start < end && end <= endOfPreviousScene, `${kind}: ordered cue fits its scene`);
    previousCueEnd = end;
  }
}
assert.equal(endOfPreviousScene, frames, 'Scenes cover the full composition');

const expectedCaptions = scenes.flatMap(({from, captions}) => captions.map(({text, startMs, endMs}) => ({
  text,
  start: Math.round(from * frameMs + startMs),
  end: Math.round(from * frameMs + endMs),
})));
const srt = readFileSync(path.join(out, `${fileBase}.srt`), 'utf8').replaceAll('\r\n', '\n').trim();
const srtTime = '(\\d\\d):(\\d\\d):(\\d\\d),(\\d{3})';
const srtEntry = new RegExp(`^(\\d+)\\n${srtTime} --> ${srtTime}\\n([\\s\\S]+)$`);
const milliseconds = (fields) => fields.reduce((value, field, index) => value * [1, 60, 60, 1000][index] + Number(field), 0);
const actualCaptions = srt.split(/\n\s*\n/).map((entry, index) => {
  const match = entry.match(srtEntry);
  assert(match && Number(match[1]) === index + 1, `SRT entry ${index + 1}`);
  return {text: match[10], start: milliseconds(match.slice(2, 6)), end: milliseconds(match.slice(6, 10))};
});
assert.deepEqual(actualCaptions, expectedCaptions, 'SRT matches scene caption text and timecodes');
console.log(`Checked ${scenes.length} Yunxi WAVs, ${captionCount} captions and ${events.length} ordered cues.`);

if (process.argv.includes('--check-only')) process.exit(0);

const cueMap = new Map(events.map((cue) => [cue.kind, cue]));
function cueStill(kind, proportion = 0.5) {
  const {start, end} = cueMap.get(kind);
  return Math.min(end - 1, start + Math.floor((end - start) * proportion));
}
const stills = {
  intro: Math.min(scenes[0].frames - 1, 45),
  '01-l1-miss': cueStill('l1miss', 0.7),
  '02-l2-miss': cueStill('l2miss', 0.7),
  '03-hbm-read': cueStill('hbmread', 0.72),
  '04-copy-return': cueStill('memreturn', 0.7),
  '05-l2-hit': cueStill('l2hit', 0.7),
  '06-l2-return': cueStill('hitreturn', 0.88),
  '07-sm-zoom': cueStill('zoom', 0.5),
  '08-sm-detail': cueMap.get('zoom').end + 3,
  '09-shared-store': cueStill('sharedstore', 0.85),
  '10-shared-sync': cueStill('sharedsync'),
  '11-shared-read': cueStill('sharedread', 0.85),
};

const port = await new Promise((resolve, reject) => {
  const reservation = net.createServer().once('error', reject);
  reservation.listen(0, '127.0.0.1', () => {
    const {port: availablePort} = reservation.address();
    reservation.close((error) => error ? reject(error) : resolve(availablePort));
  });
});
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const browserExecutable = findBrowser();
const common = {serveUrl, browserExecutable, port};
const composition = await selectComposition({...common, id: compositionId});
assert.equal(composition.durationInFrames, frames, 'Registered composition duration');
assert.equal(composition.fps, fps, 'Registered composition frame rate');
assert.deepEqual([composition.width, composition.height], [1920, 1080], 'Registered composition resolution');

if (!process.argv.includes('--skip-stills')) {
  mkdirSync(out, {recursive: true});
  for (const [name, frame] of Object.entries(stills)) {
    await renderStill({...common, composition, frame, output: path.join(out, `${name}.png`)});
  }
  writeFileSync(path.join(out, 'still-frames.json'), `${JSON.stringify(stills, null, 2)}\n`);
  console.log(`Rendered ${Object.keys(stills).length} key frames.`);
}

const verifyFileIndex = process.argv.indexOf('--verify-file');
if (process.argv.includes('--render') || verifyFileIndex >= 0) {
  const output = path.join(out, `${fileBase}.mp4`);
  const temporary = verifyFileIndex >= 0
    ? path.resolve(process.argv[verifyFileIndex + 1])
    : path.join(out, `${fileBase}-${process.pid}.tmp.mp4`);
  if (verifyFileIndex < 0) {
    let lastPercent = -1;
    await renderMedia({
      ...common,
      composition,
      codec: 'h264',
      audioCodec: 'aac',
      crf: 20,
      outputLocation: temporary,
      concurrency: 4,
      onProgress: ({progress}) => {
        const percent = Math.floor(progress * 10) * 10;
        if (percent <= lastPercent) return;
        console.log(`${percent}%`);
        lastPercent = percent;
      },
    });
  }

  const info = probe(temporary);
  const video = info.streams.find(({codec_type}) => codec_type === 'video');
  const speech = info.streams.find(({codec_type}) => codec_type === 'audio');
  const duration = Number(info.format.duration);
  assert(video && speech, 'Both video and audio streams are required');
  assert.equal(video.codec_name, 'h264', 'Encoded video format');
  assert.equal(speech.codec_name, 'aac', 'Encoded audio format');
  assert.deepEqual([video.width, video.height], [composition.width, composition.height], 'Encoded resolution');
  assert(Math.abs(duration - frames / fps) < 0.2, 'Encoded duration');
  run(ffmpeg, ['-v', 'error', '-xerror', '-i', temporary, '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'rawvideo', '-c:a', 'pcm_s16le', '-f', 'null', '-']);
  if (temporary !== output) renameSync(temporary, output);
  const checks = {
    voice: timeline.voice,
    rate: timeline.rate,
    timing: timeline.timing,
    duration,
    audioClips: scenes.length,
    captionCount,
    orderedEvents: events.length,
    fullDecode: 'passed',
    listeningReview: 'not performed',
    trainingExecuted: false,
  };
  writeFileSync(path.join(out, 'media-check.json'), `${JSON.stringify(checks, null, 2)}\n`);
  console.log(output);
}
