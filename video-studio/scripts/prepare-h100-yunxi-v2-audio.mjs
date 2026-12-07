import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {root,run} from './lib.mjs';
const old=JSON.parse(fs.readFileSync(path.join(root,'content/E02/h100-lesson-yunxi-local-timeline.json'),'utf8'));
const source=path.join(root,'public/generated/E02-H100-YunxiLocal');
const target=path.join(root,'public/generated/E02-H100-YunxiLocalV2');fs.mkdirSync(target,{recursive:true});
const order=['intro','hbm','sm','l2','controller','tensor','cuda','register','shared','flow','nvlink','pcie','cluster','refs'];
const edits={
 l2:'L 二缓存位于 GPU 芯片里，多个 SM 可以通过它访问数据。比如，SM 一要读取数据 A，先向 L 二发出请求。假设缓存里没有，显存控制器就从 HBM 取回数据。数据 A 经过 L 二时，留下一份副本，再送到 SM 一。过一会儿，SM 二也要读取数据 A。如果副本还在 L 二里，SM 二就可以从缓存拿到它，不用再次访问显存。缓存内容会变化，这次命中是一个例子。',
 shared:'SM 里还有一块共享内存，同一个线程块里的多个线程都可以使用它。比如，线程一从 HBM 读取数据 A，再把它写入共享内存。等线程之间完成同步，确保写入完成后，线程一和线程二再从这里读取数据 A，用于各自的计算。数据仍留在共享内存中，可以再次使用。相比 HBM，共享内存容量小得多，通常随线程块执行结束而释放。'
};
const scenes=order.map(id=>{const s=old.scenes.find(v=>v.id===id);assert.ok(s,id);return {id,title:s.title,narration:edits[id]??s.narration}});
fs.writeFileSync(path.join(target,'lesson.json'),JSON.stringify({voice:'Microsoft Yunxi',rate:'0 (L2 and shared: -1)',scenes},null,2));
for(const s of scenes)if(!edits[s.id])for(const ext of ['wav','progress.json']){const src=path.join(source,`${s.id}.${ext}`);assert.ok(fs.existsSync(src),src);fs.copyFileSync(src,path.join(target,`${s.id}.${ext}`));}
for(const id of Object.keys(edits))run('pwsh.exe',['-NoProfile','-File',path.join(root,'scripts/tts-h100-yunxi-local.ps1'),'-Lesson',path.join(target,'lesson.json'),'-Output',target,'-Only',id,'-Rate','-1'],{stdio:'inherit'});
console.log(`Prepared ${scenes.length} scenes in new teaching order; two local voice segments regenerated.`);
