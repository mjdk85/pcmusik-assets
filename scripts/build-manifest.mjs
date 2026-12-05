#!/usr/bin/env node
// Genererer manifest.json ud fra indholdet i /images.
// - Finder alle originaler (.jpg/.jpeg/.png/.gif) i /images
// - Laver en .webp-version (maks. 1920 px bred, kvalitet 82), hvis den mangler
// - Læser dimensioner og filstørrelse
// - Bevarer eksisterende alt-tekster, fbid og Facebook-billedtekster ved genkørsel
//
// Kør: node scripts/build-manifest.mjs   (kræver `npm install` første gang)

import { readdir, readFile, writeFile, stat, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const BASE_URL = "https://mjdk85.github.io/pcmusik-assets/";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const IMAGES = path.join(ROOT, "images");
const MANIFEST = path.join(ROOT, "manifest.json");
const ORIGINAL_EXT = new Set([".jpg", ".jpeg", ".png", ".gif"]);

const exists = (p) => access(p).then(() => true, () => false);

async function loadExisting() {
  try {
    const data = JSON.parse(await readFile(MANIFEST, "utf8"));
    return new Map((data.images ?? []).map((img) => [img.filename, img]));
  } catch {
    return new Map();
  }
}

const existing = await loadExisting();
const files = (await readdir(IMAGES))
  .filter((f) => ORIGINAL_EXT.has(path.extname(f).toLowerCase()))
  .sort((a, b) => a.localeCompare(b, "da", { numeric: true }));

const images = [];
for (const filename of files) {
  const src = path.join(IMAGES, filename);
  const webpName = filename.replace(/\.[^.]+$/, ".webp");
  const webpPath = path.join(IMAGES, webpName);

  if (!(await exists(webpPath))) {
    await sharp(src)
      .rotate()
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(webpPath);
    console.log(`webp oprettet: ${webpName}`);
  }

  const meta = await sharp(src).metadata();
  // Tag højde for EXIF-rotation (orientation 5-8 bytter bredde og højde)
  const swap = meta.orientation >= 5;
  const prev = existing.get(filename) ?? {};

  images.push({
    ...prev, // bevar manuelle felter (alt, fbid, facebook_caption, duplicate_of, note …)
    filename,
    url: BASE_URL + "images/" + encodeURIComponent(filename),
    webp_url: BASE_URL + "images/" + encodeURIComponent(webpName),
    width: swap ? meta.height : meta.width,
    height: swap ? meta.width : meta.height,
    filesize: (await stat(src)).size,
    webp_filesize: (await stat(webpPath)).size,
    alt: prev.alt ?? "",
    fbid: prev.fbid ?? null,
    facebook_caption: prev.facebook_caption ?? null,
  });
}

const manifest = {
  name: "PC Musik – billeder",
  base_url: BASE_URL,
  generated: new Date().toISOString(),
  count: images.length,
  images,
};

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(`manifest.json skrevet med ${images.length} billeder.`);
const missingAlt = images.filter((i) => !i.alt).map((i) => i.filename);
if (missingAlt.length) console.log(`Mangler alt-tekst: ${missingAlt.join(", ")}`);
