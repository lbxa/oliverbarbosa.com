"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { DesktopIcon } from "@/components/chrome/DesktopIcon";
import { CadGlyph, DocGlyph, FolderGlyph } from "@/components/chrome/glyphs";
import { MenuBar } from "@/components/chrome/MenuBar";
import { WindowFrame } from "@/components/chrome/WindowFrame";
import { Sky } from "@/components/sky/Sky";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { AboutWindow } from "@/components/windows/AboutWindow";
import { NotFoundWindow } from "@/components/windows/NotFoundWindow";
import { WelcomeWindow } from "@/components/windows/WelcomeWindow";
import { WindowContentBoundary } from "@/components/windows/WindowContentBoundary";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { bridgeFile } from "@/content/cad";
import { desktopReducer, initialDesktopState } from "./desktopReducer";
import { useIconDrag } from "./useIconDrag";
import { useMarquee } from "./useMarquee";
import { useIsMobile } from "./useIsMobile";
import { useDesktopFocus } from "./useDesktopFocus";
import type { ReactNode } from "react";
import type { Size, Viewport, WindowKind, WindowState } from "./types";

const CadWindow = dynamic(() => import("@/components/cad/CadWindow"), {
  ssr: false,
  loading: () => <p role="status" className="p-4 font-pixel text-sm">Starting CAD…</p>,
});

const ProjectWindow = dynamic(() => import("@/components/windows/ProjectWindow").then((module) => module.ProjectWindow), {
  loading: () => <p role="status" className="p-4 font-pixel text-sm">Opening project…</p>,
});

/**
 * Wraps an icon in its own context menu.
 *
 * Actions apply to the whole selection when the right-clicked icon belongs to
 * it, and to that icon alone otherwise — the same rule useIconDrag uses to
 * decide what a drag carries, and the one every file manager follows. Acting
 * only on the clicked icon would silently throw away a batch selection the
 * user had just made.
 *
 * Opening the menu on an unselected icon also reduces the selection to it, so
 * the highlight on screen always matches what the menu is about to act on.
 *
 * `display: contents` on the trigger is load-bearing: the icon button must stay
 * the direct flex child of the icon column, and it is also the element that
 * carries `data-icon` and gets pinned by useIconDrag. A trigger with a real box
 * would sit between them and break both the layout and the drag.
 */
function IconContextMenu({
  iconId,
  label,
  selected,
  onSelectOnly,
  onOpenIcons,
  onTidy,
  tidyDisabled,
  children,
}: {
  iconId: string;
  label: string;
  selected: ReadonlySet<string>;
  onSelectOnly: (id: string) => void;
  onOpenIcons: (ids: readonly string[]) => void;
  onTidy: () => void;
  tidyDisabled: boolean;
  children: ReactNode;
}) {
  const targets = selected.has(iconId) ? [...selected] : [iconId];
  const many = targets.length > 1;

  return (
    <ContextMenu
      onOpenChange={(open) => {
        if (open && !selected.has(iconId)) onSelectOnly(iconId);
      }}
    >
      <ContextMenuTrigger className="contents">{children}</ContextMenuTrigger>
      <ContextMenuContent
        aria-label={many ? `${targets.length} selected items` : `${label} actions`}
      >
        <ContextMenuGroup>
          <ContextMenuItem onClick={() => onOpenIcons(targets)}>
            {many ? `Open ${targets.length} Items` : "Open"}
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuItem disabled={tidyDisabled} onClick={onTidy}>
            Tidy Icons
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}

const SIZES: Record<WindowKind, Size> = {
  welcome: { w: 440, h: 500 },
  about: { w: 460, h: 560 },
  project: { w: 480, h: 520 },
  cad: { w: 880, h: 600 },
  "not-found": { w: 360, h: 280 },
};

function viewport(): Viewport {
  return { width: window.innerWidth, height: window.innerHeight };
}

export function Desktop({ initialWindow = "welcome" }: { initialWindow?: "welcome" | "not-found" }) {
  const [state, dispatch] = useReducer(desktopReducer, initialWindow, initialDesktopState);
  const rootRef = useRef<HTMLElement | null>(null);
  const focus = useDesktopFocus(rootRef, state.activeId, dispatch);
  const isMobile = useIsMobile();
  const [iconEls] = useState(() => new Map<string, HTMLButtonElement>());
  const { selected, marqueeRef, onBackgroundPointerDown, selectOnly } =
    useMarquee(!isMobile, iconEls);
  const { positionOf, onIconPointerDown, isArranged, resetLayout } = useIconDrag(
    !isMobile,
    iconEls,
    selected,
  );

  // Keep every window reachable when the browser window changes size.
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() =>
        dispatch({ type: "CLAMP_ALL", viewport: viewport() }),
      );
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  const open = (kind: WindowKind, projectId?: string) => {
    focus.rememberLauncher();
    dispatch({
      type: "OPEN",
      kind,
      projectId,
      size:
        kind === "project"
          ? (projects.find((p) => p.id === projectId)?.windowSize ?? SIZES.project)
          : SIZES[kind],
      viewport: viewport(),
    });
  };

  const focusedId = state.activeId;

  const openIcon = (id: string) => {
    if (id === "welcome") open("welcome");
    else if (id === bridgeFile.id) open("cad");
    else open("project", id);
  };

  /**
   * Each OPEN is a separate dispatch, so the reducer sees the growing window
   * count and cascades the new windows apart instead of stacking them.
   */
  const openIcons = (ids: readonly string[]) => ids.forEach(openIcon);

  const openWelcome = () => {
    selectOnly("welcome");
    open("welcome");
  };

  const registerIcon = (id: string) => (el: HTMLButtonElement | null) => {
    if (el) iconEls.set(id, el);
    else iconEls.delete(id);
  };

  return (
    <main
      ref={rootRef}
      tabIndex={-1}
      className="fixed inset-0 overflow-hidden"
      data-wallpaper-covered={Object.values(state.windows).some((win) => !win.minimized && win.kind !== "not-found") || undefined}
      onPointerDown={onBackgroundPointerDown}
      onFocusCapture={(event) => {
        if (event.target.closest("[data-icon]")) dispatch({ type: "FOCUS_DESKTOP" });
      }}
    >
      <h1 className="sr-only">{initialWindow === "not-found" ? "404 — Page not found" : site.name}</h1>
      {/* The trigger wraps only the backdrop, not the whole desktop. Windows
          and icons paint above it and are not descendants, so right-clicking
          window text still gets the browser's own copy/paste menu — taking
          that away to show a desktop menu would be hostile. */}
      <ContextMenu>
        <ContextMenuTrigger className="fixed inset-0" onPointerDown={() => {
          dispatch({ type: "FOCUS_DESKTOP" });
          rootRef.current?.focus({ preventScroll: true });
        }}>
          <Sky />
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Desktop actions">
          <ContextMenuGroup>
            <ContextMenuItem
              disabled={state.order.length === 0}
              onClick={() => dispatch({ type: "CLEAN_UP", viewport: viewport() })}
            >
              Clean Up Windows
            </ContextMenuItem>
            <ContextMenuItem disabled={!isArranged} onClick={resetLayout}>
              Tidy Icons
            </ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuItem
              disabled={state.order.length === 0}
              onClick={() => dispatch({ type: "CLOSE_ALL" })}
            >
              Close All Windows
            </ContextMenuItem>
            <ContextMenuItem onClick={() => open("about")}>
              About this site…
            </ContextMenuItem>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
      <MenuBar
        siteName={site.shortName}
        hasWindows={state.order.length > 0}
        activeId={focusedId}
        windows={Object.values(state.windows).map((win) => ({ id: win.id, title: titleOf(win), minimized: win.minimized }))}
        onActivate={(id) => dispatch({ type: "FOCUS", id })}
        onMinimize={() => { if (focusedId) dispatch({ type: "MINIMIZE", id: focusedId }); }}
        onToggleMaximize={() => { if (focusedId) dispatch({ type: "TOGGLE_MAXIMIZE", id: focusedId, viewport: viewport() }); }}
        onCycle={(direction) => dispatch({ type: "CYCLE", direction })}
        onShowDesktop={() => dispatch({ type: "SHOW_DESKTOP" })}
        onAbout={() => open("about")}
        onCloseTop={() => {
          if (focusedId) dispatch({ type: "CLOSE", id: focusedId });
        }}
        onCloseAll={() => dispatch({ type: "CLOSE_ALL" })}
        onCleanUp={() => dispatch({ type: "CLEAN_UP", viewport: viewport() })}
      />
      {/* Icons are `position: fixed` once dragged (see useIconDrag), so they
          escape this box entirely; `pointer-events-none` keeps the now-empty
          container from intercepting marquee drags on the bare desktop. */}
      {/* `flex-wrap-reverse` + `content-start` so the rail fills the rightmost
          column first and spills into further columns leftward, the way a real
          desktop does. Plain `flex-wrap` also fits everything, but puts the
          first icon in the *left* column and the last against the edge, which
          reads as scrambled. The column is a fixed box
          (top-10 → bottom-3) inside an `overflow-hidden` desktop, so without
          wrapping the trailing icons are simply unreachable: seven icons at
          80px plus gaps need ~660px of viewport, which a landscape phone or a
          1024×600 panel does not have. */}
      <div className="pointer-events-none absolute bottom-3 right-3 top-10 flex flex-col flex-wrap-reverse content-start items-center gap-4 max-sm:relative max-sm:mt-10 max-sm:grid max-sm:grid-cols-3 max-sm:justify-items-center max-sm:px-4">
        {projects.map((project) => {
          const openProject = () => {
            selectOnly(project.id);
            open("project", project.id);
          };
          return (
            <IconContextMenu
              key={project.id}
              iconId={project.id}
              label={project.shortTitle}
              selected={selected}
              onSelectOnly={selectOnly}
              onOpenIcons={openIcons}
              onTidy={resetLayout}
              tidyDisabled={!isArranged}
            >
              <DesktopIcon
                iconId={project.id}
                label={project.shortTitle}
                glyph={<FolderGlyph />}
                selected={selected.has(project.id)}
                iconRef={registerIcon(project.id)}
                style={positionOf(project.id)}
                onPointerDown={onIconPointerDown(project.id)}
                onOpen={openProject}
              />
            </IconContextMenu>
          );
        })}
        <IconContextMenu
          iconId={bridgeFile.id}
          label={bridgeFile.name}
          selected={selected}
          onSelectOnly={selectOnly}
          onOpenIcons={openIcons}
          onTidy={resetLayout}
          tidyDisabled={!isArranged}
        >
          <DesktopIcon
            iconId={bridgeFile.id}
            label={bridgeFile.name}
            fileLabel
            glyph={<CadGlyph />}
            selected={selected.has(bridgeFile.id)}
            iconRef={registerIcon(bridgeFile.id)}
            style={positionOf(bridgeFile.id)}
            onPointerDown={onIconPointerDown(bridgeFile.id)}
            onOpen={() => { selectOnly(bridgeFile.id); open("cad"); }}
          />
        </IconContextMenu>
        <IconContextMenu
          iconId="welcome"
          label={site.welcome.title}
          selected={selected}
          onSelectOnly={selectOnly}
          onOpenIcons={openIcons}
          onTidy={resetLayout}
          tidyDisabled={!isArranged}
        >
          <DesktopIcon
            iconId="welcome"
            label={site.welcome.title}
            glyph={<DocGlyph />}
            selected={selected.has("welcome")}
            iconRef={registerIcon("welcome")}
            style={positionOf("welcome")}
            onPointerDown={onIconPointerDown("welcome")}
            onOpen={openWelcome}
          />
        </IconContextMenu>
      </div>
      {/* Rubber-band rectangle: painted above icons (DOM order), below
          windows (their explicit z-index); driven by useMarquee. */}
      <div
        ref={marqueeRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 hidden border border-select bg-select/20"
      />
      {/* Mount order is stable. Moving existing DOM frames on activation resets
          browser-owned scroll and selection even when their React keys survive. */}
      {Object.values(state.windows).map((win) => {
        const id = win.id;
        return (
          <WindowFrame
            key={id}
            win={win}
            title={titleOf(win)}
            focused={id === focusedId}
            zIndex={10 + state.order.indexOf(id)}
            gesturesEnabled={!isMobile}
            dispatch={dispatch}
          >
            <WindowContentBoundary>
              {contentOf(win, open)}
            </WindowContentBoundary>
          </WindowFrame>
        );
      })}
    </main>
  );
}

function titleOf(win: WindowState): string {
  if (win.kind === "not-found") return "404 — Page not found";
  if (win.kind === "welcome") return site.welcome.title;
  if (win.kind === "about") return site.about.title;
  if (win.kind === "cad") return bridgeFile.title;
  return projects.find((p) => p.id === win.projectId)?.shortTitle ?? "Untitled";
}

function contentOf(
  win: WindowState,
  open: (kind: WindowKind, projectId?: string) => void,
) {
  if (win.kind === "not-found") return <NotFoundWindow />;
  if (win.kind === "welcome") {
    return (
      <WelcomeWindow
        onBrowse={() => open("project", projects[0].id)}
        onAbout={() => open("about")}
      />
    );
  }
  if (win.kind === "about") return <AboutWindow />;
  if (win.kind === "cad") return <CadWindow />;
  const project = projects.find((p) => p.id === win.projectId);
  return project ? (
    <ProjectWindow
      project={project}
      onOpenCad={project.id === bridgeFile.projectId ? () => open("cad") : undefined}
    />
  ) : null;
}
