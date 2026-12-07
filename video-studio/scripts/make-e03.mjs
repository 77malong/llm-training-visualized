import path from 'node:path';
import {root,run,findPython} from './lib.mjs';

// All checks below operate on animation data/media; none starts model training.
run(findPython(),[path.resolve(root,'../research/tools/build_dp_story.py')],{stdio:'inherit'});
run(process.execPath,['scripts/prepare-e03.mjs'],{stdio:'inherit'});
run(process.execPath,['node_modules/typescript/bin/tsc','--noEmit'],{stdio:'inherit'});
run(process.execPath,['scripts/render-e03.mjs'],{stdio:'inherit'});
run(process.execPath,['scripts/normalize.mjs',path.join(root,'out/E03/P00.mp4')],{stdio:'inherit'});
run(process.execPath,['scripts/check-e03.mjs'],{stdio:'inherit'});
