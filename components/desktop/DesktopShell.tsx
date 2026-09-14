"use client";

import { lazy, Suspense } from "react";

const Desktop = lazy(() => import("./Desktop").then((module) => ({ default: module.Desktop })));

/** Let the prerendered desktop paint independently of its interaction bundle. */
export function DesktopShell({ initialWindow = "welcome" }: { initialWindow?: "welcome" | "not-found" }) {
  return (
    <Suspense fallback={<p role="status" className="p-4 font-pixel">Opening desktop…</p>}>
      <Desktop initialWindow={initialWindow} />
    </Suspense>
  );
}
