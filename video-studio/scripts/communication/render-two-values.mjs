import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {root,findBrowser,probe,run,ffmpeg} from '../lib.mjs';
const extra=JSON.parse(fs.readFileSync(path.join(root,'content/E02/communication/two-value-cost-timeline.json')));
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public')});
const browserExecutable=findBrowser();
const port=await new Promise(resolve=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
for(const [base,version,name,id] of [['tree-v5','tree-v5','Tree','E02-Tree-v5'],['ring-v6','ring-v6','Ring','E02-Ring-v6'],['double-tree','double-tree-v4','DoubleTree','E02-DoubleTree-v4']]){
 const t=JSON.parse(fs.readFileSync(path.join(root,`content/E02/communication/${base}-timeline.json`))),ref=t.scenes.find(s=>s.id==='refs');
 const out=path.join(root,'out/E02',version);fs.mkdirSync(out,{recursive:true});
 const composition=await selectComposition({serveUrl,id,browserExecutable,port});
 const shots=[['intro',30],['counter-moving',Math.floor((t.events[0].start+t.events[0].arrive)/2)],['first-sum',t.events[0].end],['counter-complete',ref.from-5],...extra.scenes.map(s=>[s.id,ref.from+s.from+Math.floor(s.frames*.8)]),['refs',ref.from+extra.frames+30]];
 for(const [label,frame] of shots)await renderStill({serveUrl,composition,frame,output:path.join(out,label+'.png'),browserExecutable,port});
 console.log(version+' stills ready');
 if(!process.argv.includes('--render'))continue;
 const outputLocation=path.join(out,name+'.mp4');let last=-1;
 await renderMedia({serveUrl,composition,codec:'h264',audioCodec:'aac',crf:18,outputLocation,browserExecutable,port,concurrency:6,onProgress:({progress})=>{const p=Math.floor(progress*10)*10;if(p>last){console.log(version+' '+p+'%');last=p;}}});
 run(process.execPath,[path.join(root,'scripts/normalize.mjs'),outputLocation],{stdio:'inherit'});
 const info=probe(outputLocation),v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio');
 if(v.width!==1920||v.height!==1080||!a||Math.abs(Number(info.format.duration)-composition.durationInFrames/30)>.2)throw Error('Media validation');
 run(ffmpeg,['-v','error','-i',outputLocation,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-']);
 fs.writeFileSync(path.join(out,'media-check.json'),JSON.stringify({duration:Number(info.format.duration),size:[v.width,v.height],fullDecode:'passed',listeningReview:'not_performed',trainingExecuted:false},null,2));
 console.log('Ready '+outputLocation);
}
