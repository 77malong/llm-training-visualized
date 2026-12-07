import fs from 'node:fs';
const t=JSON.parse(fs.readFileSync('content/E02/double-tree-v1-timeline.json'));
// Independent parent calculation from fixed NCCL ncclGetBtree / ncclGetDtree.
const parent=r=>{if(r===0)return -1;let bit=1;while(!(bit&r))bit<<=1;const up=(r^bit)|(bit<<1);return up>=8?r^bit:up;};
for(let r=0;r<8;r++){if(t.parents[0][r]!==parent(r)||t.parents[1][r]!==((p=>p<0?-1:7-p)(parent(7-r))))throw Error('Topology mismatch');}
const internal=t.parents.map(p=>new Set(p.filter(x=>x>=0)));
if([...internal[0]].some(x=>internal[1].has(x)))throw Error('Internal roles overlap');
const values=Array.from({length:8},(_,i)=>[i+1,(i+1)*10]),sets=values.map((_,i)=>[new Set([i]),new Set([i])]),pending=new Map();
const bounds=t.events.flatMap((e,i)=>[{f:e.start,type:1,e,i},{f:e.end,type:0,e,i}]).sort((a,b)=>a.f-b.f||a.type-b.type);
for(const {type,e,i} of bounds){
 if(e.start>=e.arrive||e.arrive>e.end)throw Error('Timing');
 if(type===1){const parts=e.sources.flatMap((source,k)=>{
 if(values[source][e.col]!==e.values[k])throw Error('Premature send');
 if(e.phase==='reduce'?t.parents[e.col][source]!==e.to:t.parents[e.col][e.to]!==source)throw Error('Invalid edge');
 return [...sets[source][e.col]];});
 if(e.phase==='reduce'){
 if(values[e.to][e.col]!==e.base||e.base+e.values.reduce((a,b)=>a+b,0)!==e.result)throw Error('Bad local sum');
 parts.push(...sets[e.to][e.col]);if(new Set(parts).size!==parts.length)throw Error('Repeated contribution');
 }else if(parts.length!==8||e.result!==(e.col?360:36))throw Error('Incomplete result');
 pending.set(i,new Set(parts));
 }else{values[e.to][e.col]=e.result;sets[e.to][e.col]=pending.get(i);}
}
if(values.some(v=>v[0]!==36||v[1]!==360)||sets.flat().some(s=>s.size!==8))throw Error('Final array');
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();
for(const s of t.scenes){let end=0;for(const c of s.captions){if(c.startMs<end||c.endMs<=c.startMs||c.endMs>s.frames/30*1000)throw Error('Subtitle timing');end=c.endMs;}if(norm(s.captions.map(c=>c.text).join(''))!==norm(s.narration))throw Error('Subtitle text');}
fs.writeFileSync('out/E02/double-tree-v1/static-check.json',JSON.stringify({parents:t.parents,internal:internal.map(s=>[...s]),events:t.events.length,contributions:'8 unique per output element',final:values,captions:'passed',trainingExecuted:false},null,2));
console.log('Double-tree topology, complementary roles, dependencies, contribution sets, final arrays and captions passed');
