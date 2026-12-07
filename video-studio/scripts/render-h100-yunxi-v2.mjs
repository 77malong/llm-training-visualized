import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import assert from 'node:assert/strict';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {root,findBrowser,probe,run,ffmpeg} from './lib.mjs';
const t=JSON.parse(fs.readFileSync(path.join(root,'content/E02/h100-lesson-yunxi-v2-timeline.json'),'utf8'));
const out=path.join(root,'out/E02/h100-lesson-yunxi-v2'),audio=path.join(root,'public/generated/E02-H100-YunxiLocalV2');
assert.equal(t.voice,'Microsoft Yunxi');
for(const s of t.scenes){
 let end=0;for(const c of s.captions){assert.ok(c.startMs>=end&&c.endMs>c.startMs&&c.endMs<s.frames/30*1000,s.id);end=c.endMs}
 const wav=path.join(audio,s.id+'.wav');const p=probe(wav);assert.ok(p.streams.some(x=>x.codec_type==='audio'));assert.ok(Number(p.format.duration)>1);
}
for(const e of t.events)assert.ok(e.start>=0&&e.start<e.end&&e.end<=t.frames,e.kind);
const port=await new Promise(resolve=>{const server=net.createServer();server.listen(0,'127.0.0.1',()=>{const p=server.address().port;server.close(()=>resolve(p))})});
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public')});
const browserExecutable=findBrowser(),composition=await selectComposition({serveUrl,id:'E02-H100-YunxiLocal-v2',browserExecutable,port});
for(const id of ['l2request','l2miss','l2fill','l2req2','l2hit','sharedload','sharedstore','sharedsync','sharedread']){
 const e=t.events.find(x=>x.kind===id);await renderStill({serveUrl,composition,frame:Math.round((e.start+e.end)/2),output:path.join(out,`${id}.png`),browserExecutable,port});
}
console.log(`Checked ${t.scenes.length} audio files, subtitles, ${t.events.length} events and 9 still frames.`);
if(process.argv.includes('--render')){
 const dest=path.join(out,'H100-lesson-yunxi-v2.mp4');
 await renderMedia({serveUrl,composition,codec:'h264',audioCodec:'aac',crf:20,outputLocation:dest,browserExecutable,port,concurrency:4,onProgress:({progress})=>{const n=Math.floor(progress*10)*10;if(n!==globalThis.last){console.log(`${n}%`);globalThis.last=n}}});
 const info=probe(dest);assert.ok(info.streams.find(x=>x.codec_type==='audio'));run(ffmpeg,['-v','error','-i',dest,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-']);
 fs.writeFileSync(path.join(out,'media-check.json'),JSON.stringify({voice:t.voice,rate:t.rate,timing:t.timing,duration:Number(info.format.duration),fullDecode:'passed',listeningReview:'not performed',trainingExecuted:false},null,2));
}
