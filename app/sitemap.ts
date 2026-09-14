import type { MetadataRoute } from "next";
import { site, SITE_URL } from "@/content/site";
import { projects } from "@/content/projects";

/**
 * Required under `output: "export"`: metadata routes compile to Route
 * Handlers, and Next refuses to prerender one into the static export unless it
 * explicitly opts in. Without this the build fails at page-data collection.
 */
export const dynamic = "force-static";

/**
 * Prerendered to `out/sitemap.xml` at build time — no server involved.
 *
 * The portfolio is a single route: projects open as windows on the desktop rather
 * than as separate URLs, so there is exactly one page to declare. Add entries
 * here if that ever changes.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      // Build time is not a content modification date; omit lastmod until a
      // genuine editorial timestamp is available.
      images: [site.previewImage.src, ...projects.flatMap((project) => project.images.map((image) => image.src))]
        .map((src) => new URL(src, SITE_URL).href),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
