import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {root,findBrowser,probe,run,ffmpeg} from './lib.mjs';

const out=path.join(root,'out/E03');
fs.mkdirSync(out,{recursive:true});
const timeline=JSON.parse(fs.readFileSync(path.join(root,'content/E03/timeline.json'),'utf8'));
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public')});
const browserExecutable=findBrowser();
const port=await new Promise((resolve,reject)=>{const s=net.createServer();s.on('error',reject);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
console.log(`Render server: http://localhost:${port} (separate from Studio)`);
const composition=await selectComposition({serveUrl,id:'E03-P00',browserExecutable,port});
for(let i=0;i<8;i++){
 const scene=timeline.scenes[i];
 await renderStill({serveUrl,composition,frame:scene.from+Math.floor(scene.frames*.68),
  output:path.join(out,`${scene.id}.png`),browserExecutable,port});
 console.log(`Frame checked/exported: ${scene.id}`);
}
if(process.argv.includes('--stills'))process.exit(0);
let last=-1;
const outputLocation=path.join(out,'P00.mp4');
await renderMedia({serveUrl,composition,codec:'h264',audioCodec:'aac',crf:19,
 outputLocation,browserExecutable,port,concurrency:4,
 onProgress:({progress})=>{const pct=Math.floor(progress*10)*10;if(pct>last){console.log(`Render ${pct}%`);last=pct;}}});
const info=probe(outputLocation);
const video=info.streams.find(s=>s.codec_type==='video');
const audio=info.streams.find(s=>s.codec_type==='audio');
if(video?.width!==1920||video?.height!==1080||video?.r_frame_rate!=='60/1'||!audio)throw new Error('Output media validation failed');
if(Math.abs(Number(info.format.duration)-timeline.frames/timeline.fps)>.15)throw new Error('Duration mismatch');
run(ffmpeg,['-v','error','-i',outputLocation,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-']);
fs.writeFileSync(path.join(out,'media-check.json'),JSON.stringify({status:'technical_checks_passed',
 duration:Number(info.format.duration),width:video.width,height:video.height,fps:video.r_frame_rate,
 videoCodec:video.codec_name,audioCodec:audio.codec_name,fullDecode:'passed',
 frameReview:'record separately',listeningReview:'not_performed',trainingExecuted:false},null,2));
console.log(`Ready: ${outputLocation}`);
