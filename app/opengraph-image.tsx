import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { CSSProperties, ReactNode } from "react";
import { FolderGlyph } from "@/components/chrome/glyphs";
import { projects } from "@/content/projects";
import { site, SITE_URL } from "@/content/site";

export const dynamic = "force-static";
export const alt =
  "Oliver Chu Barbosa's civil engineering portfolio, presented as a retro desktop with project folders and a bridge model.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse has its own renderer, so use inline styles and local assets.
// These are read at build time; generating the card needs no network access.
const [geist, pixel, sky, logo, bridge] = await Promise.all([
  readFile(join(process.cwd(), "app/fonts/Geist-Regular.ttf")),
  readFile(join(process.cwd(), "app/fonts/PixelifySans-Regular.ttf")),
  readFile(join(process.cwd(), "public/pixel-sky.png"), "base64"),
  readFile(join(process.cwd(), "public/favicon.svg"), "base64"),
  readFile(
    join(process.cwd(), "public/assets/olivers-bridge-concept-1.png"),
    "base64",
  ),
]);

const chrome = "#e8e5de";
const ink = "#1a1815";
const outline = "#26231e";
const bevel = "inset 2px 2px 0 #ffffff, inset -2px -2px 0 #a8a49a";

function PreviewWindow({
  title,
  style,
  children,
}: {
  title: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        position: "absolute",
        border: `2px solid ${outline}`,
        background: chrome,
        padding: 3,
        boxShadow: "5px 6px 0 rgba(15, 25, 46, 0.3)",
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: 34,
          flexShrink: 0,
          gap: 8,
          padding: "0 6px",
          borderBottom: `1px solid ${outline}`,
          fontFamily: "Pixel",
          fontSize: 22,
        }}
      >
        {["×", "−"].map((symbol) => (
          <div
            key={symbol}
            style={{
              display: "flex",
              width: 20,
              height: 20,
              alignItems: "center",
              justifyContent: "center",
              border: `1px solid ${outline}`,
              boxShadow: bevel,
            }}
          >
            {symbol}
          </div>
        ))}
        <div style={{ display: "flex", flex: 1, justifyContent: "center" }}>
          {title}
        </div>
        <div style={{ width: 48 }} />
      </div>
      {children}
    </div>
  );
}

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          background: "#70a4e0",
          color: ink,
          fontFamily: "Geist",
        }}
      >
        {/* ImageResponse embeds images directly; next/image is not supported. */}
        <img
          src={`data:image/png;base64,${sky}`}
          alt=""
          width={1200}
          height={630}
          style={{ position: "absolute", objectFit: "cover" }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: 46,
            padding: "0 28px",
            gap: 24,
            background: chrome,
            borderBottom: `2px solid ${outline}`,
            boxShadow: bevel,
            fontFamily: "Pixel",
            fontSize: 23,
          }}
        >
          <img src={`data:image/svg+xml;base64,${logo}`} alt="" width={28} height={28} />
          <span>File</span>
          <span>View</span>
          <span style={{ marginLeft: "auto" }}>{new URL(SITE_URL).hostname}</span>
        </div>

        <PreviewWindow title={site.welcome.title} style={{ left: 64, top: 104, width: 824, height: 416 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              padding: "30px 34px",
              background: "#ffffff",
            }}
          >
            <div style={{ fontSize: 19, letterSpacing: 1.6, textTransform: "uppercase" }}>
              {site.tagline}
            </div>
            <div
              style={{
                width: 570,
                marginTop: 19,
                fontFamily: "Pixel",
                fontSize: 86,
                lineHeight: 0.96,
                letterSpacing: -2,
              }}
            >
              {site.name}
            </div>
            <div style={{ marginTop: 24, fontSize: 22 }}>
              {`UNSW · ${site.location}`}
            </div>
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                marginTop: 22,
                padding: "7px 17px",
                border: `1px solid ${outline}`,
                background: chrome,
                boxShadow: bevel,
                fontFamily: "Pixel",
                fontSize: 23,
              }}
            >
              Open a project
            </div>
          </div>
        </PreviewWindow>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            position: "absolute",
            top: 99,
            right: 28,
            width: 160,
            gap: 29,
          }}
        >
          {projects.map((project) => (
            <div
              key={project.id}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}
            >
              <FolderGlyph />
              <div
                style={{
                  padding: "3px 7px",
                  background: chrome,
                  fontFamily: "Pixel",
                  fontSize: 20,
                  textAlign: "center",
                }}
              >
                {project.shortTitle}
              </div>
            </div>
          ))}
        </div>

        <PreviewWindow title="Samatha Riley Bridge" style={{ left: 618, top: 329, width: 380, height: 242 }}>
          <div style={{ display: "flex", flex: 1, alignItems: "center", background: "#ffffff", padding: 10 }}>
            <img
              src={`data:image/png;base64,${bridge}`}
              alt="Pedestrian bridge concept model"
              width={350}
              height={170}
              style={{ objectFit: "contain" }}
            />
          </div>
        </PreviewWindow>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: geist, weight: 400, style: "normal" },
        { name: "Pixel", data: pixel, weight: 400, style: "normal" },
      ],
    },
  );
}
