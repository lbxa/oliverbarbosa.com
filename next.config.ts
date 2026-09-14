import type { NextConfig } from "next";
import { deviceSizes, imageSizes } from "./lib/image-config";

const nextConfig: NextConfig = {
  // The desktop is fully statically prerendered; export it as plain assets
  // so it deploys to Cloudflare Workers Static Assets (see wrangler.jsonc)
  // with no server runtime.
  output: "export",
  // One small stylesheet: avoid a render-blocking request on first visit.
  experimental: { inlineCss: true },
  images: {
    loader: "custom",
    loaderFile: "./lib/static-image-loader.ts",
    deviceSizes,
    imageSizes,
  },
};

export default nextConfig;
