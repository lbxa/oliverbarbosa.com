"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

type DesktopIconProps = {
  /** Stable id; also the selector the pre-hydration boot stylesheet targets. */
  iconId: string;
  label: string;
  /** Truncate the filename stem on one line while keeping its extension visible. */
  fileLabel?: boolean;
  glyph: ReactNode;
  onOpen: () => void;
  /** Marquee/click selection controlled by the desktop. */
  selected?: boolean;
  /** Registers the root element for marquee hit-testing and drag measurement. */
  iconRef?: (el: HTMLButtonElement | null) => void;
  /** Free-form position once the desktop has been rearranged; see useIconDrag. */
  style?: CSSProperties;
  /** Starts a drag. A completed drag swallows the click, so onOpen won't fire. */
  onPointerDown?: (e: ReactPointerEvent<HTMLElement>) => void;
};

export function DesktopIcon({
  iconId,
  label,
  fileLabel = false,
  glyph,
  onOpen,
  selected = false,
  iconRef,
  style,
  onPointerDown,
}: DesktopIconProps) {
  const [flash, setFlash] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  // Single click, not double: visitors aren't OS users. The 160ms selected
  // flash keeps the desktop feel without the discoverability trap.
  const activate = () => {
    if (timer.current !== null) return;
    setFlash(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setFlash(false);
      onOpen();
    }, 160);
  };

  const highlighted = selected || flash;
  const extensionIndex = fileLabel ? label.lastIndexOf(".") : -1;
  const extension = extensionIndex > 0 ? label.slice(extensionIndex) : "";

  return (
    <button
      type="button"
      ref={iconRef}
      data-icon={iconId}
      aria-label={label}
      title={label}
      onClick={activate}
      onPointerDown={onPointerDown}
      style={style}
      // `select-none` rather than preventDefault on pointerdown: it stops the
      // label being text-selected mid-drag without suppressing focus or
      // risking the click that a plain tap depends on.
      // Fixed `h-20`, not auto: useIconDrag measures ONE icon (measureIcon) and
      // moveIcons applies the dragged icon's size to a whole selection, so
      // every icon has to occupy the same box or clamping misses. Two-line
      // labels and the taller Read Me glyph both broke that assumption —
      // heights ran 62/68/80 — which let a tall icon clamp ~18px below the
      // viewport. 80px is the tallest case: glyph + a two-line clamped label.
      className="group pointer-events-auto flex h-20 w-20 select-none flex-col items-center gap-1 outline-none"
    >
      <span
        data-selected={highlighted || undefined}
        className="rounded-xs p-0.5 data-selected:bg-select/30"
      >
        {glyph}
      </span>
      <span
        data-selected={highlighted || undefined}
        // File stems ellipsize before the extension; project names get two lines.
        // Prevent flex shrinking from clipping the last line inside the icon box.
        className={`max-w-full shrink-0 rounded-xs bg-white/85 px-1 text-center font-pixel text-[12px] leading-4 text-chrome-ink group-focus-visible:outline-2 group-focus-visible:outline-select data-selected:bg-select data-selected:text-white ${fileLabel ? "flex min-w-0" : "line-clamp-2 break-words"}`}
      >
        {fileLabel ? (
          <>
            <span className="min-w-0 truncate">{extension ? label.slice(0, extensionIndex) : label}</span>
            {extension && <span className="shrink-0">{extension}</span>}
          </>
        ) : label}
      </span>
    </button>
  );
}
