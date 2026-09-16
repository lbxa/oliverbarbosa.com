# Repository Guidelines

## Project Structure

This is Oliver Chu Barbosa's Next.js/React desktop portfolio. `app/` owns page composition and metadata routes; `components/desktop/` owns the compositor; `components/chrome/` owns frames, menus, and icons; `components/windows/` renders portfolio content.

Edit `content/site.ts` for identity, skills, contact, and metadata. Edit `content/projects.ts` for the four engineering projects and their galleries. `components/cad/` owns the Three.js viewer; CAD assets and provenance live in `public/assets/cad/` (conversion: `scripts/CAD.md`). Images live in `public/assets/`; licensed local fonts live in `app/fonts/`. `v1/` preserves the recovered Astro site and is excluded from active lint/type checks. See `CONTEXT.md` for migration provenance.

## Commands

Use Bun 1.3.14 and Node.js >=22.19.0.

- `bun install --frozen-lockfile`: install the pinned dependencies.
- `bun run dev`: start Next.js locally.
- `bun run verify`: ESLint, Next route-type generation, and TypeScript.
- `bun run test`: run Bun compositor, icon-layout, and CAD tests.
- `bun run verify:full`: run verification, tests, and a production build.
- `bun run verify:windows`: run Chrome window regressions against Next dev (requires agent-browser >=0.31.1).
- `bun run verify:cad`: run Chrome GLB/WRL controls, loading, and lifecycle regressions against Next dev.
- `bun run audit:lighthouse`: audit the production preview three times per device profile; require four 100 scores.
- `bun run start`: preview an existing `out/` export with Wrangler.
- `bun run preview`: build and start the static preview.
- `bun run deploy:dry-run`: validate deployment packaging without publishing.
- `bun run deploy`: publish to the configured portfolio Worker.

`output: "export"` produces `out/`; do not use `next start` or commit generated output.
`dev` and `build` generate responsive WebP assets; keep original images and fonts. Lighthouse needs installed Chrome and a running production preview.

## Coding and Verification

Use strict TypeScript, two-space indentation, double quotes, and semicolons. Components use PascalCase filenames; functions use camelCase. Keep stable project IDs and preserve image alt text and optional legends. Use existing desktop components and native browser behavior where practical.

Tests use `*.test.ts`. Browser-check project opening, movement/resizing, mobile layouts, gallery enlargement, Escape dismissal, focus restoration, and contact links. No coverage threshold is configured. Keep engineering claims grounded in the archived portfolio or user-supplied material.

## Commits and Pull Requests

Existing portfolio commits use descriptive imperative subjects. Keep changes focused; PR descriptions should explain behavior, verification, and include screenshots for visual changes. Preserve both the portfolio history and Lattice provenance. Never copy another project's `.git/` directory into this checkout.

For framework/API/CLI questions, resolve the library with Context7 and query current documentation. Also follow the version-specific Next.js instructions below.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
