import {copyFileSync, mkdirSync, renameSync} from 'node:fs';
import path from 'node:path';
import {root, ffmpeg, probe, run} from './lib.mjs';

if (!process.argv[2]) throw new Error('Usage: npm run normalize -- <video.mp4>');
const file = path.resolve(process.argv[2]);
const video = probe(file).streams.find((stream) => stream.codec_type === 'video');
if (video.pix_fmt === 'yuv420p' && video.color_space === 'bt709' && video.color_range === 'tv') {
  console.log('Delivery color format already normalized.');
  process.exit(0);
}
// Chrome JPEG frames carry full-range BT.601 data. Convert levels and matrix,
// rather than just relabeling the stream, for consistent playback color.
const output = path.join(path.dirname(file), 'delivery-normalized.mp4');
const sourceRange = video.color_range === 'pc' ? 'pc' : 'tv';
const sourceMatrix = video.color_space === 'bt709' ? 'bt709' : 'bt601';
console.log(`Normalizing ${video.pix_fmt}/${video.color_space}/${video.color_range} → yuv420p/bt709/tv`);
run(ffmpeg, ['-y', '-v', 'error', '-i', file, '-map', '0:v:0', '-map', '0:a:0', '-vf', `scale=in_range=${sourceRange}:out_range=tv:in_color_matrix=${sourceMatrix}:out_color_matrix=bt709,format=yuv420p`, '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-threads', '4', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709', '-c:a', 'copy', '-movflags', '+faststart', output]);
const cache = path.join(root, '.cache', 'normalization', path.basename(file, path.extname(file)));
mkdirSync(cache, {recursive: true});
copyFileSync(file, path.join(cache, 'remotion-render.mp4'));
renameSync(output, file);
console.log('Delivery MP4 normalized; original Remotion render retained in cache.');
