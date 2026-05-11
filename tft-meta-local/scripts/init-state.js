import fs from 'fs/promises';
import path from 'path';

const ROOT = path.resolve(process.cwd());
const DATA_DIR = path.join(ROOT, 'data');

async function main() {
  await fs.mkdir(path.join(DATA_DIR, 'meta.history'), { recursive: true });
  const statePath = path.join(DATA_DIR, 'state.json');
  const latestPath = path.join(DATA_DIR, 'meta.latest.json');

  await fs.writeFile(statePath, JSON.stringify({
    lastUpdatedAt: null,
    sourceHash: null,
    patch: null,
    version: 1
  }, null, 2));

  await fs.writeFile(latestPath, JSON.stringify({
    version: 1,
    generatedAt: null,
    source: 'lolchess.gg/meta',
    entries: []
  }, null, 2));

  console.log('Initialized data state files.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
