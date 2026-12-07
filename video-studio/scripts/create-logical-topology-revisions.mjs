import fs from 'node:fs';
const changes=[
{old:'ring-v2',next:'ring-v3',oldId:'E02-Ring-v2',nextId:'E02-Ring-v3',prep:'prepare-ring-v2',render:'render-ring-v2',check:'check-ring-v2',oldComponent:'RingSampleV2',component:'RingSampleV3',intro:'这段视频讲环形全归约。八张卡，每张卡一个数。它把参与通信的显卡，按通信顺序组织成一个逻辑环。数据就沿环传递，完成求和和结果分发。',kind:'ring'},
{old:'tree-v1',next:'tree-v2',oldId:'E02-Tree-v1',nextId:'E02-Tree-v2',prep:'prepare-tree-sample',render:'render-tree-sample',check:'check-tree-sample',oldComponent:'TreeSample',component:'TreeSampleV2',intro:'这段视频讲树形全归约。八张卡，每张卡一个数。它把参与通信的显卡，按汇总和分发关系组织成一棵逻辑树。数据沿树向上求和，再向下分发结果。',kind:'tree'}
];
for(const c of changes){
 const convert=s=>s.replaceAll(c.old,c.next).replaceAll(c.oldId,c.nextId);
 let prep=convert(fs.readFileSync(`scripts/${c.prep}.mjs`,'utf8'));
 prep=prep.replace(/(id:'intro',narration:')[^']*(')/,`$1${c.intro}$2`).replace(/("id": "intro",\s*"narration": ")[^"]*(")/,`$1${c.intro}$2`);
 fs.writeFileSync(`scripts/prepare-${c.next}.mjs`,prep);
 fs.writeFileSync(`scripts/render-${c.next}.mjs`,convert(fs.readFileSync(`scripts/${c.render}.mjs`,'utf8')));
 fs.writeFileSync(`scripts/check-${c.next}.mjs`,convert(fs.readFileSync(`scripts/${c.check}.mjs`,'utf8')));
 let component=convert(fs.readFileSync(`src/episodes/${c.oldComponent}.tsx`,'utf8')).replace(`export const ${c.oldComponent}=`,`export const ${c.component}=`);
 component="import {TopologyIntro} from './TopologyIntro';\n"+component;
 const insert="\n if(idx===0)return <TopologyIntro kind=\""+c.kind+"\" narrationCaptions={s.captions} seconds={sec}/>;\n";
 component=component.replace(' return <AbsoluteFill',insert+' return <AbsoluteFill');
 fs.writeFileSync(`src/episodes/${c.component}.tsx`,component);
 fs.mkdirSync(`public/generated/${c.nextId}`,{recursive:true});
 for(const f of fs.readdirSync(`public/generated/${c.oldId}`))if(f!=='lesson.json'&&!fs.existsSync(`public/generated/${c.nextId}/${f}`))fs.copyFileSync(`public/generated/${c.oldId}/${f}`,`public/generated/${c.nextId}/${f}`);
}
