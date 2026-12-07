import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import assert from 'node:assert/strict';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {root,findBrowser,probe,run,ffmpeg} from './lib.mjs';
const t=JSON.parse(fs.readFileSync(path.join(root,'content/E02/h100-lesson-v3-timeline.json'),'utf8'));
const out=path.join(root,'out/E02/h100-lesson-v3');
const ids=['read','output','dy','dwRead','dwWrite','dxCalc','dxSend','update'];
const events=ids.map(id=>{const e=t.events.find(x=>x.kind===id);assert.ok(e,id);assert.ok(e.start>=0&&e.start<e.end&&e.end<=t.frames,id);return e;});
for(let i=1;i<events.length;i++)assert.ok(events[i-1].end<=events[i].start,`${events[i-1].kind} overlaps ${events[i].kind}`);
for(const s of t.scenes){let end=0;for(const c of s.captions){assert.ok(c.startMs>=end&&c.endMs>c.startMs&&c.endMs<s.frames/30*1000);end=c.endMs;}}
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public')});
const browserExecutable=findBrowser(),port=await new Promise(resolve=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
const composition=await selectComposition({serveUrl,id:'E02-H100-Lesson-v3',browserExecutable,port});
const cues=[['sxm','board','H100 SXM'],['hbm','hbm','HBM'],['tensor','cores','Tensor Core'],['cuda','cores','CUDA Core'],['nvlink','network','NVLink'],['pcie','network','PCIe'],['nic','network','跨服务器']];
const frames=cues.map(([name,id,needle])=>{const s=t.scenes.find(v=>v.id===id),c=s.captions.find(v=>v.text.includes(needle));assert.ok(c,needle);return [name,s.from+Math.round(c.startMs*.03)+18];});
for(const e of events)frames.push([e.kind,Math.floor((e.start+e.end)/2)]);
for(const id of ['output','dwWrite','dxSend','update']){const e=events.find(x=>x.kind===id);frames.push([id+'-complete',e.end+3]);}
for(const [name,frame] of frames)await renderStill({serveUrl,composition,frame,output:path.join(out,name+'.png'),browserExecutable,port});
console.log(`Validated ${events.length} ordered events and ${frames.length} inspection frames`);
if(process.argv.includes('--render')){
 const dest=path.join(out,'H100-lesson-v3.mp4');let last=-1;
 await renderMedia({serveUrl,composition,codec:'h264',audioCodec:'aac',crf:18,outputLocation:dest,browserExecutable,port,concurrency:6,onProgress:({progress})=>{const p=Math.floor(progress*10)*10;if(p>last){console.log(p+'%');last=p;}}});
 run(process.execPath,[path.join(root,'scripts/normalize.mjs'),dest],{stdio:'inherit'});
 const info=probe(dest),v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio');
 assert.ok(v&&v.width===1920&&v.height===1080&&a);assert.ok(Math.abs(Number(info.format.duration)-t.frames/30)<.2);
 run(ffmpeg,['-v','error','-i',dest,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-']);
 fs.writeFileSync(path.join(out,'media-check.json'),JSON.stringify({duration:Number(info.format.duration),orderedEvents:events.length,fullDecode:'passed',listeningReview:'not_performed',trainingExecuted:false},null,2));
 console.log('Ready '+dest);
}
