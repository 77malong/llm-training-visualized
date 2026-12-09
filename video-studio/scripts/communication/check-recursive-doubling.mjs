import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {root} from '../lib.mjs';
const t=JSON.parse(fs.readFileSync(path.join(root,'content/E02/communication/recursive-doubling-v1-timeline.json')));
let state=Array.from({length:8},(_,i)=>[i+1,10*(i+1)]),groups=state.map((_,i)=>[i]);
let sends=0,elements=0,adds=0;
for(const [j,r] of t.rounds.entries()){
 assert.equal(r.mask,2**j);assert.deepEqual(r.before,state);assert.deepEqual(r.oldGroups,groups);
 assert.deepEqual(r.pairs.flat().sort((a,b)=>a-b),[0,1,2,3,4,5,6,7]);
 const next=state.map(v=>[...v]),nextGroups=[];
 for(const [a,b] of r.pairs){
  assert.equal(a^r.mask,b);
  for(const [src,dst] of [[a,b],[b,a]]){
   assert.equal(groups[src].filter(i=>groups[dst].includes(i)).length,0,'Repeated input contribution');
   sends++;elements+=state[src].length;
   for(let k=0;k<2;k++){next[dst][k]=state[dst][k]+state[src][k];adds++;}
   nextGroups[dst]=[...groups[dst],...groups[src]].sort((a,b)=>a-b);
  }
 }
 assert.deepEqual(next,r.after);assert.deepEqual(nextGroups,r.groups);
 assert.ok(r.morphEnd<r.send&&r.send<r.arrive&&r.arrive<r.sum0&&r.sum0<r.sum1);
 const scene=t.scenes.find(s=>s.id==='r'+r.round);assert.ok(r.sum1<scene.from+scene.frames);
 state=next;groups=nextGroups;
}
assert.deepEqual(state,Array.from({length:8},()=>[36,360]));assert.ok(groups.every(g=>g.length===8));
assert.equal(sends,24);assert.equal(elements,48);assert.equal(adds,48);
for(const s of t.scenes){
 let last=0;for(const c of s.captions){assert.ok(c.startMs>=last);assert.ok(c.endMs>c.startMs);assert.ok(c.endMs<=s.frames/t.fps*1000);last=c.endMs;}
}
const output=path.join(root,'out/E02/recursive-doubling-v1');
fs.mkdirSync(output,{recursive:true});
const file=path.join(output,'static-check.json'),previous=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{};
fs.writeFileSync(file,JSON.stringify({...previous,independentReplay:'passed',directedSends:sends,sentElements:elements,scalarAdds:adds,captionTiming:'ordered, positive, within scene',sourceSnapshots:'immutable per round; verified both directions',contributionSets:'disjoint in every exchange; complete at end'},null,2));
console.log('PASS: 3 rounds; 24 sends; 48 elements; 48 scalar additions; all 8 arrays [36,360]; captions ordered.');
