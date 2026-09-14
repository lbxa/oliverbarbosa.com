"use client";

import type { KeyboardEventHandler, MouseEventHandler, PointerEventHandler } from "react";

type TitleBarProps = {
  title: string;
  focused: boolean;
  collapsed: boolean;
  maximized: boolean;
  movable: boolean;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onToggleCollapse: () => void;
  onPointerDown?: PointerEventHandler<HTMLElement>;
  onDoubleClick?: MouseEventHandler<HTMLElement>;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
};

const widgetClass =
  "flex size-3.5 shrink-0 items-center justify-center border border-outline " +
  "bg-chrome bevel-out group-active:bevel-in group-active:bg-chrome-dark";

const widgetTargetClass =
  "group flex size-6 shrink-0 items-center justify-center text-chrome-ink " +
  "focus-visible:outline-2 focus-visible:outline-select";

/** 7×7 pixel cross for the close box. */
function CrossGlyph() {
  return (
    <svg viewBox="0 0 7 7" width="7" height="7" shapeRendering="crispEdges" aria-hidden>
      <path
        fill="currentColor"
        d="M0 0h1v1H0zM6 0h1v1H6zM1 1h1v1H1zM5 1h1v1H5zM2 2h1v1H2zM4 2h1v1H4zM3 3h1v1H3zM2 4h1v1H2zM4 4h1v1H4zM1 5h1v1H1zM5 5h1v1H5zM0 6h1v1H0zM6 6h1v1H6z"
      />
    </svg>
  );
}

export function TitleBar({
  title,
  focused,
  collapsed,
  maximized,
  movable,
  onMinimize,
  onToggleMaximize,
  onClose,
  onToggleCollapse,
  onPointerDown,
  onDoubleClick,
  onKeyDown,
}: TitleBarProps) {
  return (
    <header
      onPointerDown={onPointerDown}
      onDoubleClick={(event) => {
        if (!(event.target as HTMLElement).closest("button")) onDoubleClick?.(event);
      }}
      className={`relative flex h-6 shrink-0 touch-none select-none items-center gap-1.5 bg-chrome px-1.5 ${
        focused ? "pinstripes" : ""
      } ${collapsed ? "" : "border-b border-outline"}`}
    >
      <button
        type="button"
        aria-label="Close window"
        onClick={onClose}
        onPointerDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        className={widgetTargetClass}
      >
        <span className={widgetClass}><CrossGlyph /></span>
      </button>
      <button
        type="button"
        aria-label="Minimize window"
        onClick={onMinimize}
        onPointerDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        className={widgetTargetClass}
      >
        <span className={widgetClass}><span className="h-px w-2 bg-chrome-ink" /></span>
      </button>
      <span
        role={movable ? "button" : undefined}
        tabIndex={movable ? 0 : undefined}
        aria-label={movable ? `Move ${title} window (arrow keys, Shift for larger steps)` : undefined}
        title={movable ? "Drag or use arrow keys to move; Enter or double-click to maximize" : undefined}
        onKeyDown={onKeyDown}
        className={`flex h-full min-w-0 flex-1 items-center justify-center bg-chrome px-1 text-center font-pixel text-[13px] focus-visible:outline-2 focus-visible:outline-select ${
          focused ? "text-chrome-ink" : "text-chrome-dim"
        }`}
      >
        <span className="truncate">{title}</span>
      </span>
      <button type="button" aria-label={collapsed ? "Expand window" : "Collapse window"}
        onClick={onToggleCollapse} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}
        className={`${widgetTargetClass} max-sm:hidden`}>
        <span className={widgetClass}><span className="h-1 w-2 border-y border-chrome-ink" /></span>
      </button>
      <button type="button" aria-label={maximized ? "Restore window size" : "Maximize window"}
        onClick={onToggleMaximize} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}
        className={`${widgetTargetClass} max-sm:hidden`}>
        <span className={widgetClass}><span className="size-2 border border-chrome-ink" /></span>
      </button>
    </header>
  );
}
