import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {root,probe,ffmpeg,run} from './lib.mjs';
const file=path.join(root,'out/E03/P00.mp4');
const info=probe(file),v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio');
const t=JSON.parse(fs.readFileSync(path.join(root,'content/E03/timeline.json'),'utf8'));
if(v.width!==1920||v.height!==1080||v.r_frame_rate!=='60/1'||!a||Math.abs(Number(info.format.duration)-t.frames/t.fps)>.15)throw Error('Media mismatch');
run(ffmpeg,['-v','error','-i',file,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-']);
const pcm=spawnSync(ffmpeg,['-v','error','-i',file,'-vn','-ac','1','-ar','24000','-c:a','pcm_s16le','-f','wav','-'],{windowsHide:true,maxBuffer:32*1024*1024});
if(pcm.status!==0)throw Error(String(pcm.stderr));
let offset=12;
while(offset+8<pcm.stdout.length&&pcm.stdout.toString('ascii',offset,offset+4)!=='data'){
 const size=pcm.stdout.readUInt32LE(offset+4);offset+=8+size+(size%2);
}
if(offset+8>=pcm.stdout.length)throw Error('Missing PCM data chunk');
const samples=pcm.stdout.subarray(offset+8);
let peak=0,sum=0;
for(let i=0;i<samples.length;i+=2){const sample=samples.readInt16LE(i)/32768;peak=Math.max(peak,Math.abs(sample));sum+=sample*sample;}
if(peak===0||peak>=1)throw Error('Silent or clipped PCM audio');
const report={status:'technical_checks_passed',duration:Number(info.format.duration),width:v.width,height:v.height,
 fps:v.r_frame_rate,videoCodec:v.codec_name,audioCodec:a.codec_name,pixelFormat:v.pix_fmt,colorSpace:v.color_space,
 fullDecode:'passed',peakDbfs:20*Math.log10(peak),rmsDbfs:10*Math.log10(sum/(samples.length/2)),
 frameReview:'see visual-review.json',listeningReview:'not_performed',trainingExecuted:false};
fs.writeFileSync(path.join(root,'out/E03/media-check.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify(report));
