import {spawn} from 'node:child_process';
import {root} from './lib.mjs';
// Remotion chooses a free port and prints the actual preview URL.
const child = spawn(process.execPath, ['node_modules/@remotion/cli/remotion-cli.js', 'studio', '--no-open'], {cwd: root, stdio: 'inherit', windowsHide: true});
child.on('exit', (code) => process.exit(code ?? 0));
