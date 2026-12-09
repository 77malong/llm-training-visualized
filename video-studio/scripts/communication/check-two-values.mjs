import fs from 'node:fs';import assert from 'node:assert/strict';
import path from 'node:path';
import {root} from '../lib.mjs';
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();
const content=path.join(root,'content/E02/communication');
const extra=JSON.parse(fs.readFileSync(path.join(content,'two-value-cost-timeline.json')));
const results=[];
for(const [base,next,name]of [['tree-v5','tree-v5','Tree'],['ring-v6','ring-v6','Ring'],['double-tree','double-tree-v4','DoubleTree']]){
 const t=JSON.parse(fs.readFileSync(path.join(content,`${base}-timeline.json`)));const dual=base.startsWith('double'),ring=base.startsWith('ring');
 const values=Array.from({length:8},(_,i)=>[i+1,10*(i+1)]),sets=values.map((_,i)=>[new Set([i]),new Set([i])]),sent=Array(8).fill(0),pending=new Map();
 let messages=0,adds=0;
 const bounds=t.events.flatMap((e,i)=>[{e,i,f:e.start,start:true},{e,i,f:e.end,start:false}]).sort((a,b)=>a.f-b.f||Number(a.start)-Number(b.start));
 for(const {e,i,start}of bounds){
  const cols=dual?[e.col]:[0,1];
  if(start){
   assert(e.start<e.arrive&&e.arrive<=e.end);
   const next=[];
   for(const col of cols){const factor=dual?1:col?10:1;
    let input=e.phase==='reduce'?[...sets[e.to][col]]:[];
    e.sources.forEach((u,j)=>{
     assert.equal(values[u][col],e.values[j]*factor);
     if(ring){assert.equal((u+1)%8,e.to);assert.equal(u,e.phase==='reduce'?(e.round+1)%8:e.round%7);}
     else assert.equal(e.phase==='reduce'?t.parents[dual?col:0][u]:t.parents[dual?col:0][e.to],e.phase==='reduce'?e.to:u);
     input.push(...sets[u][col]);
    });
    if(e.phase==='reduce'){
     assert.equal(values[e.to][col],e.base*factor);assert.equal(e.result*factor,values[e.to][col]+e.values.reduce((a,b)=>a+b,0)*factor);assert.equal(new Set(input).size,input.length);
    }else assert.equal(new Set(input).size,8);
    next.push({col,value:e.result*factor,set:new Set(input)});
   }
   for(const u of e.sources){messages++;sent[u]+=cols.length;if(e.phase==='reduce')adds+=cols.length;}
   pending.set(i,next);
  }else for(const p of pending.get(i)){values[e.to][p.col]=p.value;sets[e.to][p.col]=p.set;}
 }
 for(let i=0;i<8;i++){assert.deepEqual(values[i],[36,360]);for(const set of sets[i])assert.equal(set.size,8);}
 assert.equal(adds,14);assert.equal(messages,dual?28:14);assert.equal(sent.reduce((a,b)=>a+b,0),28);
 for(const s of [...t.scenes,...extra.scenes]){
  assert.equal(norm(s.captions.map(c=>c.text).join('')),norm(s.narration));let end=0;
  for(const c of s.captions){assert(c.startMs>=end&&c.endMs>c.startMs&&c.endMs<=s.frames/30*1000);end=c.endMs;}
 }
 const output=path.join(root,'out/E02',next);
 fs.mkdirSync(output,{recursive:true});
 const srtPath=path.join(output,`${name}.srt`);
 if(fs.existsSync(srtPath)){
  const ref=t.scenes.find(s=>s.id==='refs');
  const expected=[...t.scenes.filter(s=>s.id!=='refs'),...extra.scenes,ref].map(s=>s.narration).join('');
  const srt=fs.readFileSync(srtPath,'utf8');
  assert.equal(norm(srt.trim().split(/\r?\n\r?\n/).map(b=>b.split(/\r?\n/).slice(2).join('')).join('')),norm(expected));
 }
 const result={version:next,inputElementsPerRank:2,final:values,scalarAdditions:adds,effectiveSends:messages,sentElements:28,sentElementsPerRank:sent,contributions:'8 distinct ranks at each output position',captions:'passed',frames:t.frames+extra.frames,trainingExecuted:false};
 fs.writeFileSync(path.join(output,'static-check.json'),JSON.stringify(result,null,2));results.push(result);console.log(next+' passed '+JSON.stringify(sent));
}
const counts=reports=>reports.map(({frames,...report})=>report);
assert.deepEqual(counts(results),counts(JSON.parse(fs.readFileSync(path.join(content,'two-value-cost-counts.json')))),
 'Published counts differ from the checked timelines');
