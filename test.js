import fs from "fs";
import path from "path";
import sharp from "sharp";
import { globby } from "globby";
import prettyBytes from "pretty-bytes";

const SOURCE_DIR = "articles";
const OUTPUT_DIR = "articles_optimized";
const CONCURRENCY = 8; // ⚡ số file xử lý song song (tuỳ CPU)

fs.mkdirSync(OUTPUT_DIR, { recursive: true });
const files = await globby([`${SOURCE_DIR}/**/*.svg`]);

let totalBefore = 0;
let totalAfter = 0;

async function optimizeFile(file) {
  const outPath = path.join(OUTPUT_DIR, path.relative(SOURCE_DIR, file));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const before = fs.statSync(file).size;

  try {
    await sharp(file)
      .webp({
        quality: 10,       
        lossless: false,     
        alphaQuality: 30,    
        effort: 4           
      })
      .toFile(outPath);

    const after = fs.statSync(outPath).size;
    totalBefore += before;
    totalAfter += after;

    console.log(
      `🖼️ ${path.basename(file)}: ${prettyBytes(before)} → ${prettyBytes(after)} (${(
        (after / before) *
        100
      ).toFixed(1)}%)`
    );
  } catch (err) {
    console.error(`❌ Error optimizing ${file}:`, err.message);
  }
}

// ⚡ Chạy song song theo nhóm CONCURRENCY
for (let i = 0; i < files.length; i += CONCURRENCY) {
  const batch = files.slice(i, i + CONCURRENCY);
  await Promise.allSettled(batch.map(optimizeFile));
}

console.log("\n=== 📊 Báo cáo tổng ===");
console.log(`Tổng file: ${files.length}`);
console.log(`Trước: ${prettyBytes(totalBefore)}`);
console.log(`Sau:   ${prettyBytes(totalAfter)}`);
console.log(`💾 Tiết kiệm: ${((1 - totalAfter / totalBefore) * 100).toFixed(1)}%`);
