"use client";

import {
  useRef,
  useLayoutEffect,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { MENU_BAR_H } from "@/components/desktop/geometry";
import { useWindowGestures } from "@/components/desktop/useWindowGestures";
import type { DesktopDispatch, WindowState } from "@/components/desktop/types";
import { TitleBar } from "./TitleBar";

type WindowFrameProps = {
  win: WindowState;
  title: string;
  focused: boolean;
  zIndex: number;
  gesturesEnabled: boolean;
  dispatch: DesktopDispatch;
  children: ReactNode;
};

export function WindowFrame({
  win,
  title,
  focused,
  zIndex,
  gesturesEnabled,
  dispatch,
  children,
}: WindowFrameProps) {
  const nodeRef = useRef<HTMLElement | null>(null);
  const lastContentFocus = useRef<HTMLElement | null>(null);
  const maximized = win.presentation.mode === "maximized";
  const gestures = useWindowGestures({
    id: win.id,
    nodeRef,
    placement: win.placement,
    enabled: gesturesEnabled && !win.minimized && !maximized,
    dispatch,
  });
  // Commands from chrome supersede any uncommitted pointer preview.
  const request: DesktopDispatch = (action) => {
    gestures.cancel?.();
    dispatch(action);
  };

  // Below the 640px breakpoint gestures (and with them the collapse widget)
  // are hidden, so a window collapsed on desktop before the viewport shrank
  // must render expanded — otherwise it's stuck as full-screen empty chrome
  // with no control able to restore it.
  const effectiveCollapsed = win.collapsed && gesturesEnabled;

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!focused || win.minimized || !node) return;
    const current = document.activeElement;
    if (current instanceof HTMLElement && node.contains(current) && current.checkVisibility()) return;
    const previous = lastContentFocus.current;
    const target = previous?.isConnected && previous.checkVisibility() ? previous : node;
    target.focus({ preventScroll: true });
  }, [focused, win.minimized, effectiveCollapsed]);

  // Keyboard resizing from the grip: arrows nudge by 16px (Shift: 64px);
  // the reducer clamps to min sizes and the viewport like any gesture.
  const onGripKeyDown = (e: ReactKeyboardEvent) => {
    const step = e.shiftKey ? 64 : 16;
    const delta = {
      ArrowRight: [step, 0],
      ArrowLeft: [-step, 0],
      ArrowDown: [0, step],
      ArrowUp: [0, -step],
    }[e.key];
    const node = nodeRef.current;
    if (!delta || !node || maximized || !gesturesEnabled) return;
    e.preventDefault();
    const r = node.getBoundingClientRect();
    request({
      type: "SET_RECT",
      id: win.id,
      rect: { x: r.x, y: r.y, w: r.width + delta[0], h: r.height + delta[1] },
      viewport: { width: window.innerWidth, height: window.innerHeight },
    });
  };

  const onTitleKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget || !gesturesEnabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      request({ type: "TOGGLE_MAXIMIZE", id: win.id, viewport: { width: window.innerWidth, height: window.innerHeight } });
      return;
    }
    if (maximized) return;
    const step = e.shiftKey ? 64 : 16;
    const delta = { ArrowRight: [step, 0], ArrowLeft: [-step, 0], ArrowDown: [0, step], ArrowUp: [0, -step] }[e.key];
    const node = nodeRef.current;
    if (!delta || !node) return;
    e.preventDefault();
    const r = node.getBoundingClientRect();
    const size = win.placement.mode === "rect" ? win.placement.rect : win.placement.size;
    request({ type: "SET_RECT", id: win.id,
      rect: { x: r.x + delta[0], y: r.y + delta[1], w: size.w, h: size.h },
      viewport: { width: window.innerWidth, height: window.innerHeight },
    });
  };

  const style: CSSProperties =
    win.placement.mode === "centered"
      ? {
          left: "50%",
          top: `max(42%, ${MENU_BAR_H + win.placement.size.h / 2}px)`,
          width: win.placement.size.w,
          height: effectiveCollapsed ? undefined : win.placement.size.h,
          maxHeight: `calc(100dvh - ${MENU_BAR_H}px)`,
          marginLeft: -win.placement.size.w / 2,
          marginTop: -win.placement.size.h / 2,
          zIndex,
        }
      : {
          transform: `translate3d(${win.placement.rect.x}px, ${win.placement.rect.y}px, 0)`,
          width: win.placement.rect.w,
          height: effectiveCollapsed ? undefined : win.placement.rect.h,
          zIndex,
        };

  return (
    <section
      ref={nodeRef}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      hidden={win.minimized}
      inert={win.minimized || (!gesturesEnabled && !focused)}
      data-window-id={win.id}
      data-active={focused}
      data-minimized={win.minimized}
      data-maximized={maximized}
      style={style}
      onPointerDownCapture={() => dispatch({ type: "FOCUS", id: win.id })}
      onFocusCapture={(event) => {
        if (event.target.closest(".window-body")) lastContentFocus.current = event.target;
        dispatch({ type: "FOCUS", id: win.id });
      }}
      className={`fixed left-0 top-0 flex flex-col rounded-[2px] border border-outline bg-chrome bevel-out ${
        focused
          ? "shadow-[2px_3px_0_rgba(15,25,46,0.35)]"
          : "shadow-[1px_2px_0_rgba(15,25,46,0.2)]"
      } ${win.kind === "not-found"
        ? "max-sm:inset-x-4! max-sm:top-[max(28px,30dvh)]! max-sm:bottom-auto! max-sm:m-0! max-sm:h-auto! max-sm:max-h-[calc(70dvh-16px)]! max-sm:w-auto! max-sm:transform-none!"
        : "max-sm:inset-x-0! max-sm:top-7! max-sm:bottom-0! max-sm:m-0! max-sm:h-auto! max-sm:w-auto! max-sm:transform-none! max-sm:rounded-none"
      }`}
    >
      {/* The window menu hangs off the title bar only, never the body. Real
          desktops do the same, and it leaves the browser's own selection and
          copy menu intact over the window's text. `display: contents` keeps
          the title bar a direct flex child of the frame. */}
      <ContextMenu>
        <ContextMenuTrigger className="contents">
          <TitleBar
            title={title}
            focused={focused}
            collapsed={effectiveCollapsed}
            maximized={maximized}
            movable={gesturesEnabled}
            onMinimize={() => request({ type: "MINIMIZE", id: win.id })}
            onToggleMaximize={() => request({ type: "TOGGLE_MAXIMIZE", id: win.id, viewport: { width: window.innerWidth, height: window.innerHeight } })}
            onClose={() => request({ type: "CLOSE", id: win.id })}
            onToggleCollapse={() => request({ type: "TOGGLE_COLLAPSE", id: win.id })}
            onPointerDown={gestures.onTitlePointerDown}
            onKeyDown={onTitleKeyDown}
            onDoubleClick={
              gesturesEnabled
                ? () => request({ type: "TOGGLE_MAXIMIZE", id: win.id, viewport: { width: window.innerWidth, height: window.innerHeight } })
                : undefined
            }
          />
        </ContextMenuTrigger>
        <ContextMenuContent aria-label={`${title} window actions`}>
          <ContextMenuGroup>
            <ContextMenuItem onClick={() => request({ type: "MINIMIZE", id: win.id })}>
              Minimize
            </ContextMenuItem>
            <ContextMenuItem disabled={!gesturesEnabled} onClick={() => request({ type: "TOGGLE_MAXIMIZE", id: win.id, viewport: { width: window.innerWidth, height: window.innerHeight } })}>
              {maximized ? "Restore Size" : "Maximize"}
            </ContextMenuItem>
            <ContextMenuItem
              disabled={!gesturesEnabled}
              onClick={() => request({ type: "TOGGLE_COLLAPSE", id: win.id })}
            >
              {effectiveCollapsed ? "Expand" : "Collapse"}
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() =>
                request({
                  type: "CLEAN_UP",
                  viewport: { width: window.innerWidth, height: window.innerHeight },
                })
              }
            >
              Clean Up Windows
            </ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuItem onClick={() => request({ type: "CLOSE", id: win.id })}>
              Close Window
            </ContextMenuItem>
            <ContextMenuItem onClick={() => request({ type: "CLOSE_ALL" })}>
              Close All Windows
            </ContextMenuItem>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
      <div hidden={effectiveCollapsed} className="window-body retro-scroll relative min-h-0 flex-1 overflow-y-auto bg-white">
        {children}
      </div>
      {!effectiveCollapsed && gesturesEnabled && !maximized && (
        <button
          type="button"
          aria-label={`Resize ${title} window (arrow keys, Shift for larger steps)`}
          onPointerDown={gestures.onGripPointerDown}
          onKeyDown={onGripKeyDown}
          className="absolute bottom-0 right-0 size-6 cursor-nwse-resize touch-none border-l border-t border-outline bg-chrome bevel-out focus-visible:outline-2 focus-visible:outline-select"
        />
      )}
    </section>
  );
}
