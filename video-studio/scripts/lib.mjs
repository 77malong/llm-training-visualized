import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const compositorDir = path.join(root, 'node_modules', '@remotion', 'compositor-win32-x64-msvc');
export const ffmpeg = path.join(compositorDir, 'ffmpeg.exe');
export const ffprobe = path.join(compositorDir, 'ffprobe.exe');

export const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, {cwd: root, encoding: 'utf8', windowsHide: true, ...options});
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${path.basename(command)} failed (${result.status}):\n${result.stderr ?? ''}\n${result.stdout ?? ''}`);
  return result.stdout;
};
export const probe = (file) => JSON.parse(run(ffprobe, ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', file]));
export const findPython = () => {
  const candidates = [process.env.REMOTION_PYTHON, path.join(root, '.venv', 'Scripts', 'python.exe'), path.resolve(root, '../.venv/Scripts/python.exe')].filter(Boolean);
  const found = candidates.find(existsSync);
  if (!found) throw new Error('Python environment not found. Run bootstrap.ps1 first or set REMOTION_PYTHON.');
  return found;
};
export const findBrowser = () => [process.env.REMOTION_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find(existsSync);
