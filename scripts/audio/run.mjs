// Runs Kokoro (kokoro.sh) in Apple's `container`: records the lines in out/<list> into out. KOKORO_DIR holds the model.
import { execFileSync } from 'node:child_process';

export function kokoro(out, list) {
  const models = process.env.KOKORO_DIR;
  if (!models) throw new Error('set KOKORO_DIR to a folder for the model files');
  execFileSync('container', ['run', '--rm', '--memory', '4G', '--cpus', '6',
    '--mount', `type=virtiofs,source=${import.meta.dirname},target=/a,readonly`,
    '--mount', `type=virtiofs,source=${models},target=/k`,
    '--mount', `type=virtiofs,source=${out},target=/o`,
    '--env', 'KOKORO_DIR=/k',
    'docker.io/library/python:3.12-slim', 'sh', '/a/kokoro.sh', '/o/' + list, '/o'], { stdio: 'inherit' });
}
