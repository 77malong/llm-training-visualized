import fs from 'node:fs';
const base='src/episodes/';
for(const file of ['RingSampleV3.tsx','TreeSampleV2.tsx','TopologyIntro.tsx','AllReduceV4.tsx']){
 let s=fs.readFileSync(base+file,'utf8');
 if(s.includes("../components/GpuCard"))continue;
 s="import {GpuCard,ScalarGpuCard} from '../components/GpuCard';\n"+s;
 if(file==='RingSampleV3.tsx')s=s.replace(/ <rect x=\{q.x-110\}[\s\S]*?<text x=\{q.x\} y=\{q.y\+47\}[\s\S]*?<\/text>/,` <ScalarGpuCard x={q.x-110} y={q.y-65} id={i} status={label} value={values[i]} accent={finished.has(i)?orange:target?active:'#d8e1eb'} valueColor={finished.has(i)?orange:touched.has(i)?teal:ink} note={calc?\`\$\{event.packet} + \$\{i+1} = \$\{p>=.88?event.result:'?'}\`:finished.has(i)?'✓ 已保存 36':\`原始输入 \$\{i+1}\`}/>`);
 if(file==='TreeSampleV2.tsx')s=s.replace(/ <rect x=\{q.x-102\}[\s\S]*?<text x=\{q.x\} y=\{q.y\+46\}[\s\S]*?<\/text>/,` <ScalarGpuCard x={q.x-102} y={q.y-64} width={204} height={128} id={i} status={finished.has(i)?'完整结果':i===0?'根节点':updated.has(i)?'部分和':'本地输入'} value={values[i]} accent={finished.has(i)?orange:e?color:'#d8e1eb'} valueColor={finished.has(i)?orange:updated.has(i)?teal:ink} note={show}/>`);
 if(file==='TopologyIntro.tsx')s=s.replace(/ <rect x=\{-w\/2\}[\s\S]*?<text y=\{46\}[\s\S]*?<\/text>/,` <ScalarGpuCard x={-w/2} y={-h/2} width={w} height={h} id={i} status="本地输入" value={i+1} note={p>0?\`原始输入 \$\{i+1}\`:''}/>`);
 if(file==='AllReduceV4.tsx'){
 s=s.replace(/ <rect x=\{p.x\} y=\{p.y\} width="365"[\s\S]*?<text x=\{p.x\+345\}[\s\S]*?<\/text>/,` <GpuCard x={p.x} y={p.y} width={365} height={165} id={i} accent={completed===3?colors[0]:'#d8e1eb'} status={completed===3?'完整结果':completed>0?\`\$\{completed}/3 已更新\`:'局部梯度'}/>`);
 }
 fs.writeFileSync(base+file,s);
}
for(const version of ['ring-v3','tree-v2','allreduce-v4']){
 const src=fs.readFileSync(`scripts/render-${version}.mjs`,'utf8').replace(`out/E02/${version}`,`out/E02/${version}-unified`);
 fs.writeFileSync(`scripts/render-${version}-unified.mjs`,src);
 fs.mkdirSync(`out/E02/${version}-unified`,{recursive:true});
 for(const f of fs.readdirSync(`out/E02/${version}`))if(f.endsWith('.srt'))fs.copyFileSync(`out/E02/${version}/${f}`,`out/E02/${version}-unified/${f}`);
}
