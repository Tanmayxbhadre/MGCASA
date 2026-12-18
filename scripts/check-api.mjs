import { spawnSync } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const tests = new URL('../tests/', import.meta.url);
const entries = await readdir(tests, { withFileTypes: true }).catch(error => {
  if (error.code === 'ENOENT') return [];
  throw error;
});
const paths = entries
  .filter(entry => entry.isFile() && entry.name.endsWith('.test.mjs'))
  .map(entry => fileURLToPath(new URL(encodeURIComponent(entry.name), tests)))
  .sort();
if (!paths.length) {
  console.log('No isolated API tests found.');
} else {
  const result = spawnSync(process.execPath, ['--test', ...paths], { stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
