import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const DIR = path.join(ROOT, "public", "images", "figma", "homepage");

const PNG_TO_JPG = [
  ["section-facilities__bg-default.png", "section-facilities__bg-default.jpg"],
  ["section-facilities__bg-01.png", "section-facilities__bg-01.jpg"],
  ["section-facilities__bg-02.png", "section-facilities__bg-02.jpg"],
  ["section-facilities__bg-03.png", "section-facilities__bg-03.jpg"],
  ["section-facilities__bg-04.png", "section-facilities__bg-04.jpg"],
  ["section-facilities__bg-05.png", "section-facilities__bg-05.jpg"],
];

async function convertOne(pngName, jpgName) {
  const pngPath = path.join(DIR, pngName);
  const jpgPath = path.join(DIR, jpgName);

  const input = await fs.readFile(pngPath);
  const out = await sharp(input)
    .flatten({ background: "#000000" })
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

