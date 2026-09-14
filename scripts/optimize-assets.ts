import { mkdir, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { projects } from "../content/projects";
import { site } from "../content/site";
import { deviceSizes, imageSizes, optimizedImagePath } from "../lib/image-config";

const sources = new Set([
  site.previewImage.src,
  ...projects.flatMap((project) => project.images.flatMap((image) =>
    image.legend ? [image.src, image.legend.src] : [image.src],
  )),
]);

let written = 0;
const recipeModified = Math.max(
  (await stat(import.meta.filename)).mtimeMs,
  (await stat("lib/image-config.ts")).mtimeMs,
);
for (const src of sources) {
  const input = join("public", src);
  const original = await stat(input);
  for (const width of [...imageSizes, ...deviceSizes]) {
    const output = join("public", optimizedImagePath(src, width));
    const existing = await stat(output).catch(() => null);
    if (existing && existing.mtimeMs >= Math.max(original.mtimeMs, recipeModified)) continue;
    await mkdir(dirname(output), { recursive: true });
    // The small welcome collage is a preview; drawings keep their higher quality.
    const quality = src === site.previewImage.src ? 70 : 82;
    await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(output);
    written++;
  }
}

// Lossless compression preserves the wallpaper's pixel pattern exactly.
const wallpaper = "public/pixel-sky.webp";
const existingWallpaper = await stat(wallpaper).catch(() => null);
if (!existingWallpaper || existingWallpaper.mtimeMs < Math.max((await stat("public/pixel-sky.png")).mtimeMs, recipeModified)) {
  await sharp("public/pixel-sky.png").webp({ lossless: true }).toFile(wallpaper);
  written++;
}
console.log(`Optimized assets ready (${written} written).`);
