import fs from 'node:fs';import crypto from 'node:crypto';import path from 'node:path';import {root} from './lib.mjs';
const t=JSON.parse(fs.readFileSync(path.join(root,'content/E02/ring-v3-timeline.json'))),values=Array.from({length:8},(_,i)=>i+1),sets=values.map((_,i)=>new Set([i]));
let end=0;const checkpoints=[];
for(const e of t.events){
 if(e.start<end||e.end<=e.start||(e.from+1)%8!==e.to||values[e.from]!==e.packet)throw Error('Invalid route or packet '+JSON.stringify(e));
 if(e.phase==='reduce'){
 if(sets[e.from].has(e.to)||e.result!==e.packet+e.input||e.input!==e.to+1)throw Error('Duplicate or incorrect sum');
 sets[e.to]=new Set([...sets[e.from],e.to]);
 }else if(e.packet!==36||sets[e.from].size!==8)throw Error('Incomplete broadcast');else sets[e.to]=new Set(sets[e.from]);
 values[e.to]=e.result;end=e.end;checkpoints.push({to:e.to,phase:e.phase,values:[...values]});
}
if(values.some(v=>v!==36)||t.events.length!==14)throw Error('Final result');
const clean=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();
for(const s of t.scenes){let prev=0;for(const c of s.captions){if(c.startMs<prev||c.endMs<=c.startMs||c.endMs>s.frames/30*1000)throw Error('Caption '+s.id);prev=c.endMs;}if(clean(s.captions.map(c=>c.text).join(''))!==clean(s.narration))throw Error('Caption text');}
const archive=path.join(root,'releases/E02-AllReduce-v4-approved'),manifest=JSON.parse(fs.readFileSync(path.join(archive,'APPROVED.json')));
for(const f of manifest.files){const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(archive,f.path))).digest('hex');if(hash!==f.sha256)throw Error('Snapshot changed '+f.path);}
fs.writeFileSync(path.join(root,'out/E02/ring-v3/static-check.json'),JSON.stringify({route:'0→1→2→3→4→5→6→7, then 7→0→1→2→3→4→5→6',checkpoints,final:values,captions:'passed',approvedV4Snapshot:'hashes verified',trainingExecuted:false},null,2));
console.log('Ring events, captions, final values and approved snapshot passed');
