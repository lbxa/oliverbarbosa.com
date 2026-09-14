# Window server: architecture contract and primitive inventory

Status: implemented, 2026-09-14.

## ADR 001: window lifetime is independent of stacking

Problem: switching between project windows resets scroll. Chrome reproduction:
Light Rail Yard scrollTop 220 → 0 when React moves the existing frame to the
end of the DOM. Its node identity survives; its browser-owned scroll does not.
Collapsing also unmounts most applications.

Decision: mount frames in opening order; use a separate bottom-to-top stack for
CSS z-index. Keep content mounted while collapsed or minimized. Closing ends a
window's lifetime. Browser DOM owns scroll, selection, and uncontrolled inputs;
applications own their internal state. Do not duplicate these in reducer state.

The desktop is a supporting bounded context. `DesktopState` is its immutable
aggregate snapshot; its transition owner decides lifetime, activation, geometry,
and visibility. Chrome is its browser adapter. Portfolio and CAD supply content
and request opening through the composition root; they do not manage stacking.
Geometry calculations remain pure. React dispatch is the command boundary.

Invariants: one instance per window ID; stacking is a permutation of live IDs;
activation never changes mount order or application identity; visibility is not
destruction. Prove transitions with Bun tests and scroll/content preservation
with real Chrome interaction. Keep imports inward (chrome → desktop contracts;
domain never imports React, DOM, content, or chrome).

This is local, in-memory state: one ordered reducer transition per command, no
remote effects, retries, tenants, durable schema, or migration. Reload starts a
fresh desktop. Browser dimensions and pointer input are explicit adapter inputs.
Static project IDs and application sizes are trusted local configuration.

Rejected: storing every scroll event in global state (duplicates browser state
and misses selection/CAD state), or remounting applications on activation.
Revisit if virtualization or reload/session restoration becomes a requirement.

Governing rules: [anti-slop architecture skill](../../.agents/skills/anti-slop-code-architecture/SKILL.md),
“Mandatory Architecture Contract”, “Non-Negotiable DDD Rules”, “Pattern Gate”,
and “Consistency and Effects Gate”. The skill's referenced manifesto, hardening,
monorepo, and context-map documents are absent from this repository. This ADR
records the applicable contract without inventing missing canonical policy.

## Research basis

[EWMH §3.2](https://specifications.freedesktop.org/wm/latest-single/)
distinguishes initial mapping order from stacking order. Its window-management
model also covers activation, visibility, geometry, and recovery of hidden windows.
[React state preservation](https://react.dev/learn/preserving-and-resetting-state)
explains why component lifetime must remain stable.

## Essential primitive inventory

This is a browser desktop with trusted, read-only portfolio applications. The
following is the complete baseline for that scope, inferred from the primary
sources below; it is not a claim of compatibility with an operating-system API.

| Primitive | Contract and implementation |
| --- | --- |
| Identity and lifetime | One live frame per document ID; open/activate/close; only close destroys content. |
| Mapping and stacking | Stable mount order, independent z-order; desktop, windows, menus, native modal top layer. |
| Activation and input focus | One active visible window or the desktop; pointer and keyboard activation agree. Remember each window's last focused control. |
| Visibility | Minimize and restore without losing application or scroll state; collapse remains available. |
| Discoverability and switching | Window menu lists all open windows, including minimized ones; next/previous cycle and Show Desktop. |
| Geometry | Move, resize, minimum size, bounded work area below the menu bar, viewport-change containment. |
| Maximize/restore | Fill the work area and retain the previous placement; geometry changes cannot corrupt restore bounds. |
| Gesture ownership | Capture one pointer; coalesce painting; commit on release; cancel on Escape, pointer cancellation, capture loss, blur, resize, or unmount. |
| Keyboard parity | Window menu, window cycling, title-bar arrow movement, resize-grip arrows; modifiers increase movement. Browser shortcuts remain available. |
| View state | DOM retains scroll, selection, focus targets, and local component state independently for every live window. |
| Modal ownership | Existing gallery's native dialog provides top-layer focus containment and Escape/return focus. Global window shortcuts yield to modal dialogs. |
| Transient menus | Existing Base UI context menus provide dismissal and keyboard behavior; title-bar menu controls only that window. |
| Application isolation | Existing error boundary per window; CAD owns loading, errors, GPU resources, and disposal; lazy loading remains. |
| Resource lifecycle | Hidden frames cannot receive input; CAD remains mounted, renders on demand, and disposes on close. Gesture listeners/frames always clean up. |
| Content and file opening | Existing typed window kinds, stable document IDs and DXF association; native copy, selection, links and downloads. |
| Accessibility and adaptation | Named nonmodal windows, visible focus, accessible controls, desktop/window keyboard escape, mobile full-screen presentation and switching. |

[EWMH](https://specifications.freedesktop.org/wm/latest-single/) covers mapping,
stacking, activation, shading, minimization, task lists and work-area restoration.
[Microsoft Window Features](https://learn.microsoft.com/en-us/windows/win32/winmsg/window-features)
describes window identity, ownership, placement, visibility and activation.
[WAI keyboard guidance](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)
requires predictable, visible focus and reachable controls.
[WAI modal dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
defines modal focus containment and restoration.
[Pointer Events](https://www.w3.org/TR/pointerevents4/)
defines capture, cancellation and lost capture. These sources establish duties;
the specific browser shortcuts and single-document policy here are product choices.

Virtual workspaces, always-on-top, snapping/tiling, multiple monitors, process
scheduling, interprocess messaging, a writable filesystem, unsaved-edit prompts,
clipboard replacement and reload/session persistence are extensions, not required
primitives for this read-only portfolio. Native browser security, text editing and
downloads remain their own boundaries. Reconsider these when an application
needs them; don't introduce unused services or fake persistence guarantees.

## ADR 002: immutable window server, native application state

`WindowServer` owns immutable live windows, stack and active ID. Its private
constructor and `start` factory establish valid state; `dispatch` returns a new
aggregate. The existing reducer becomes React's small command adapter. A minimized
window is never active; close/minimize choose the next visible window; activation
raises and restores; keyboard cycling follows stable opening order so three or
more windows do not oscillate between the two most recent. Maximized presentation
retains a normal-placement restore point. Shade and minimization do not rewrite it.

`types.ts` publishes readonly commands/value types. `geometry.ts` owns numeric
constraints, with invalid/nonfinite input rejected at the command boundary.
`WindowFrame` projects state and owns DOM focus memory; a desktop focus adapter
handles focus return after close/minimize and shortcut routing. `useWindowGestures`
owns one cancelable browser gesture, its capture/listeners and rAF. Apps consume
only opening callbacks, never the aggregate. No persistence or cross-context domain
events are needed. Browser handlers translate raw input into explicit commands.

Icon dragging and marquee selection own their separate preview and commit state.
They obey the same cancellation contract: rollback on Escape, pointer cancellation,
capture loss, blur, resize, or unmount. Cancelled icon movement never writes storage
and suppresses the following click. Marquee Escape does not consume a modal/app's
Escape event or clear an unrelated application's selection.

SOLID: separate domain policy from rendering and browser effects (SRP/DIP); new
content plugs into the composition root (OCP); every window obeys the same lifecycle
contract (LSP); apps receive opening callbacks, chrome receives commands, geometry
receives numbers (ISP). No generic event bus, repository or service locator.

Concurrency is one synchronous reducer transition; gestures use transient preview
pixels, then one commit. Cancellation restores the pre-gesture inline style and
commits nothing. Resize cancels a gesture before containment. Hidden content stays
mounted; native `hidden`/inert prevent accidental input. Rendering remains lazy and
no document/Three.js data is serialized. No untrusted persisted schema is added.

Rejected: storing DOM focus/scroll in the domain, imperative mutable global window
registries, separate stores for each title-bar command, and rebuilding native modal
semantics. Tradeoff: hidden apps retain memory until close. The current CAD viewport
renders on demand, so keeping it mounted preserves the camera without an idle loop.
Owner: repository maintainers. Revisit if editable apps, background activity,
untrusted plugins, or durable sessions change these boundaries.

Verification: regression tests for lifecycle, immutable transitions, invalid input,
restore geometry, active/stack invariants and browser input cancellation; Chrome
checks for scroll/node identity, focus restoration, all window states, modal
shortcuts, CAD, mobile switching and desktop recovery. Keep strict TypeScript and
verify that domain imports remain independent of browser/framework modules.

## Verification record

- `bun run verify:full`: lint, strict types, 62 tests, and static production export pass.
- `bun run verify:windows`: 32 Chrome checks pass, including the original scroll
  reproduction, React frame keys, CAD canvas/display state, focus, modal priority,
  mobile switching, and cancellation/superseding commands during gestures.
- Next.js MCP reports no compilation issues or runtime errors. Domain import review
  confirms `WindowServer` → geometry → readonly types, with no React/DOM/content imports.
- Browser results and screenshots: `output/window-server/` (generated, ignored).
  Reproduce with installed agent-browser >=0.31.1 and `bun run dev`.

Chrome proves the current implementation; it does not establish cross-browser
conformance. Session restoration after reload remains outside this contract.
