import { cascadeRect, clampRect, containRect, windowId, workAreaRect } from "./geometry";
import type { DesktopAction, Placement, Size, Viewport, WindowState } from "./types";

export type InitialWindow = "welcome" | "not-found" | null;

/** Immutable owner of live window identity, stacking, activation and placement. */
export class WindowServer {
  private constructor(
    readonly windows: Readonly<Record<string, WindowState>>,
    readonly order: readonly string[],
    readonly activeId: string | null,
  ) {}

  static start(initialWindow: InitialWindow = "welcome"): WindowServer {
    if (initialWindow === null) return new WindowServer({}, [], null);

    const win: WindowState = {
      id: initialWindow,
      kind: initialWindow,
      placement: {
        mode: "centered",
        size: initialWindow === "not-found" ? { w: 360, h: 280 } : { w: 440, h: 500 },
      },
      collapsed: false,
      minimized: false,
      presentation: { mode: "normal" },
    };
    return new WindowServer({ [win.id]: win }, [win.id], win.id);
  }

  dispatch(action: DesktopAction): WindowServer {
    // Geometry arrives from the browser adapter. Invalid measurements must not
    // poison subsequent placement calculations with NaN or negative dimensions.
    if ("viewport" in action && !validViewport(action.viewport)) return this;
    switch (action.type) {
      case "OPEN": {
        if (!validSize(action.size)
          || (action.kind === "project" && !action.projectId?.trim())
          || (action.kind === "cad" && !action.cadId?.trim())) return this;
        const resourceId = action.kind === "project" ? action.projectId : action.cadId;
        const id = windowId(action.kind, resourceId);
        if (this.windows[id]) return this.activate(id, true);
        const win: WindowState = {
          id, kind: action.kind, projectId: action.projectId, cadId: action.cadId,
          placement: { mode: "rect", rect: cascadeRect(action.size, action.viewport, this.order.length) },
          collapsed: false, minimized: false, presentation: { mode: "normal" },
        };
        return new WindowServer({ ...this.windows, [id]: win }, [...this.order, id], id);
      }
      case "CLOSE": {
        if (!this.windows[action.id]) return this;
        const windows = { ...this.windows };
        delete windows[action.id];
        const order = this.order.filter((id) => id !== action.id);
        return new WindowServer(windows, order,
          this.activeId === action.id ? topVisible(windows, order) : this.activeId);
      }
      case "CLOSE_ALL":
        return new WindowServer({}, [], null);
      case "FOCUS":
        return this.activate(action.id);
      case "FOCUS_DESKTOP":
        return this.activeId === null ? this : new WindowServer(this.windows, this.order, null);
      case "CYCLE": {
        const ids = Object.keys(this.windows).filter((id) => !this.windows[id].minimized);
        if (!ids.length) return this;
        const index = this.activeId === null ? (action.direction === 1 ? -1 : 0) : ids.indexOf(this.activeId);
        return this.activate(ids[(index + action.direction + ids.length) % ids.length]);
      }
      case "MINIMIZE": {
        const win = this.windows[action.id];
        if (!win || win.minimized) return this;
        const windows = { ...this.windows, [win.id]: { ...win, minimized: true } };
        return new WindowServer(windows, this.order,
          this.activeId === win.id ? topVisible(windows, this.order) : this.activeId);
      }
      case "SHOW_DESKTOP": {
        const windows = Object.fromEntries(Object.entries(this.windows).map(([id, win]) => [id, { ...win, minimized: true }]));
        return new WindowServer(windows, this.order, null);
      }
      case "SET_RECT": {
        const win = this.windows[action.id];
        if (!win || win.minimized || win.presentation.mode === "maximized" || !Object.values(action.rect).every(Number.isFinite)) return this;
        return this.update({ ...win, placement: { mode: "rect", rect: clampRect(action.rect, action.viewport) } });
      }
      case "TOGGLE_COLLAPSE": {
        const win = this.windows[action.id];
        if (!win || win.minimized) return this;
        return this.update({ ...win, collapsed: !win.collapsed }).activate(win.id);
      }
      case "TOGGLE_MAXIMIZE": {
        const win = this.windows[action.id];
        if (!win) return this;
        return this.update({
          ...win, minimized: false, collapsed: false,
          placement: win.presentation.mode === "maximized"
            ? containedPlacement(win.presentation.restore, action.viewport)
            : { mode: "rect", rect: workAreaRect(action.viewport) },
          presentation: win.presentation.mode === "maximized"
            ? { mode: "normal" }
            : { mode: "maximized", restore: win.placement },
        }).activate(win.id);
      }
      case "CLEAN_UP": {
        const windows = Object.fromEntries(this.order.map((id, index) => {
          const win = this.windows[id];
          const normalPlacement = win.presentation.mode === "maximized" ? win.presentation.restore : win.placement;
          return [id, {
            ...win, presentation: { mode: "normal" },
            placement: { mode: "rect", rect: cascadeRect(sizeOf(normalPlacement), action.viewport, index) },
          } satisfies WindowState];
        }));
        // Preserve opening order even when laying out in stacking order.
        return new WindowServer({ ...this.windows, ...windows }, this.order, this.activeId);
      }
      case "CLAMP_ALL": {
        const windows = Object.fromEntries(Object.values(this.windows).map((win) => {
          if (win.presentation.mode === "maximized") {
            return [win.id, { ...win, placement: { mode: "rect", rect: workAreaRect(action.viewport) } } satisfies WindowState];
          } else if (win.placement.mode === "rect") {
            return [win.id, { ...win, placement: containedPlacement(win.placement, action.viewport) }];
          }
          return [win.id, win];
        }));
        return new WindowServer(windows, this.order, this.activeId);
      }
    }
  }

  private activate(id: string, expand = false): WindowServer {
    const win = this.windows[id];
    if (!win) return this;
    const changed = win.minimized || (expand && win.collapsed);
    if (!changed && this.activeId === id && this.order.at(-1) === id) return this;
    const windows = changed ? { ...this.windows, [id]: { ...win, minimized: false, collapsed: expand ? false : win.collapsed } } : this.windows;
    return new WindowServer(windows, [...this.order.filter((other) => other !== id), id], id);
  }

  private update(win: WindowState): WindowServer {
    return new WindowServer({ ...this.windows, [win.id]: win }, this.order, this.activeId);
  }
}

function topVisible(windows: Readonly<Record<string, WindowState>>, order: readonly string[]): string | null {
  return order.findLast((id) => !windows[id].minimized) ?? null;
}

function sizeOf(placement: Placement): Size {
  return placement.mode === "centered" ? placement.size : { w: placement.rect.w, h: placement.rect.h };
}

function containedPlacement(placement: Placement, viewport: Viewport): Placement {
  return placement.mode === "rect" ? { mode: "rect", rect: containRect(placement.rect, viewport) } : placement;
}

function validSize(size: Size): boolean {
  return Number.isFinite(size.w) && Number.isFinite(size.h) && size.w > 0 && size.h > 0;
}

function validViewport(viewport: Viewport): boolean {
  return Number.isFinite(viewport.width) && Number.isFinite(viewport.height) && viewport.width > 0 && viewport.height > 0;
}
