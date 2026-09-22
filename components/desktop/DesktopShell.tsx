"use client";

import { lazy, Suspense } from "react";
import type { InitialWindow } from "./WindowServer";

const Desktop = lazy(() => import("./Desktop").then((module) => ({ default: module.Desktop })));

/** Let the prerendered desktop paint independently of its interaction bundle. */
export function DesktopShell({ initialWindow = null }: { initialWindow?: InitialWindow }) {
  return (
    <Suspense fallback={<p role="status" className="p-4 font-pixel">Opening desktop…</p>}>
      <Desktop initialWindow={initialWindow} />
    </Suspense>
  );
}
