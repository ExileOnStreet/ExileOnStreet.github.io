// Turns original photos in source-image/<album>/ into the files the site serves.
//
//   npm run add-photos               every album folder in source-image/
//   npm run add-photos -- <album>... only the named albums
//
// For each album it writes public/images/works/<album>/<name>.{webp,avif} (long edge at most
// FULL_EDGE) and <name>-sm.{webp,avif} (at most SMALL_WIDTH wide, used by the walls), replaces that
// album's entry in src/data/imageInfo.json, and copies main.md to src/data/works/<album>.md (or
// writes a stub there if neither exists). Other albums' entries are left as they are.

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { basename, extname, join } from "node:path";
import sharp from "sharp";

const FULL_EDGE = 2560;
// Photo.astro uses the same width to build its srcset.
const SMALL_WIDTH = 960;
const IMAGE = /\.(jpe?g|png|webp|tiff?)$/i;

const sourceRoot = "source-image";
const outputRoot = join("public", "images", "works");
const worksDir = join("src", "data", "works");
const infoPath = join("src", "data", "imageInfo.json");

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!existsSync(sourceRoot)) {
  fail(`No ${sourceRoot}/ folder. Put each album's photos in ${sourceRoot}/<album>/, including a main.jpg cover.`);
}

const requested = process.argv.slice(2);
const albums = requested.length
  ? requested
  : readdirSync(sourceRoot, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
if (albums.length === 0) fail(`No album folders in ${sourceRoot}/.`);

const info = existsSync(infoPath) ? JSON.parse(readFileSync(infoPath, "utf8")) : {};

for (const album of albums) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(album)) {
    fail(`"${album}": album folder names may only use lowercase letters, digits and single hyphens.`);
  }
  const sourceDir = join(sourceRoot, album);
  if (!existsSync(sourceDir)) fail(`No folder ${sourceDir}.`);

  const files = readdirSync(sourceDir).filter((file) => IMAGE.test(file));
  const names = files.map((file) => basename(file, extname(file)).replace(/[^\w.-]+/g, "-"));
  if (!names.includes("main")) fail(`${sourceDir} has no main.jpg (or .png) to use as the album cover.`);
  const duplicate = names.find((name, i) => names.indexOf(name) !== i);
  if (duplicate) fail(`${sourceDir} has more than one image named "${duplicate}".`);

  const outputDir = join(outputRoot, album);
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });

  console.log(`${album}: ${files.length} images`);
  const sizes = {};
  await pool(files.map((file, i) => async () => {
    const out = join(outputDir, names[i]);
    // rotate() applies the EXIF orientation; sharp drops the rest of the metadata, GPS included.
    const full = sharp(join(sourceDir, file)).rotate().resize(FULL_EDGE, FULL_EDGE, { fit: "inside", withoutEnlargement: true });
    const { data, info: meta } = await full.clone().webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
    writeFileSync(`${out}.webp`, data);
    await full.clone().avif({ quality: 55 }).toFile(`${out}.avif`);
    const small = full.clone().resize({ width: SMALL_WIDTH, withoutEnlargement: true });
    await small.clone().webp({ quality: 75 }).toFile(`${out}-sm.webp`);
    await small.clone().avif({ quality: 50 }).toFile(`${out}-sm.avif`);
    sizes[names[i]] = [meta.width, meta.height];
    console.log(`  ${file} -> ${meta.width}x${meta.height}`);
  }));

  const base = `/images/works/${album}`;
  const ordered = Object.keys(sizes).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  info[base] = Object.fromEntries(ordered.map((name) => [name, sizes[name]]));

  const page = join(worksDir, `${album}.md`);
  const sourcePage = join(sourceDir, "main.md");
  mkdirSync(worksDir, { recursive: true });
  if (existsSync(sourcePage)) {
    copyFileSync(sourcePage, page);
    console.log(`  main.md -> ${page}`);
  } else if (!existsSync(page)) {
    writeFileSync(page, `---\nbase: "${base}"\ntitle: "${album}"\n---\n`);
    console.log(`  wrote a stub ${page}; add a title and a description there.`);
  }
}

writeFileSync(infoPath, formatInfo(info));
console.log(`Updated ${infoPath}.`);

async function pool(tasks) {
  let next = 0;
  const worker = async () => {
    while (next < tasks.length) await tasks[next++]();
  };
  await Promise.all(Array.from({ length: Math.min(availableParallelism(), tasks.length) }, worker));
}

// One album per block and one image per line, so adding an album is a readable diff.
function formatInfo(data) {
  const albums = Object.entries(data).map(([base, images]) => {
    const lines = Object.entries(images).map(([name, size]) => `    ${JSON.stringify(name)}: ${JSON.stringify(size)}`);
    return `  ${JSON.stringify(base)}: {\n${lines.join(",\n")}\n  }`;
  });
  return `{\n${albums.join(",\n")}\n}\n`;
}
