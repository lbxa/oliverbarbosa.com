import { expect, test } from "bun:test";
import sitemap from "../app/sitemap";
import robots from "../app/robots";
import { projects } from "./projects";
import { site, SITE_URL } from "./site";

test("the sitemap declares the real canonical page and every portfolio image", async () => {
  const entries = sitemap();
  expect(entries.map((entry) => entry.url)).toEqual([SITE_URL]);
  const images = entries[0].images ?? [];
  const expected = [site.previewImage.src, ...projects.flatMap((project) => project.images.map((image) => image.src))];
  expect(images).toEqual(expected.map((src) => new URL(src, SITE_URL).href));
  expect(new Set(images).size).toBe(images.length);
  for (const image of images) {
    expect(await Bun.file(`public${new URL(image).pathname}`).exists()).toBe(true);
  }
});

test("robots permits the public portfolio and advertises its canonical sitemap", () => {
  const policy = robots();
  expect(policy.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  expect(policy.rules).toContainEqual({ userAgent: "*", allow: "/" });
});
