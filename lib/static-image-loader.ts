"use client";

import type { ImageLoaderProps } from "next/image";
import { optimizedImagePath } from "./image-config";

export default function staticImageLoader({ src, width }: ImageLoaderProps) {
  return optimizedImagePath(src, width);
}
