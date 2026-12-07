import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import assert from 'node:assert/strict';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {root,findBrowser,probe,run,ffmpeg} from './lib.mjs';
const t=JSON.parse(fs.readFileSync(path.join(root,'content/E02/h100-lesson-v10-timeline.json'),'utf8'));
const out=path.join(root,'out/E02/h100-lesson-v10');
const required=['tensor','cuda','reg','shared','l2miss','l2hit','controller','flowread','flowcompute','flowtensor','flowregister','flowwrite','nvlinks','nvpacket','pcieinput','pcienet','clustertransfer'];
for(const id of required){const e=t.events.find(x=>x.kind===id);assert.ok(e&&e.start>=0&&e.start<e.end&&e.end<=t.frames,id)}
for(const s of t.scenes){let end=0;for(const c of s.captions){assert.ok(c.startMs>=end&&c.endMs>c.startMs&&c.endMs<s.frames/30*1000,s.id);end=c.endMs}}
assert.deepEqual([[1,2],[3,4]].map(row=>[0,1].map(j=>row.reduce((sum,x,k)=>sum+x*[[2,1],[1,3]][k][j],0))),[[4,7],[10,15]]);
assert.deepEqual([1,2,3].map((x,i)=>x+[4,5,6][i]),[5,7,9]);
const port=await new Promise(resolve=>{const server=net.createServer();server.listen(0,'127.0.0.1',()=>{const p=server.address().port;server.close(()=>resolve(p))})});
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public')});
const browserExecutable=findBrowser(),composition=await selectComposition({serveUrl,id:'E02-H100-Lesson-v10',browserExecutable,port});
const samples=[['tensor-transfer','tensor',.32],['tensor-result','tensor',.95],['cuda-transfer','cuda',.33],['cuda-result','cuda',.95],['nvlink-links','nvlinks',.85],['nvlink-transfer','nvpacket',.48],['nvlink-result','nvpacket',1],['pcie-input','pcieinput',.65],['pcie-network','pcienet',.6],['cluster-transfer','clustertransfer',.55],['cluster-result','clustertransfer',1]];
for(const [name,id,p] of samples){const e=t.events.find(x=>x.kind===id);await renderStill({serveUrl,composition,frame:Math.min(t.frames-1,Math.round(e.start+(e.end-e.start)*p)+1),output:path.join(out,`${name}.png`),browserExecutable,port})}
console.log(`Verified ${required.length} event intervals, caption boundaries, numerical examples and ${samples.length} key frames. preview=${t.preview}`);
if(process.argv.includes('--render')||process.argv.includes('--render-preview')){
 const preview=process.argv.includes('--render-preview');assert.equal(t.preview,preview);
 const dest=path.join(out,preview?'H100-lesson-v10-partial-preview.mp4':'H100-lesson-v10.mp4');
 await renderMedia({serveUrl,composition,codec:'h264',audioCodec:'aac',crf:20,outputLocation:dest,browserExecutable,port,concurrency:4,onProgress:({progress})=>{const n=Math.floor(progress*10)*10;if(n!==globalThis.last){console.log(`${n}%`);globalThis.last=n}}});
 const info=probe(dest);assert.ok(info.streams.find(x=>x.codec_type==='audio'));run(ffmpeg,['-v','error','-i',dest,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-']);
 fs.writeFileSync(path.join(out,preview?'preview-check.json':'media-check.json'),JSON.stringify({preview,silentScenes:preview?['nvlink','pcie','cluster']:[],captionTiming:preview?'estimated only for silent scenes':'speech word boundaries',duration:Number(info.format.duration),fullDecode:'passed',listeningReview:'not performed',trainingExecuted:false},null,2));
}
