import fs from 'node:fs';
import path from 'node:path';
import {ffmpeg,run} from './lib.mjs';
// These three scenes have no voice; word timing is estimated and clearly marked.
const lesson=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const dir=process.argv[3];
for(const s of lesson.scenes.filter(x=>['nvlink','pcie','cluster'].includes(x.id))){
 const chars=[...s.narration.replace(/[\p{P}\p{Z}\s]/gu,'')];
 const step=1000/5.5, duration=chars.length*step/1000+0.3;
 run(ffmpeg,['-y','-f','lavfi','-i','anullsrc=r=24000:cl=mono','-t',String(duration),'-c:a','libmp3lame',path.join(dir,s.id+'.mp3')]);
 fs.writeFileSync(path.join(dir,s.id+'.json'),JSON.stringify({key:'SILENT_PREVIEW_NOT_REAL_TTS',words:chars.map((text,i)=>({text,startMs:i*step,endMs:(i+1)*step}))},null,2));
 console.log(`Silent estimated timing: ${s.id}`);
}
