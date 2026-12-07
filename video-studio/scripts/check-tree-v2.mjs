import fs from 'node:fs';import path from 'node:path';import {root} from './lib.mjs';
const t=JSON.parse(fs.readFileSync(path.join(root,'content/E02/tree-v2-timeline.json')));
const values=Array.from({length:8},(_,i)=>i+1),sets=values.map((_,i)=>new Set([i])),pending=new Map(),records=[];
const boundaries=t.events.flatMap((e,i)=>[{frame:e.start,type:'start',e,i},{frame:e.end,type:'end',e,i}]).sort((a,b)=>a.frame-b.frame||(a.type==='end'?-1:1));
for(const {frame,type,e,i} of boundaries){
 if(e.start>=e.arrive||e.arrive>e.end)throw Error('Bad timing');
 if(type==='start'){
 const contributions=e.sources.flatMap((source,n)=>{if(values[source]!==e.values[n])throw Error('Source not ready');return [...sets[source]];});
 if(e.phase==='reduce'){
 if(values[e.to]!==e.base)throw Error('Local value changed');contributions.push(...sets[e.to]);
 if(new Set(contributions).size!==contributions.length)throw Error('Duplicate contribution');
 if(e.base+e.values.reduce((a,b)=>a+b,0)!==e.result)throw Error('Bad sum');
 }else if(contributions.length!==8||e.result!==36)throw Error('Incomplete copied result');
 pending.set(i,new Set(contributions));
 }else{values[e.to]=e.result;sets[e.to]=pending.get(i);records.push({frame,gpu:e.to,value:e.result,phase:e.phase});}
}
if(values.some(v=>v!==36)||sets.some(s=>s.size!==8))throw Error('Final state');
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();
for(const s of t.scenes){let end=0;for(const c of s.captions){if(c.startMs<end||c.endMs<=c.startMs||c.endMs>s.frames/30*1000)throw Error('Captions');end=c.endMs;}if(norm(s.captions.map(c=>c.text).join(''))!==norm(s.narration))throw Error('Text');}
fs.writeFileSync(path.join(root,'out/E02/tree-v2/static-check.json'),JSON.stringify({records,final:values,allContributionSetsComplete:true,captions:'passed',trainingExecuted:false},null,2));
console.log('Tree dependencies, disjoint contributions, sums, broadcasts and captions passed');
