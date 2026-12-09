import fs from 'node:fs';
import path from 'node:path';
import {root} from '../lib.mjs';
const file=path.join(root,'content/E02/communication/allreduce-v4-timeline.json');
const timeline=JSON.parse(fs.readFileSync(file,'utf8'));
const stamp=ms=>{const n=Math.round(ms);return `${String(Math.floor(n/3600000)).padStart(2,'0')}:${String(Math.floor(n/60000)%60).padStart(2,'0')}:${String(Math.floor(n/1000)%60).padStart(2,'0')},${String(n%1000).padStart(3,'0')}`;};
const srt=[];
for(const scene of timeline.scenes){
 for(let i=0;i<scene.captions.length;i++){
  const c=scene.captions[i],next=scene.captions[i+1];
  // Faster TTS may report overlapping boundary intervals. Preserve starts,
  // hand off the subtitle exactly when the following clause begins.
  c.endMs=Math.min(c.endMs,next?.startMs??Infinity,scene.frames/timeline.fps*1000);
  if(c.endMs<=c.startMs)throw Error('Invalid subtitle interval '+scene.id);
  const offset=scene.from/timeline.fps*1000;
  srt.push(`${srt.length+1}\n${stamp(offset+c.startMs)} --> ${stamp(offset+c.endMs)}\n${c.text}\n`);
 }
}
fs.writeFileSync(file,JSON.stringify(timeline,null,2));
fs.writeFileSync(path.join(root,'out/E02/allreduce-v4/AllReduce.srt'),srt.join('\n'));
console.log('Subtitle intervals normalized');
