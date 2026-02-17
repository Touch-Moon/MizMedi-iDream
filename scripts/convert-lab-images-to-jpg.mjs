import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "public", "images", "figma", "homepage");

const PNG_TO_JPG = [
  ["section-lab__bg.png", "section-lab__bg.jpg"],
  ["section-lab__01.png", "section-lab__01.jpg"],
  ["section-lab__02.png", "section-lab__02.jpg"],
  ["section-lab__03.png", "section-lab__03.jpg"],
  ["section-lab__04.png", "section-lab__04.jpg"],
  ["section-lab__05.png", "section-lab__05.jpg"],
];

async function convertOne(pngName, jpgName) {
  const pngPath = path.join(DIR, pngName);
  const jpgPath = path.join(DIR, jpgName);

  const input = await fs.readFile(pngPath);

  // PNG(투명 가능) → JPG(불투명) 변환: 흰 배경 합성 후 저장
  const out = await sharp(input)
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer();

  await fs.writeFile(jpgPath, out);
  const stat = await fs.stat(jpgPath);
  return { jpgName, bytes: stat.size };
}

async function main() {
  const results = [];
  for (const [png, jpg] of PNG_TO_JPG) {
    results.push(await convertOne(png, jpg));
  }
  // eslint-disable-next-line no-console
  console.table(results);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});

