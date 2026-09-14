"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { DesktopDispatch } from "./types";

/** Browser adapter: domain activation and actual keyboard focus must agree. */
export function useDesktopFocus(
  root: RefObject<HTMLElement | null>,
  activeId: string | null,
  dispatch: DesktopDispatch,
) {
  const launcher = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    if (activeId !== null || !root.current || document.querySelector("dialog:modal")) return;
    const current = document.activeElement;
    // A menu or icon already has useful focus. Only recover focus abandoned by
    // a closed/hidden frame, or deliberately sent back to the desktop.
    if (current instanceof HTMLElement && current !== document.body &&
      !current.closest("[data-window-id]") && current.checkVisibility()) return;
    const target = launcher.current;
    (target?.isConnected && target.checkVisibility() ? target : root.current).focus({ preventScroll: true });
  }, [activeId, root]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || !event.altKey || event.ctrlKey || event.metaKey) return;
      if (!root.current?.contains(document.activeElement)) return;
      if (document.querySelector('dialog:modal, [role="menu"]')) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.code === "Backquote") {
        event.preventDefault();
        dispatch({ type: "CYCLE", direction: event.shiftKey ? -1 : 1 });
      } else if (event.shiftKey && event.code === "KeyD") {
        event.preventDefault();
        dispatch({ type: "SHOW_DESKTOP" });
      } else if (event.shiftKey && event.code === "KeyM" && activeId) {
        event.preventDefault();
        dispatch({ type: "MINIMIZE", id: activeId });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [activeId, dispatch, root]);

  return {
    rememberLauncher() {
      const current = document.activeElement;
      if (current instanceof HTMLElement && !current.closest("[data-window-id]")) launcher.current = current;
    },
  };
}
