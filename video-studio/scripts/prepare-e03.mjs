import fs from 'node:fs';
import path from 'node:path';
import {root,run,findPython,probe} from './lib.mjs';

const dir=path.join(root,'content/E03');
const out=path.join(root,'public/generated/E03');
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(path.join(root,'out/E03'),{recursive:true});
const narration=fs.readFileSync(path.join(dir,'narration.md'),'utf8');
const scenes=[...narration.matchAll(/## (S\d+) ([^\n]+)\n([^#]+)/g)].map(m=>({id:m[1],title:m[2].trim(),narration:m[3].trim()}));
if(scenes.length!==8) throw new Error('Expected eight narration scenes');
fs.writeFileSync(path.join(out,'lesson.json'),JSON.stringify({voice:'zh-CN-YunxiNeural',rate:'-5%',scenes},null,2));
run(findPython(),[path.join(root,'scripts/tts.py'),path.join(out,'lesson.json'),out],{stdio:'inherit'});
const fps=60;
let from=0;
const srt=[];
const stamp=ms=>{const n=Math.round(ms);return `${String(Math.floor(n/3600000)).padStart(2,'0')}:${String(Math.floor(n/60000)%60).padStart(2,'0')}:${String(Math.floor(n/1000)%60).padStart(2,'0')},${String(n%1000).padStart(3,'0')}`;};
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'');
for(const scene of scenes){
 const seconds=Number(probe(path.join(out,`${scene.id}.mp3`)).format.duration);
 const {words}=JSON.parse(fs.readFileSync(path.join(out,`${scene.id}.json`),'utf8'));
 const charTimes=words.flatMap(w=>[...norm(w.text)].map((_,i,a)=>({start:w.startMs+(w.endMs-w.startMs)*i/a.length,end:w.startMs+(w.endMs-w.startMs)*(i+1)/a.length})));
 if(norm(words.map(w=>w.text).join(''))!==norm(scene.narration)) throw new Error(`TTS/text mismatch: ${scene.id}`);
 let offset=0;
 scene.captions=[];
 const clauses=scene.narration.match(/[^，。；：！？]+[，。；：！？]?/g);
 for(const clause of clauses){
  // Keep semantic clauses together, split only overlong clauses into readable lines.
  const chunks=clause.match(/.{1,24}/gu);
  for(const text of chunks){
   const length=[...norm(text)].length;
   if(!length) continue;
   const startMs=500+charTimes[offset].start;
   const endMs=500+charTimes[offset+length-1].end;
   scene.captions.push({text,startMs,endMs,timestampMs:null,confidence:null});
   srt.push(`${srt.length+1}\n${stamp(from/fps*1000+startMs)} --> ${stamp(from/fps*1000+endMs)}\n${text}\n`);
   offset+=length;
  }
 }
 scene.from=from;scene.frames=Math.ceil((seconds+1.4)*fps);scene.audioSeconds=seconds;
 from+=scene.frames;
}
fs.writeFileSync(path.join(dir,'timeline.json'),JSON.stringify({fps,frames:from,scenes},null,2));
fs.writeFileSync(path.join(root,'out/E03/P00.srt'),srt.join('\n'));
console.log(`Prepared ${scenes.length} scenes, ${(from/fps).toFixed(2)} seconds, ${srt.length} captions.`);
