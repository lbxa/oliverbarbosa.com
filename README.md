# Oliver Chu Barbosa

Interactive civil engineering portfolio for Oliver Chu Barbosa, an undergraduate at UNSW. A Next.js and React desktop lets visitors open, move, resize, and compare project windows. The compositor was adapted from Lattice; all portfolio copy and project images come from the original Astro site archived in `v1/`.

## Development

Use Bun 1.3.14 and Node.js >=22.19.0.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the URL printed by Next.js (usually http://localhost:3000).

## Verification and Preview

```sh
bun run verify       # ESLint and TypeScript, generating Next route types first
bun run test         # Compositor, icon-layout, and CAD geometry checks
bun run verify:full  # Lint, types, tests, and production build
bun run verify:windows # Chrome window regressions against a running Next dev server
bun run start        # Preview an existing out/ build with Wrangler
bun run preview      # Build, then preview at http://localhost:8787
bun run deploy:dry-run # Build and validate packaging without publishing
```

This app uses `output: "export"`. `bun run build` produces `out/`; `next start` is not compatible with this output mode. Fonts are bundled locally in `app/fonts/`, with their licenses, so builds do not fetch fonts from Google.

## Performance and SEO

`dev` and `build` prepare responsive WebP images with Sharp. Originals remain in
`public/assets/`; generated images in `public/assets/optimized/` are ignored by
Git. A static Next.js image loader selects the appropriate width. The wallpaper
uses lossless WebP, and the browser fonts use checked-in WOFF2 files.

Tailwind scans application folders only, and Next inlines the small stylesheet.
Fingerprinted scripts and fonts use immutable caching. Only the desktop font is
preloaded, leaving bandwidth for the preview and startup code. React hydrates the
prerendered desktop through a Suspense boundary; project galleries and CAD load
when opened. On phones, wallpaper
downloads and animation wait until the desktop becomes visible behind its windows.
The sitemap includes the canonical homepage and gallery images. Robots, social
cards, canonical metadata, and Person/WebSite/ProfilePage/project JSON-LD are
generated from the portfolio content. Missing routes retain HTTP 404 and `noindex`.

With the production preview running, use Node.js >=22.19 and installed Chrome:

```sh
bun run audit:lighthouse
# Optional: audit a different production URL or run one diagnostic pair
bun run audit:lighthouse --url=https://oliverbarbosa.com/ --runs=1
```

The default runs three standard mobile audits and three standard desktop audits,
each with a fresh Chrome profile. It saves HTML/JSON reports and `summary.json`
under `output/lighthouse/`, and fails if any of the four category scores is below
100. Run against a completed production build with other heavy work stopped;
the script keeps Lighthouse's standard throttling and scoring.

## Content Map

- `content/site.ts`: identity, welcome/about copy, capabilities, contact details, and metadata.
- `content/projects.ts`: the four engineering projects, What/How/Result sections, images, and legends.
- `public/assets/`: the original 38 portfolio images, copied without changes from `v1/public/assets/`.
- `components/windows/`: welcome, about/contact, project content, and image viewer.
- `components/cad/`, `content/cad.ts`: CAD viewer and desktop document definition.
- `components/desktop/`: window state, placement, dragging, resizing, and icon layout.
- `components/chrome/`, `components/sky/`, `app/globals.css`: desktop appearance.
- `app/`: page composition and metadata routes, including personal JSON-LD, sitemap, robots, and `llms.txt`.
- `v1/`: archived Astro source and assets; excluded from the current app's lint/type checks.

See [CONTEXT.md](CONTEXT.md) for migration details and asset provenance.

## Window Management

Each live window retains its scroll position, application state, and last focused
content control. Minimizing or collapsing preserves content; closing releases it.
The **Window** menu lists all open windows and restores minimized ones. It also
offers **Next/Previous Window**, **Maximize / Restore**, and **Show Desktop**.
Double-click a title bar to maximize or restore. Drag it to move; use the corner
grip to resize. Escape cancels a window/icon drag or desktop selection gesture.

Keyboard: `Alt+Backquote` cycles forward, `Alt+Shift+Backquote` cycles backward,
`Alt+Shift+M` minimizes, and `Alt+Shift+D` shows the desktop. With a title focused,
arrow keys move and Enter/Space maximize or restore. With a resize grip focused,
arrows resize. Shift increases the step. Shortcuts yield to menus, editable fields,
and native modal dialogs. On mobile, the Window menu switches full-screen windows.

`bun run verify:windows` uses installed `agent-browser` (>=0.31.1) and Chrome against
`http://localhost:3000/`; `WINDOW_TEST_URL` selects another running development
server. It saves screenshots and check results to `output/window-server/`.
See [the primitive inventory and architecture decisions](docs/architecture/window-server.md).

## CAD Application

Open `samatha-riley-bridge.glb` on the desktop, or select **Open in CAD** in the
**Samatha Riley Bridge** project window, to inspect the bridge in a movable,
resizable CAD window. Drag to orbit, right-drag (or select Pan) to pan, and scroll/pinch
to zoom. The view cube and Views menu provide standard orientations. Fit (`F`)
restores framing; Grid and Wireframe toggle display modes. Cursor coordinates
use the source drawing's metres and Z-up axes. The DXF button downloads the
original drawing. The window's **Controls** menu lists gestures and shortcuts:
with the model focused, `O` selects Orbit, `P` selects Pan, `F` fits, `+`/`−`
zoom, `G` toggles the grid, and `W` toggles wireframe. Arrow keys pan;
Shift + arrows orbit.

The supplied GLB opens by default with its authored materials, normals and
263,660 triangles. Use **Model format** to switch to the legacy WRL view (55
solids); switching resets the camera. The project window offers both GLB and
original DXF downloads. If GLB loading fails, retry or select **Open WRL version**.

This application is a viewer. It preserves its camera while collapsed or
minimized and releases its WebGL resources when closed. Three.js and the selected
model load only when opened. See [scripts/CAD.md](scripts/CAD.md) for GLB coordinate
normalization and WRL conversion provenance. `bun run verify:cad` runs the Chrome
CAD regressions against a running development server.

## Deployment

`wrangler.jsonc` targets the `oliverbarbosa` Worker, serving `out/` as static assets. The `oliverbarbosa.com` custom domain is managed in the Cloudflare dashboard, so do not add a `routes` entry unless the deployment identity has explicit Workers Routes / Custom Domain write access. Keep `workers_dev: false` so publishing does not expose a separate workers.dev endpoint.

After authenticating with Cloudflare, deploy from the configured account with:

```sh
bun x next build --webpack
bun x wrangler deploy --dry-run
bun x wrangler deploy
```

The Webpack build is intentional: the default Turbopack production build can fail in this local environment while binding its internal port. Cloudflare static assets are limited to 25 MiB per file, so compress large PDFs and GLBs and provide oversized source drawings as ZIP downloads before publishing. No database, server runtime, or application environment variables are required.

Before publishing, check project opening, drag/resize, mobile navigation, every gallery image and legend, keyboard opening and Escape closing, and contact links.

## Changelog

### 2026-12-02

- Cloudflare deployments pin the portfolio Worker account in `wrangler.jsonc`, preserve the dashboard-managed custom domain, build with Webpack, and keep every uploaded asset at or below Cloudflare's 25 MiB limit; these safeguards prevent failed or misdirected production updates.
