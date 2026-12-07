import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import assert from 'node:assert/strict';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {root,findBrowser,probe,run,ffmpeg} from './lib.mjs';

const t=JSON.parse(fs.readFileSync(path.join(root,'content/E02/h100-lesson-v6-timeline.json'),'utf8'));
const out=path.join(root,'out/E02/h100-lesson-v6');
const required=['tensor','cuda','reg','shared','l2miss','l2hit','controller','flowread','flowcompute','flowtensor','flowregister','flowwrite'];
for(const id of required){const e=t.events.find(x=>x.kind===id);assert.ok(e&&e.start>=0&&e.start<e.end&&e.end<=t.frames,id);}
for(const s of t.scenes){let end=0;for(const c of s.captions){assert.ok(c.startMs>=end&&c.endMs>c.startMs&&c.endMs<s.frames/30*1000,s.id);end=c.endMs;}}
const port=await new Promise(resolve=>{const server=net.createServer();server.listen(0,'127.0.0.1',()=>{const p=server.address().port;server.close(()=>resolve(p));});});
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public')});
const browserExecutable=findBrowser();const composition=await selectComposition({serveUrl,id:'E02-H100-Lesson-v6',browserExecutable,port});
const names=['flowread','flowcompute','flowtensor','flowregister','flowwrite','shared','l2hit'];
for(const name of names){const e=t.events.find(x=>x.kind===name);await renderStill({serveUrl,composition,frame:Math.floor((e.start+e.end)/2),output:path.join(out,`${name}.png`),browserExecutable,port});}
const s=t.scenes.find(x=>x.id==='cluster');await renderStill({serveUrl,composition,frame:s.from+Math.floor(s.frames*.8),output:path.join(out,'cluster.png'),browserExecutable,port});
console.log(`Verified ${required.length} event ranges, subtitle timing and 8 preview frames. preview=${t.preview}`);
if(process.argv.includes('--render-preview')||process.argv.includes('--render')){
 const preview=process.argv.includes('--render-preview');
 assert.equal(t.preview,preview,preview?'This command is only for a clearly marked incomplete preview.':'Final render requires real speech and word-aligned timings.');
 const dest=path.join(out,preview?'H100-v5-partial-silent-preview.mp4':'H100-lesson-v6.mp4');
 await renderMedia({serveUrl,composition,codec:'h264',audioCodec:'aac',crf:20,outputLocation:dest,browserExecutable,port,concurrency:6,onProgress:({progress})=>{const p=Math.floor(progress*10)*10;if(p!==globalThis.last){console.log(`${p}%`);globalThis.last=p;}}});
 const info=probe(dest);assert.ok(info.streams.find(x=>x.codec_type==='audio'));run(ffmpeg,['-v','error','-i',dest,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-']);
 fs.writeFileSync(path.join(out,preview?'preview-check.json':'media-check.json'),JSON.stringify({preview,silentScenes:preview?['intro','flow','cluster']:[],captionTiming:preview?'estimated for silent scenes':'generated clause boundaries',duration:Number(info.format.duration),fullDecode:'passed',listeningReview:'not performed',trainingExecuted:false},null,2));
}
