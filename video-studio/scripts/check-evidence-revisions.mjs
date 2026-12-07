import fs from 'node:fs';
const parent=r=>{if(r===0)return -1;let bit=1;while(!(bit&r))bit<<=1;const up=(r^bit)|(bit<<1);return up>=8?r^bit:up;};
const norm=s=>s.replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();
for(const version of ['tree-v3','ring-v4','double-tree-v2']){
 const t=JSON.parse(fs.readFileSync(`content/E02/${version}-timeline.json`)),ring=version.startsWith('ring'),n=ring?8:version.startsWith('double')?2:1;
 const values=Array.from({length:8},(_,i)=>Array.from({length:n},(_,k)=>(i+1)*(ring?k+1:k?10:1))),sets=values.map((_,i)=>Array.from({length:n},()=>new Set([i]))),pending=new Map();
 if(!ring)for(let i=0;i<8;i++){if(t.parents[0][i]!==parent(i))throw Error('Tree topology');if(n===2&&t.parents[1][i]!==((p=>p===-1?-1:7-p)(parent(7-i))))throw Error('Mirror topology');}
 const bounds=t.events.flatMap((e,i)=>[{e,i,f:e.start,type:1},{e,i,f:e.end,type:0}]).sort((a,b)=>a.f-b.f||a.type-b.type);
 for(const {e,i,type}of bounds){if(e.start>=e.arrive||e.arrive>e.end)throw Error('Bad timing');
 if(type){const parts=e.sources.flatMap((u,k)=>{if(values[u][e.col]!==e.values[k])throw Error('Premature send');if(ring){if((u+1)%8!==e.to)throw Error('Ring edge');const round=e.round%7,want=e.phase==='reduce'?(u-round-1+16)%8:(u-round+8)%8;if(e.col!==want)throw Error('NCCL block order');}else if(e.phase==='reduce'?t.parents[e.col][u]!==e.to:t.parents[e.col][e.to]!==u)throw Error('Tree edge');return [...sets[u][e.col]];});
 if(e.phase==='reduce'){if(e.base!==values[e.to][e.col]||e.base+e.values.reduce((a,b)=>a+b,0)!==e.result)throw Error('Sum');parts.push(...sets[e.to][e.col]);if(new Set(parts).size!==parts.length)throw Error('Duplicated contribution');}else if(parts.length!==8)throw Error('Incomplete copy');pending.set(i,new Set(parts));
 }else{values[e.to][e.col]=e.result;sets[e.to][e.col]=pending.get(i);}}
 for(let i=0;i<8;i++)for(let k=0;k<n;k++)if(values[i][k]!==36*(ring?k+1:k?10:1)||sets[i][k].size!==8)throw Error('Final');
 for(const s of t.scenes){let end=0;for(const c of s.captions){if(c.startMs<end||c.endMs<=c.startMs||c.endMs>s.frames/30*1000)throw Error('Subtitle timing');end=c.endMs;}if(norm(s.captions.map(c=>c.text).join(''))!==norm(s.narration))throw Error('Subtitle text');}
 if(!t.scenes.some(s=>s.id==='refs'))throw Error('Missing reference scene');
 fs.writeFileSync(`out/E02/${version}/static-check.json`,JSON.stringify({version,events:t.events.length,final:values,contributions:'Each output element has exactly 8 distinct inputs',codeSchedule:'passed',captions:'passed',trainingExecuted:false},null,2));console.log(version+' passed');
}
