import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';

// En Vercel no hay carpeta .git, pero la plataforma entrega el commit en VERCEL_GIT_COMMIT_SHA.
let version = process.env.APP_VERSION || process.env.VERCEL_GIT_COMMIT_SHA;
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
