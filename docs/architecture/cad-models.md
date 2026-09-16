# CAD model formats and resource lifetime

## ADR 003: preserve authored GLB appearance, retain the WRL view

Status: accepted, 2026-09-16. Owner: repository maintainers.

Problem: the tessellated DXF/WRL view loses appearance and detail present in the
client-supplied GLB. Both representations belong to the same bridge document.

The CAD directory remains a supporting context. Desktop owns window lifetime and
the stable `bridge-cad` ID; content owns the asset definitions. `CadWindow` owns
format selection and immutable loading/ready/error presentation. `CadViewport`
owns camera, input, rendering and window-size effects. A `CadModel` resource owner
uses private construction and `load`/`parse` factories to translate Three.js loader
output, validate geometry, preserve materials, toggle wireframe and dispose GPU
resources. It does not own desktop state, editing, conversion or persistence.

The GLB is the default, with an explicit WRL selector and error recovery action.
Switching representation creates a fresh viewer; activation/minimization retain
the current viewer. Closing or switching aborts fetch; parsing that finishes after
cancellation releases its resources without publishing ready state. Retries are
explicit, idempotent reads of local public assets. No events, transactions,
authorization, tenants, uploaded documents or durable schema are introduced.

The supplied GLB has five mesh primitives, five materials and 263,660 triangles,
including its small `Cube` node. Preserve all nodes, normals and authored PBR
materials. Do not force flat shading, recolor, weld or decimate the GLB. Retain the
existing blue solid/edge treatment only for WRL. Loader input must match its format
and produce finite, nonempty geometry with positive extent. Three.js owns binary,
JSON and VRML parsing; no parallel parser or new schema dependency is warranted.

The GLB's world coordinates are Z-up and 100 times the DXF metre dimensions.
Configure this asset explicitly: uniform scale 0.01 and X rotation −π/2 into the
viewer's Y-up world. This preserves child transforms and the existing inverse XYZ
readout. Do not assume all GLBs need this correction. The WRL already uses metres
and Y-up. Original asset bytes remain unchanged. Bounds and material regression
tests prove the translation, including the export's extra cube.

`content/cad.ts` imports only the CAD source type; the CAD resource adapter never
imports content, React or desktop. Three.js mutable objects stay inside the
rendering adapter, an explicit exception to immutable domain snapshots required
by the external GPU API. Source definitions and ready-state statistics are
readonly. Dispose shared geometry/material/texture resources once, including
ImageBitmaps and resources in additional GLTF scenes. Camera/display changes
render on demand. The existing dynamic CAD import keeps GLB parsing off startup.

Rejected: silently falling back to WRL (conceals reduced detail), recoloring GLB
like WRL, modifying the client file, inferring units from arbitrary bounds, and
adding a second application/window server for another representation. Reconsider
the one-document design when unrelated files, animation, authoring or external
uploads are required; reconsider asset transforms when this export is replaced.

Verification: real asset counts/materials/bounds, invalid input and cancellation,
shared-resource disposal, wireframe round trips; Chrome checks for both formats,
camera interaction, retry/fallback, rapid switching, close/minimize, mobile layout
and lazy loading; strict types, full tests and static production build.

Governing rules: [architecture skill](../../.agents/skills/anti-slop-code-architecture/SKILL.md),
“Mandatory Architecture Contract”, “Object Cohesion And Parsing Gate” and
“Consistency and Effects Gate”. As in ADR 001, the referenced manifesto, context
map and hardening documents are absent; this contract follows the existing
single-package boundaries without inventing canonical policy.

## Verification record

- `bun run verify:full`: lint, strict types, 69 tests and static export pass.
- `bun run verify:cad`: 21 Chrome checks pass; `bun run verify:windows`: 32 pass.
- Chrome renders the production GLB through Wrangler. Its response is HTTP 200,
  `model/gltf-binary`, 7,284,520 bytes, with the unchanged source SHA-256.
- Next.js reports no compilation or runtime errors. No new package dependency.
- Generated screenshots and browser results: `output/cad/` (ignored).

Verification covers Chrome and the supplied static models. It does not claim
support for CAD editing, animated GLTF documents or arbitrary uploaded assets.
