import fs from 'fs/promises';
import path from 'path';
import { spawn } from 'child_process';

const ROOT = path.resolve(process.cwd());
const DATA_DIR = path.join(ROOT, 'data');
const STATE_PATH = path.join(DATA_DIR, 'state.json');
const MIN_INTERVAL_HOURS = Number(process.env.MIN_INTERVAL_HOURS || 6);

async function readJson(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function runScrape() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['scripts/scrape-meta.js'], {
      stdio: 'inherit',
      cwd: ROOT
    });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`scrape-meta exited with ${code}`));
    });
  });
}

async function main() {
  const state = await readJson(STATE_PATH, { lastUpdatedAt: null });

  if (!state.lastUpdatedAt) {
    console.log('No previous update found. Running scrape...');
    await runScrape();
    return;
  }

  const last = new Date(state.lastUpdatedAt).getTime();
  const now = Date.now();
  const elapsedHours = (now - last) / (1000 * 60 * 60);

  if (elapsedHours < MIN_INTERVAL_HOURS) {
    console.log(`Skip update: only ${elapsedHours.toFixed(2)}h elapsed (< ${MIN_INTERVAL_HOURS}h).`);
    return;
  }

  console.log(`Update required: ${elapsedHours.toFixed(2)}h elapsed.`);
  await runScrape();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
