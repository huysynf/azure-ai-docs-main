#!/usr/bin/env node
// remove_images.js
// Usage: node remove_images.js --dir article [--dry-run]

const fs = require('fs').promises;
const path = require('path');

const VALID_EXT = new Set(['.png', '.svg']);

function parseArgs() {
  const args = process.argv.slice(2);
  const out = { dir: 'article', dryRun: false };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if ((a === '--dir' || a === '-d') && args[i+1]) {
      out.dir = args[i+1];
      i++;
    } else if (a === '--dry-run') {
      out.dryRun = true;
    }
  }
  return out;
}

async function walkAndRemove(dir, dryRun) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const fullPath = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      await walkAndRemove(fullPath, dryRun);
    } else if (ent.isFile()) {
      const ext = path.extname(ent.name).toLowerCase();
      if (VALID_EXT.has(ext)) {
        console.log(`${dryRun ? '[DRY RUN] ' : ''}Xóa: ${fullPath}`);
        if (!dryRun) {
          try {
            await fs.unlink(fullPath);
          } catch (err) {
            console.error(`Không thể xóa ${fullPath}: ${err.message}`);
          }
        }
      }
    }
  }
}

(async () => {
  const { dir, dryRun } = parseArgs();
  const absDir = path.resolve(dir);
  console.log(`Bắt đầu quét thư mục: ${absDir}`);
  await walkAndRemove(absDir, dryRun);
  console.log(dryRun ? '\n(DRY RUN) Không file nào bị xóa.' : '\nHoàn tất xoá file PNG và SVG.');
})();
