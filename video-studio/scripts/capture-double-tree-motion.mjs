import path from 'node:path';
import fs from 'node:fs';
import net from 'node:net';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill} from '@remotion/renderer';
import {root,findBrowser} from './lib.mjs';
const t=JSON.parse(fs.readFileSync('content/E02/double-tree-v1-timeline.json'));
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public')});
const browserExecutable=findBrowser();
const port=await new Promise(resolve=>{const server=net.createServer();server.listen(0,'127.0.0.1',()=>{const p=server.address().port;server.close(()=>resolve(p));});});
const composition=await selectComposition({serveUrl,id:'E02-DoubleTree-v1',browserExecutable,port});
for(const id of ['leaf','down']){const s=t.scenes.find(s=>s.id===id);await renderStill({serveUrl,composition,browserExecutable,port,frame:s.from+Math.floor(s.frames*.14),output:path.join(root,'out/E02/double-tree-v1',id+'-motion.png')});}
