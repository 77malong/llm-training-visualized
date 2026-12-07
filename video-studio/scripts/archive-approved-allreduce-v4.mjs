import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {root} from './lib.mjs';
const dest=path.join(root,'releases/E02-AllReduce-v4-approved');
if(fs.existsSync(dest))throw Error('Approved snapshot already exists; not overwriting');
const entries=['src/episodes/AllReduceV4.tsx','src/Root.tsx','content/E02/allreduce-v4-timeline.json','content/E02/allreduce-v4-narration.md','content/E02/allreduce-v4.md','public/generated/E02-AllReduce-v4','out/E02/allreduce-v4','scripts/prepare-allreduce-v4.mjs','scripts/render-allreduce-v4.mjs','scripts/fix-caption-boundaries-v4.mjs','scripts/lib.mjs','scripts/tts.py','scripts/normalize.mjs','package.json','package-lock.json'];
for(const p of entries){const target=path.join(dest,p);fs.mkdirSync(path.dirname(target),{recursive:true});fs.cpSync(path.join(root,p),target,{recursive:true});}
const files=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else files.push({path:path.relative(dest,p).replaceAll('\\','/'),sha256:crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')});}}walk(dest);
fs.writeFileSync(path.join(dest,'APPROVED.json'),JSON.stringify({userDecision:'用户表示上一版可用，要求保存',date:'2026-10-27',composition:'E02-AllReduce-v4',note:'Media, source, voice, subtitles and dependency lock snapshot; tooling requires existing project environment. Root.tsx records the historical registry, including other compositions not included here.',files},null,2));
console.log(dest);
