import type { Rect, Size, Viewport, WindowKind } from "./types";

export const MENU_BAR_H = 28;
/** Below Tailwind `sm`. Shared so the pre-hydration boot script and
 *  useIsMobile can never disagree about what counts as mobile. */
export const MOBILE_QUERY = "(max-width: 639px)";
export const TITLE_BAR_H = 24;
export const MIN_W = 240;
export const MIN_H = 120;
export const CASCADE_STEP = 24;
export const EDGE_KEEP = 48;

/** Clamp a window rect so its title bar always stays reachable. */
export function clampRect(rect: Rect, vp: Viewport): Rect {
  const area = workAreaRect(vp);
  const w = Math.min(Math.max(rect.w, MIN_W), area.w);
  const h = Math.min(Math.max(rect.h, MIN_H), area.h);
  const keep = Math.min(EDGE_KEEP, w, area.w);
  const x = Math.min(Math.max(rect.x, keep - w), area.w - keep);
  const y = Math.min(Math.max(rect.y, area.y), Math.max(area.y, vp.height - TITLE_BAR_H));
  return { x, y, w, h };
}

export function workAreaRect(vp: Viewport): Rect {
  const y = Math.min(MENU_BAR_H, Math.max(0, vp.height - 1));
  return { x: 0, y, w: Math.max(1, vp.width), h: Math.max(1, vp.height - y) };
}

/** Keep the entire window visible when opening or changing screen size. */
export function containRect(rect: Rect, vp: Viewport): Rect {
  const clamped = clampRect(rect, vp);
  return {
    ...clamped,
    x: Math.max(0, Math.min(clamped.x, vp.width - clamped.w)),
    y: Math.max(workAreaRect(vp).y, Math.min(clamped.y, vp.height - clamped.h)),
  };
}

/** Spawn rect for the nth window: horizontally centered, stepped down-right. */
export function cascadeRect(size: Size, vp: Viewport, index: number): Rect {
  const step = (index % 8) * CASCADE_STEP;
  return containRect(
    {
      x: (vp.width - size.w) / 2 + step,
      y: MENU_BAR_H + Math.max(CASCADE_STEP, (vp.height - MENU_BAR_H - size.h) / 3) + step,
      w: size.w,
      h: size.h,
    },
    vp,
  );
}

export function windowId(kind: WindowKind, resourceId?: string): string {
  return kind === "project" || kind === "cad" ? `${kind}:${resourceId}` : kind;
}

/** Normalize two drag points into a rect (the drag may go in any direction). */
export function dragRect(ax: number, ay: number, bx: number, by: number): Rect {
  return {
    x: Math.min(ax, bx),
    y: Math.min(ay, by),
    w: Math.abs(ax - bx),
    h: Math.abs(ay - by),
  };
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}
