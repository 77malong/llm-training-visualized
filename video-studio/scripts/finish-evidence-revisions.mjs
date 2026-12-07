import fs from 'node:fs';
let s=fs.readFileSync('src/episodes/DoubleTreeSample.tsx','utf8').replaceAll('double-tree-v1','double-tree-v2').replaceAll('E02-DoubleTree-v1','E02-DoubleTree-v2').replace('export const DoubleTreeSample=','export const DoubleTreeEvidence=');
s="import {ReferenceScreen,SourceRibbon} from '../components/CollectiveReferences';\n"+s;
s=s.replace(' return <AbsoluteFill'," if(s.id==='refs')return <ReferenceScreen kind=\"double\" caption={cap?.text}/>;\n return <AbsoluteFill");
s=s.replace(/ <div style=\{\{position:'absolute',bottom:13[^\n]*<\/div>/,' <SourceRibbon kind="double"/>');
fs.writeFileSync('src/episodes/DoubleTreeEvidence.tsx',s);
let root=fs.readFileSync('src/Root.tsx','utf8');
for(const [name,version,id]of [['TreeEvidence','tree-v3','E02-Tree-v3'],['RingEvidence','ring-v4','E02-Ring-v4'],['DoubleTreeEvidence','double-tree-v2','E02-DoubleTree-v2']]){
if(root.includes(`id="${id}"`))continue;
root=`import {${name}} from './episodes/${name}';\nimport ${name}Timeline from '../content/E02/${version}-timeline.json';\n`+root;
root=root.replace('export const RemotionRoot = () => <>',`export const RemotionRoot = () => <>\n  <Composition id="${id}" component={${name}} width={1920} height={1080} fps={30} durationInFrames={${name}Timeline.frames}/>`);
}
fs.writeFileSync('src/Root.tsx',root);
