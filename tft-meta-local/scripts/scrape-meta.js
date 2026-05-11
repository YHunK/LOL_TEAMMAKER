import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { chromium } from 'playwright';

const ROOT = path.resolve(process.cwd());
const DATA_DIR = path.join(ROOT, 'data');
const PUBLIC_DIR = path.join(ROOT, 'public');

async function ensureDirs() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(path.join(DATA_DIR, 'meta.history'), { recursive: true });
  await fs.mkdir(PUBLIC_DIR, { recursive: true });
}

function sha256(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

async function atomicWrite(filePath, content) {
  const tmp = `${filePath}.tmp`;
  await fs.writeFile(tmp, content, 'utf8');
  await fs.rename(tmp, filePath);
}

async function scrape() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  await page.goto('https://lolchess.gg/meta', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const result = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('a, div')]
      .filter((el) => /Top 4|Pick|Win|Avg|평균|픽률/i.test(el.textContent || ''))
      .slice(0, 30)
      .map((el) => ({
        text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 240)
      }))
      .filter((x) => x.text.length > 0);

    return {
      title: document.title,
      url: location.href,
      cards
    };
  });

  await browser.close();

  const generatedAt = new Date().toISOString();
  const payload = {
    version: 1,
    generatedAt,
    source: 'lolchess.gg/meta',
    note: 'Selector is intentionally generic for personal-use prototyping. Refine selectors as needed.',
    raw: result,
    entries: result.cards
  };

  return payload;
}

async function main() {
  await ensureDirs();
  const payload = await scrape();
  const json = JSON.stringify(payload, null, 2);
  const fileHash = sha256(json);

  const latestPath = path.join(DATA_DIR, 'meta.latest.json');
  const publicPath = path.join(PUBLIC_DIR, 'meta.json');
  const stamp = payload.generatedAt.replace(/[:.]/g, '-');
  const historyPath = path.join(DATA_DIR, 'meta.history', `${stamp}.json`);

  await atomicWrite(latestPath, json);
  await atomicWrite(publicPath, json);
  await atomicWrite(historyPath, json);

  const statePath = path.join(DATA_DIR, 'state.json');
  const nextState = {
    lastUpdatedAt: payload.generatedAt,
    sourceHash: fileHash,
    patch: null,
    version: 1
  };
  await atomicWrite(statePath, JSON.stringify(nextState, null, 2));

  console.log('Saved:', latestPath);
  console.log('Copied:', publicPath);
  console.log('Snapshot:', historyPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
