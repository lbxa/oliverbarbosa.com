# Project Context

Updated September 13, 2026 after migrating the original portfolio into the desktop app.

## Current Application

The active site is a static Next.js 16 / React 19 application. It uses the desktop compositor copied from Lattice, with Oliver Chu Barbosa's engineering content. There is no CMS, database, or backend. Project folders open windows on the homepage rather than separate routes.

| Content or behavior | Current source |
| --- | --- |
| Identity, introduction, capabilities, contact, SEO copy | [content/site.ts](content/site.ts) |
| Project descriptions, image paths, captions, and legends | [content/projects.ts](content/projects.ts) |
| Welcome window and original portfolio collage | [components/windows/WelcomeWindow.tsx](components/windows/WelcomeWindow.tsx) |
| About, skills, email, phone, and LinkedIn | [components/windows/AboutWindow.tsx](components/windows/AboutWindow.tsx) |
| What/How/Result project descriptions | [components/windows/ProjectWindow.tsx](components/windows/ProjectWindow.tsx) |
| Image gallery and native modal viewer | [components/windows/ProjectGallery.tsx](components/windows/ProjectGallery.tsx) |
| Compositor and pointer gestures | [components/desktop/](components/desktop/) |
| Window frames, icons, and menus | [components/chrome/](components/chrome/) |
| Desktop theme and background | [app/globals.css](app/globals.css), [components/sky/](components/sky/) |
| Page and metadata composition | [app/](app/), [components/seo/JsonLd.tsx](components/seo/JsonLd.tsx) |
| Desktop Open Graph and Twitter card | [app/opengraph-image.tsx](app/opengraph-image.tsx) |
| CAD desktop document and application | [content/cad.ts](content/cad.ts), [components/cad/](components/cad/) |
| Original CAD drawing, WRL, and provenance | [public/assets/cad/](public/assets/cad/), [scripts/CAD.md](scripts/CAD.md) |

## Portfolio Content and Assets

The desktop contains four project folders:

1. **Light Rail Yard**: Contaminated Parramatta Light Rail Yard Solution; environmental, structural, and geotechnical work.
2. **Samatha Riley Bridge**: pedestrian bridge concepts, structural analysis, and site evidence from the recovered latest portfolio commit.
3. **Revit Designs**: House and Complex Revit Designs; architectural modelling and documentation.
4. **Morphing Airfoil**: mechanical design, prototyping, and testing.

Samatha Riley Bridge was renamed from Oliver's Bridge at the user's request. Its stable project ID remains `olivers-bridge` to preserve saved icon positions. `content/cad.ts` associates the CAD file with that project through `projectId`; its project window can open the existing CAD window or download `samatha-riley-bridge.dxf`. The WRL and conversion report share the same new filename stem, with unchanged drawing/model bytes and provenance hashes.

All original What/How/Result bullets and 33 gallery images are retained, with their two optional legends. The 38 original raster images live in [public/assets/](public/assets/). The original collage supplies the welcome image. Social previews use a 1200 × 630 desktop composition with the sky wallpaper, project folders, original logo, and bridge model. Favicons and the desktop mark use Oliver's original logo.

`contact-sheet.jpg` and `pdf-images/page01_image01.png` remain available but are not shown in project galleries. The user subsequently restored `public/assets/cad/samatha-riley-bridge.dxf`, which was absent during the initial migration. Its desktop icon opens a CAD viewer and its original bytes remain downloadable. The WRL derivative contains all 55 solid bodies and 587 faces; conversion details and excluded construction entities are recorded alongside it. The bridge gallery still contains the 12 images recovered from `origin/main`.

## Archived Astro Site

The previous site is preserved under [v1/](v1/). It was refreshed from the recovered latest portfolio commit `f78928f`, retaining the published bridge project. Its main content source is [v1/src/pages/index.astro](v1/src/pages/index.astro), with source images in [v1/public/assets/](v1/public/assets/). The bridge gallery was defined separately near the end of the old page; its 12 images now belong to the bridge entry in `content/projects.ts`.

Use the root `content/` files for ongoing edits. `v1/` is an archive, excluded from the active application's TypeScript and lint checks; it is not part of the published site.

## Architecture and Verification

### CAD application decision

The CAD viewer is a supporting capability in `components/cad/`. The desktop owns its `cad` window and the `samatha-riley-bridge.dxf` icon; `CadWindow` owns React controls and load/error presentation; `CadViewport` owns the imperative Three.js scene, controls, picking, resizing, and GPU cleanup. Public operations are open, orbit/pan, fit, zoom, standard view, and display toggles. There is one bridge document, no editing or document persistence, and no generic application registry yet.

The original DXF is authoritative. A local conversion produces a checked-in WRL and a provenance report. Conversion must account for all 55 solid bodies and must fail on missing geometry. Source coordinates use metres and Z-up; the viewer maps these to Three.js Y-up and maps cursor coordinates back. The conversion boundary owns format validation; the browser loads only this local asset and checks for finite, nonempty bounds. CAD load state is loading → ready or error; closing cancels loading and disposes scene resources. Each opening has one scene, and reopening an existing icon focuses its window. Failed loads offer an explicit retry. No authentication, transactions, tenants, external uploads, or new storage are involved.

Three.js supplies VRML parsing and orbit controls; `three-viewport-gizmo` supplies the orientation cube. They are loaded only when the CAD window opens. This avoids hand-written 3D controls or an always-loaded rendering framework. The repository has no canonical `docs/architecture/` files; this scoped decision follows the existing single-package compositor/content boundary. Reconsider the single-document model when a second CAD file or editing is introduced. Verify conversion provenance, coordinates/camera framing, window lifecycle, browser gestures, resize/mobile behavior, error recovery, and production export.

CAD rendering runs on demand. Collapsing preserves the scene; closing aborts pending fetches and releases the WebGL context. Framing is calculated only with visible canvas dimensions, including when loading completes while collapsed. Opening a window or resizing the browser keeps the full window within the available screen; pointer dragging retains the compositor's existing title-bar reachability rule. The CAD icon uses the slug `bridge-cad` so pre-hydration icon-position restoration accepts it.

The CAD window's Controls menu uses Base UI for keyboard navigation, dismissal, and focus restoration. It lists commands and gestures; the footer holds only model status and XYZ coordinates. Letter/zoom shortcuts are scoped to the focused canvas and ignore browser modifiers and text composition. Desktop file labels truncate the stem on one line while retaining the extension; full names remain available through the accessible label and native hover title. Project labels retain two lines, and all icon boxes remain 80 × 80 for drag clamping.

The converted asset is 1.6 MB with 34,510 triangles. Geometry tests verify source/output hashes, all 55 bodies and 587 faces, finite vertices, and each body's coordinate mapping. Browser checks cover orbit, right-drag pan, zoom, standard views/view cube, display toggles, collapse/reopen with the same canvas, close/reopen with GPU disposal, delayed loading while collapsed, and 390 × 844 / 844 × 390 layouts. Both original DXF and WRL are served by the static preview with their registered content types. The conversion toolchain stays outside the application build; see `scripts/CAD.md`.

After the CAD integration, `bun run verify:full` passed ESLint, generated route types, TypeScript, all 46 tests, and the static production build. Next.js reported no compilation or session errors.

The portfolio content is owned by the static data modules in `content/`. Desktop state and gestures remain owned by `components/desktop/`; window components render content without owning engineering claims. Stable project IDs identify both windows and saved icon positions. There are no new persistence, authentication, or external API boundaries. Browser-local icon storage uses an `oliverbarbosa` namespace.

The image viewer uses the browser's native modal dialog for focus containment, Escape dismissal, and focus restoration. Check these interactions in a real browser alongside desktop movement, resizing, and mobile layouts. Existing Bun tests cover the compositor's placement and icon-layout invariants.

Window management is owned by the immutable `WindowServer` aggregate in
`components/desktop/WindowServer.ts`; the reducer is its React adapter. Frames
must render in opening order (`Object.values(windows)`), never stacking order:
moving existing DOM nodes on activation was proven to reset Chrome scroll offsets.
Z-index uses the separate stack. Minimized/collapsed content stays mounted; closing
ends its lifetime. The browser owns scroll and each frame remembers content focus.
The Window menu exposes minimize/restore, maximize with remembered placement,
cycling and Show Desktop, including on mobile. Pointer gestures cancel cleanly.
See [the researched primitive inventory and ADRs](docs/architecture/window-server.md)
and run `bun run verify:windows` against Next dev for reproducible Chrome checks.

## Build and Deployment

Performance work keeps the desktop prerendered in HTML and hydrates its interaction
code through `components/desktop/DesktopShell.tsx` using React lazy/Suspense.
Project galleries and the CAD application load when opened. On mobile, completely
covered wallpaper neither downloads nor animates until the desktop is revealed;
the compact 404 window still shows it.

`scripts/optimize-assets.ts` generates responsive WebP derivatives before development
and production builds; `lib/static-image-loader.ts` selects them for Next images.
Original portfolio assets remain unchanged. Browser fonts use locally bundled
regular-weight WOFF2 subsets; regeneration and supported characters are documented
in `app/fonts/README.md`. Only the desktop font is preloaded. Tailwind scans
application folders explicitly, and Next inlines the small stylesheet.

The image sitemap lists the canonical homepage and 34 portfolio images. Structured
data connects the Person, WebSite, ProfilePage, and four projects. Fingerprinted
Next assets have immutable caching; social-image content type and true 404 responses
remain Cloudflare static-asset header/routing rules. `bun run audit:lighthouse`
records three standard mobile and three desktop audits in `output/lighthouse/`
and fails unless every category scores 100. Auditing requires Node >=22.19 and Chrome.

Unknown URLs use `app/not-found.tsx`, which initializes the existing desktop with one centered, dismissible 404 window. `components/windows/NotFoundWindow.tsx` supplies its message and native return link to `/`; the frame stays compact on mobile. The error route has its own title, `noindex` metadata, and no homepage canonical. Next exports `out/404.html`; Wrangler's `assets.not_found_handling: "404-page"` serves it with HTTP 404, including for nested missing paths. Keep this static-asset behavior when changing routing; a catch-all redirect or SPA fallback would lose the missing-page status. No Worker script or experimental Next.js routing flag is needed.

Use the root [package.json](package.json): `bun run dev`, `bun run verify:full`, and `bun run preview`. Route types are generated before type checking. Fonts and their licenses are bundled in [app/fonts/](app/fonts/) so builds require no remote font service.

The social card is generated at build time from local assets and fonts. Next supplies the Open Graph image metadata and Twitter inherits it. Keep the `/opengraph-image` PNG content-type rule in [public/_headers](public/_headers); the static export has no file extension.

Production output is `out/`. [wrangler.jsonc](wrangler.jsonc) serves it through the `oliverbarbosa` Cloudflare Worker at `oliverbarbosa.com`. `bun run start` previews an existing export; `bun run deploy:dry-run` validates packaging. Deployment remains a separate action.

## Git Recovery

The copy had replaced the active branch and remote with Lattice's. The original history ending at `824ce1a` was recovered, then advanced to the latest remote portfolio commit `f78928f`. The copied application files were preserved during Git recovery.

- `origin`: `git@github.com:lbxa/oliverbarbosa.com.git`.
- `main`: latest recovered portfolio baseline, tracking `origin/main`.
- `codex/portfolio-desktop`: migration work based on the original portfolio history.
- `archive/portfolio-v1`: original five-commit portfolio history.
- `archive/portfolio-latest`: complete portfolio history through `f78928f`, including the bridge project.
- `archive/lattice-import`: copied Lattice history ending at `6d043e9`.
- `lattice-source`: preserved remote for compositor provenance.

No remote history was rewritten. The migration changes remain uncommitted until reviewed.

Five copied worktree registrations pointed into the separate Lattice checkout. They were backed up and removed from this repository's Git metadata; the external worktrees were left untouched. `git worktree list` now reports only this checkout, and `git fsck` passes.

## Verification Recorded During Migration

- Frozen-lockfile installation, ESLint, generated route types, TypeScript, all 38 Bun tests, and the Next.js production build passed.
- Wrangler deployment dry run passed; nothing was published.
- The local production server returned all 38 images with correct image content types and byte-identical contents. Canonical/social metadata, personal JSON-LD with four projects, manifest icons, robots, sitemap, `llms.txt`, and 404 responses were checked.
- Browser checks covered project opening, both image legends, keyboard enlargement, Escape dismissal and restored focus, pointer movement, keyboard resizing, collapse/expand behavior on mobile, and contact links. Development and production browser error checks were clear.
- A short-landscape overflow was fixed by limiting centered windows to the available viewport height. Mobile contact and image dialogs were checked at 390 × 844, and the landscape window at 844 × 390.
