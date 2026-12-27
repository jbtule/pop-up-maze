// Runs Kokoro (kokoro.sh): records the lines in out/<list> into out. On a Mac it runs in Apple's `container`, with the
// model kept in KOKORO_DIR; on Linux (the deploy) it runs as it is.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

export function kokoro(out, list) {
  if (process.platform === 'linux') return execFileSync('sh', [join(import.meta.dirname, 'kokoro.sh'), join(out, list), out], { stdio: 'inherit' });
  const models = process.env.KOKORO_DIR;
  if (!models) throw new Error('set KOKORO_DIR to a folder for the model files');
  execFileSync('container', ['run', '--rm', '--memory', '4G', '--cpus', '6',
    '--mount', `type=virtiofs,source=${import.meta.dirname},target=/a,readonly`,
    '--mount', `type=virtiofs,source=${models},target=/k`,
    '--mount', `type=virtiofs,source=${out},target=/o`,
    '--env', 'KOKORO_DIR=/k',
    'docker.io/library/python:3.12-slim', 'sh', '/a/kokoro.sh', '/o/' + list, '/o'], { stdio: 'inherit' });
}
