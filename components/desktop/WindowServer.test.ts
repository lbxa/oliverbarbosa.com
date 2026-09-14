import { describe, expect, test } from "bun:test";
import { WindowServer } from "./WindowServer";
import { workAreaRect } from "./geometry";
import type { DesktopAction } from "./types";

const viewport = { width: 1280, height: 800 };
const open = (id: string) => ({ type: "OPEN", kind: "project", projectId: id, size: { w: 500, h: 400 }, viewport } satisfies DesktopAction);
const threeWindows = () => WindowServer.start().dispatch(open("one")).dispatch(open("two"));

describe("window server invariants", () => {
  test("activation changes stacking without changing mount order or content snapshots", () => {
    const before = threeWindows();
    const after = before.dispatch({ type: "FOCUS", id: "welcome" });
    expect(Object.keys(after.windows)).toEqual(Object.keys(before.windows));
    expect(after.windows).toBe(before.windows);
    expect(after.order).toEqual(["project:one", "project:two", "welcome"]);
    expect(before.activeId).toBe("project:two");
  });

  test("minimization retains identity and placement, activates the next visible frame, and reopens once", () => {
    const before = threeWindows();
    const minimized = before.dispatch({ type: "MINIMIZE", id: "project:two" });
    expect(minimized.activeId).toBe("project:one");
    expect(minimized.windows["project:two"].minimized).toBe(true);
    expect(minimized.windows["project:two"].placement).toBe(before.windows["project:two"].placement);
    const restored = minimized.dispatch(open("two"));
    expect(Object.keys(restored.windows)).toHaveLength(3);
    expect(restored.windows["project:two"].minimized).toBe(false);
    expect(restored.activeId).toBe("project:two");
    expect(before.windows["project:two"].minimized).toBe(false);
  });

  test("closing an inactive frame leaves the active window alone", () => {
    const before = threeWindows();
    expect(before.dispatch({ type: "CLOSE", id: "welcome" }).activeId).toBe(before.activeId);
  });

  test("closing or minimizing the last visible frame returns to the desktop", () => {
    for (const type of ["CLOSE", "MINIMIZE"] as const) {
      const state = WindowServer.start().dispatch({ type, id: "welcome" });
      expect(state.activeId).toBeNull();
    }
  });

  test("Show Desktop retains all content and activation restores just the requested window", () => {
    const before = threeWindows();
    const hidden = before.dispatch({ type: "SHOW_DESKTOP" });
    expect(hidden.activeId).toBeNull();
    expect(Object.values(hidden.windows).every((win) => win.minimized)).toBe(true);
    const restored = hidden.dispatch({ type: "FOCUS", id: "project:one" });
    expect(restored.activeId).toBe("project:one");
    expect(restored.windows["project:two"].minimized).toBe(true);
    expect(restored.windows["project:one"].placement).toBe(before.windows["project:one"].placement);
  });

  test("cycling visits all visible windows, skips minimized ones and wraps in both directions", () => {
    let state = threeWindows();
    const visited = [];
    for (let i = 0; i < 4; i++) {
      state = state.dispatch({ type: "CYCLE", direction: 1 });
      visited.push(state.activeId);
    }
    expect(visited).toEqual(["welcome", "project:one", "project:two", "welcome"]);
    state = state.dispatch({ type: "MINIMIZE", id: "project:two" });
    expect(state.dispatch({ type: "CYCLE", direction: -1 }).activeId).toBe("project:one");
    expect(state.dispatch({ type: "SHOW_DESKTOP" }).dispatch({ type: "CYCLE", direction: 1 }).activeId).toBeNull();
  });

  test("desktop focus does not hide or destroy the stack", () => {
    const state = threeWindows();
    const desktop = state.dispatch({ type: "FOCUS_DESKTOP" });
    expect(desktop.windows).toBe(state.windows);
    expect(desktop.order).toBe(state.order);
    expect(desktop.activeId).toBeNull();
    expect(desktop.dispatch({ type: "CYCLE", direction: 1 }).activeId).toBe("welcome");
  });

  test("maximize fills the work area and restores the exact original placement", () => {
    const state = threeWindows();
    const action = { type: "TOGGLE_MAXIMIZE", id: "project:two", viewport } as const;
    const maximized = state.dispatch(action);
    expect(maximized.windows["project:two"].placement).toEqual({ mode: "rect", rect: workAreaRect(viewport) });
    expect(maximized.dispatch(action).windows["project:two"].placement).toEqual(state.windows["project:two"].placement);
    expect(maximized.dispatch({ type: "SET_RECT", id: "project:two", rect: { x: 0, y: 0, w: 10, h: 10 }, viewport })).toBe(maximized);
  });

  test("minimize and viewport changes preserve the maximize restore point", () => {
    const state = threeWindows();
    const small = { width: 640, height: 360 };
    const changed = state.dispatch({ type: "TOGGLE_MAXIMIZE", id: "project:two", viewport })
      .dispatch({ type: "MINIMIZE", id: "project:two" })
      .dispatch({ type: "CLAMP_ALL", viewport: small })
      .dispatch({ type: "FOCUS", id: "project:two" });
    expect(changed.windows["project:two"].placement).toEqual({ mode: "rect", rect: workAreaRect(small) });
    const restored = changed.dispatch({ type: "TOGGLE_MAXIMIZE", id: "project:two", viewport: small });
    const placement = restored.windows["project:two"].placement;
    expect(placement.mode).toBe("rect");
    if (placement.mode === "rect") {
      expect(placement.rect.x + placement.rect.w).toBeLessThanOrEqual(small.width);
      expect(placement.rect.y + placement.rect.h).toBeLessThanOrEqual(small.height);
    }
  });

  test("clean up does not reorder mounts and uses normal dimensions for maximized windows", () => {
    const state = threeWindows().dispatch({ type: "FOCUS", id: "welcome" })
      .dispatch({ type: "TOGGLE_MAXIMIZE", id: "project:one", viewport });
    const next = state.dispatch({ type: "CLEAN_UP", viewport });
    expect(Object.keys(next.windows)).toEqual(Object.keys(state.windows));
    const placement = next.windows["project:one"].placement;
    expect(placement.mode === "rect" && placement.rect.w).toBe(500);
  });

  test("unknown IDs, missing document IDs and nonfinite browser geometry are harmless", () => {
    const state = WindowServer.start();
    for (const action of [
      { type: "OPEN", kind: "project", size: { w: 10, h: 10 }, viewport },
      { type: "OPEN", kind: "about", size: { w: NaN, h: 100 }, viewport },
      { type: "CLOSE", id: "missing" },
      { type: "MINIMIZE", id: "missing" },
      { type: "TOGGLE_MAXIMIZE", id: "missing", viewport },
      { type: "CLAMP_ALL", viewport: { width: Infinity, height: 100 } },
      { type: "SET_RECT", id: "welcome", rect: { x: NaN, y: 0, w: 100, h: 100 }, viewport },
    ] satisfies DesktopAction[]) expect(state.dispatch(action)).toBe(state);
  });

  test("very short viewports still have finite positive window geometry", () => {
    const state = WindowServer.start().dispatch({ ...open("small"), viewport: { width: 20, height: 10 } });
    const placement = state.windows["project:small"].placement;
    if (placement.mode !== "rect") throw new Error("Expected a placed window");
    expect(placement.rect.w).toBeGreaterThan(0);
    expect(placement.rect.h).toBeGreaterThan(0);
    expect(placement.rect.y).toBeGreaterThanOrEqual(0);
    expect(placement.rect.y + placement.rect.h).toBeLessThanOrEqual(10);
  });

  test("mixed commands preserve uniqueness, immutable history and visible activation", () => {
    let state = threeWindows();
    const commands: DesktopAction[] = [
      open("one"), { type: "MINIMIZE", id: "welcome" },
      { type: "CYCLE", direction: -1 }, { type: "TOGGLE_COLLAPSE", id: "project:one" },
      { type: "CLEAN_UP", viewport }, { type: "TOGGLE_MAXIMIZE", id: "project:two", viewport },
      { type: "SHOW_DESKTOP" }, open("two"), { type: "FOCUS_DESKTOP" },
      { type: "CLOSE", id: "project:one" }, { type: "CLAMP_ALL", viewport: { width: 390, height: 844 } },
    ];
    for (let n = 0; n < 100; n++) {
      const before = JSON.stringify(state);
      const next = state.dispatch(commands[(n * 7) % commands.length]);
      expect(JSON.stringify(state)).toBe(before);
      expect(new Set(next.order).size).toBe(next.order.length);
      expect([...next.order].sort()).toEqual(Object.keys(next.windows).sort());
      if (next.activeId) {
        expect(next.windows[next.activeId].minimized).toBe(false);
        expect(next.activeId === next.order.findLast((id) => !next.windows[id].minimized)).toBe(true);
      }
      state = next;
    }
  });
});
