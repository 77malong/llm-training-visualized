import fs from 'node:fs';
import assert from 'node:assert/strict';
const extra=JSON.parse(fs.readFileSync('content/E02/cost-upgrade-timeline.json'));
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();
for(const s of extra.scenes){
 assert.equal(norm(s.captions.map(c=>c.text).join('')),norm(s.narration));
 let end=0;for(const c of s.captions){assert(c.startMs>=end);assert(c.endMs>c.startMs);assert(c.endMs<=s.frames/30*1000);end=c.endMs;}
}
for(const [base,next,name,adds,sends] of [['tree-v3','tree-v4','Tree',7,14],['ring-v4','ring-v5','Ring',56,112],['double-tree-v2','double-tree-v3','DoubleTree',14,28]]){
 const t=JSON.parse(fs.readFileSync(`content/E02/${base}-timeline.json`)),ref=t.scenes.find(s=>s.id==='refs');
 assert(t.events.every(e=>e.start<e.arrive&&e.arrive<=e.end&&e.end<ref.from));
 assert.equal(t.events.filter(e=>e.phase==='reduce').reduce((n,e)=>n+e.sources.length,0),adds);
 assert.equal(t.events.reduce((n,e)=>n+e.sources.length,0),sends);
 const captions=fs.readFileSync(`out/E02/${next}/${name}.srt`,'utf8').trim().split(/\r?\n\r?\n/);
 assert.equal(captions.length,[...t.scenes,...extra.scenes].reduce((n,s)=>n+s.captions.length,0));
 const captionsText=captions.map(b=>b.split(/\r?\n/).slice(2).join('')).join('');
 const intended=[...t.scenes.filter(s=>s.id!=='refs'),...extra.scenes,ref].map(s=>s.narration).join('');
 assert.equal(norm(captionsText),norm(intended));
 fs.writeFileSync(`out/E02/${next}/static-check.json`,JSON.stringify({originalSample:{adds,sends,sentElements:sends},normalizedExample:{adds:56,sentElements:112},captionText:'passed',captionTiming:'passed',originalEventsCompleteBeforeAppendix:true,referenceSceneRetained:true,frames:t.frames+extra.frames,trainingExecuted:false},null,2));
 console.log(next+' checks passed');
}
