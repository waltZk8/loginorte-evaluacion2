import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';

let version = process.env.APP_VERSION;
if (!version) {
  try {
    version = execFileSync('git', ['rev-parse', '--short=12', 'HEAD'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    version = 'local';
  }
}

execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_APP_VERSION: version },
});
await mkdir('dist', { recursive: true });
await writeFile('dist/version.json', `${JSON.stringify({ version })}\n`);
