export type WindowKind = "welcome" | "about" | "project" | "cad" | "not-found";

export type Point = Readonly<{ x: number; y: number }>;
export type Rect = Readonly<{ x: number; y: number; w: number; h: number }>;
export type Size = Readonly<{ w: number; h: number }>;
export type Viewport = Readonly<{ width: number; height: number }>;

/**
 * Windows opened before hydration (the welcome window) are CSS-centered so
 * static HTML is correct on every viewport with zero layout shift. The first
 * committed gesture/action converts them to absolute rects.
 */
export type Placement =
  | Readonly<{ mode: "centered"; size: Size }>
  | Readonly<{ mode: "rect"; rect: Rect }>;

export type WindowState = Readonly<{
  id: string;
  kind: WindowKind;
  projectId?: string;
  cadId?: string;
  placement: Placement;
  collapsed: boolean;
  minimized: boolean;
  presentation: Readonly<{ mode: "normal" }> | Readonly<{ mode: "maximized"; restore: Placement }>;
}>;

export type DesktopAction = Readonly<
  | { type: "OPEN"; kind: WindowKind; projectId?: string; cadId?: string; size: Size; viewport: Viewport }
  | { type: "CLOSE"; id: string }
  | { type: "CLOSE_ALL" }
  | { type: "FOCUS"; id: string }
  | { type: "FOCUS_DESKTOP" }
  | { type: "CYCLE"; direction: 1 | -1 }
  | { type: "MINIMIZE"; id: string }
  | { type: "SHOW_DESKTOP" }
  | { type: "TOGGLE_MAXIMIZE"; id: string; viewport: Viewport }
  | { type: "SET_RECT"; id: string; rect: Rect; viewport: Viewport }
  | { type: "TOGGLE_COLLAPSE"; id: string }
  | { type: "CLEAN_UP"; viewport: Viewport }
  | { type: "CLAMP_ALL"; viewport: Viewport }>;

export type DesktopDispatch = (action: DesktopAction) => void;
