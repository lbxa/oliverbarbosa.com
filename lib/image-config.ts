/** Widths generated before dev/build and requested by next/image. */
export const imageSizes = [192, 384];
export const deviceSizes = [640, 960, 1280, 1920];

export function optimizedImagePath(src: string, width: number) {
  return `/assets/optimized/${src.replace(/^\/assets\//, "").replace(/\.[^.]+$/, "")}-${width}.webp`;
}
