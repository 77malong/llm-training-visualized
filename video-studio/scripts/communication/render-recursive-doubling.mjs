import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {root,findBrowser,probe,run,ffmpeg} from '../lib.mjs';
const t=JSON.parse(fs.readFileSync(path.join(root,'content/E02/communication/recursive-doubling-v1-timeline.json')));
const out=path.join(root,'out/E02/recursive-doubling-v1');fs.mkdirSync(out,{recursive:true});
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public')});
const browserExecutable=findBrowser(),port=await new Promise(resolve=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
const composition=await selectComposition({serveUrl,id:'E02-RecursiveDoubling-v1',browserExecutable,port});
for(const [label,frame] of [['intro',60],...t.rounds.flatMap(r=>[[`round${r.round}-moving`,Math.floor((r.send+r.arrive)/2)],[`round${r.round}-received`,r.arrive+5],[`round${r.round}-first-sum`,r.sum0+5],[`round${r.round}-complete`,r.sum1+15]]),['refs',t.scenes.at(-1).from+60]]){
 await renderStill({serveUrl,composition,frame,output:path.join(out,label+'.png'),browserExecutable,port});
}
console.log('Stills ready');
if(process.argv.includes('--render')){
 const outputLocation=path.join(out,'RecursiveDoubling.mp4');let last=-1;
 await renderMedia({serveUrl,composition,codec:'h264',audioCodec:'aac',crf:18,outputLocation,browserExecutable,port,concurrency:6,onProgress:({progress})=>{const p=Math.floor(progress*10)*10;if(p>last){console.log(p+'%');last=p;}}});
 run(process.execPath,[path.join(root,'scripts/normalize.mjs'),outputLocation],{stdio:'inherit'});
 const info=probe(outputLocation),v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio');
 if(v.width!==1920||v.height!==1080||!a||Math.abs(Number(info.format.duration)-t.frames/30)>.2)throw Error('Media validation');
 run(ffmpeg,['-v','error','-i',outputLocation,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-']);
 fs.writeFileSync(path.join(out,'media-check.json'),JSON.stringify({duration:Number(info.format.duration),size:[v.width,v.height],fullDecode:'passed',listeningReview:'not_performed',trainingExecuted:false},null,2));
 console.log('Ready '+outputLocation);
}
