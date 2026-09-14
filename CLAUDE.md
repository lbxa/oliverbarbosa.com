# Contributor Notes

@AGENTS.md

This is Oliver Chu Barbosa's engineering portfolio, running on a static Next.js/React desktop adapted from Lattice. Read [CONTEXT.md](CONTEXT.md) for current content ownership and migration provenance, and [README.md](README.md) for commands.

Use Bun. Run `bun run verify:full` for lint, generated Next.js route types, TypeScript, compositor tests, and a production export. Use `bun run preview` to serve the static `out/` directory with Wrangler; `next start` does not support this project's export mode.

The original Astro site is archived in `v1/`. Edit `content/site.ts` and `content/projects.ts` for the active portfolio. Fonts in `app/fonts/` are local and licensed. Keep engineering claims grounded in the archived source or material supplied by the user.

The copied `docs/superpowers/` design documents describe Lattice's compositor history; they are not the current portfolio content specification.
