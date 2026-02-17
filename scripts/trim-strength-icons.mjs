import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "public", "images", "figma", "homepage");
const FILES = [
  "section-strength__icon-01.png",
  "section-strength__icon-02.png",
  "section-strength__icon-03.png",
  "section-strength__icon-04.png",
  "section-strength__icon-05.png",
  "section-strength__icon-06.png",
];

async function trimOne(fileName) {
  const filePath = path.join(DIR, fileName);
  const before = await fs.stat(filePath);

  const input = await fs.readFile(filePath);
  const trimmed = await sharp(input)
    // 투명 여백 제거 (알파 기준)
    .trim({ threshold: 1 })
    // PNG로 재인코딩 (용량/호환 안정)
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();

  await fs.writeFile(filePath, trimmed);
  const after = await fs.stat(filePath);

  return { fileName, beforeBytes: before.size, afterBytes: after.size };
}

async function main() {
  const results = [];
  for (const f of FILES) {
    results.push(await trimOne(f));
  }

  // eslint-disable-next-line no-console
  console.table(results);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});

