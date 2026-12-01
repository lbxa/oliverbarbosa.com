"use client";

import { useEffect, useRef, useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { ChevronDown, Hand, Maximize, Orbit, ZoomIn, ZoomOut } from "lucide-react";
import { RetroButton, RetroLink } from "@/components/chrome/RetroButton";
import type { CadFile } from "@/content/cad";
import { CadViewport, type CadStatus } from "./CadViewport";
import type { CadModelFormat } from "./CadModel";
import { viewDirections, type CadPoint, type StandardView } from "./coordinates";

const commands = [
  { label: "Orbit tool", key: "o", shortcut: "O" },
  { label: "Pan tool", key: "p", shortcut: "P" },
  { label: "Fit model", key: "f", shortcut: "F" },
  { label: "Zoom in", key: "+", shortcut: "+" },
  { label: "Zoom out", key: "-", shortcut: "−" },
  { label: "Toggle grid", key: "g", shortcut: "G" },
  { label: "Toggle wireframe", key: "w", shortcut: "W" },
] as const;

export default function CadWindow({ file }: { file: CadFile }) {
  const [revision, setRevision] = useState(0);
  const [format, setFormat] = useState<CadModelFormat>("glb");
  return (
    <CadDocument
      key={`${file.id}:${format}:${revision}`}
      file={file}
      format={format}
      restoreFocus={revision > 0}
      onFormat={(next) => { setFormat(next); setRevision((value) => value + 1); }}
      onRetry={() => setRevision((value) => value + 1)}
    />
  );
}

function CadDocument({ file, format, restoreFocus, onFormat, onRetry }: {
  file: CadFile;
  format: CadModelFormat;
  restoreFocus: boolean;
  onFormat: (format: CadModelFormat) => void;
  onRetry: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const modelPicker = useRef<HTMLSelectElement>(null);
  const viewport = useRef<CadViewport | null>(null);
  const [status, setStatus] = useState<CadStatus>({ kind: "loading" });
  const [mode, setMode] = useState<"orbit" | "pan">("orbit");
  const [grid, setGrid] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [point, setPoint] = useState<CadPoint | null>(null);

  // Synchronize the lifetime of the external WebGL widget with this window.
  useEffect(() => {
    if (!container.current) return;
    if (restoreFocus) modelPicker.current?.focus({ preventScroll: true });
    let scene: CadViewport;
    try {
      scene = new CadViewport(container.current, setStatus, setPoint);
      viewport.current = scene;
      const source = file.models[format];
      if (!source) {
        setStatus({ kind: "error", message: `${format.toUpperCase()} is not available for ${file.name}.` });
        return;
      }
      void scene.load(source);
    } catch (error) {
      console.error("CAD viewer initialization failed", error);
      // This reports an external WebGL failure, not state derived from props.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus({ kind: "error", message: "3D graphics are unavailable in this browser. Try enabling hardware acceleration, or download the DXF." });
      return;
    }
    return () => {
      viewport.current = null;
      scene.dispose();
    };
  }, [file, format, restoreFocus]);

  const ready = status.kind === "ready";
  const switchMode = (next: "orbit" | "pan") => {
    setMode(next);
    viewport.current?.setMode(next);
  };
  const toggleGrid = () => {
    viewport.current?.setGrid(!grid);
    setGrid(!grid);
  };
  const toggleWireframe = () => {
    viewport.current?.setWireframe(!wireframe);
    setWireframe(!wireframe);
  };
  const runCommand = (key: typeof commands[number]["key"]) => {
    switch (key) {
      case "o": switchMode("orbit"); break;
      case "p": switchMode("pan"); break;
      case "f": viewport.current?.fit(); break;
      case "+": viewport.current?.zoom(1.25); break;
      case "-": viewport.current?.zoom(0.8); break;
      case "g": toggleGrid(); break;
      case "w": toggleWireframe(); break;
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-chrome text-chrome-ink">
      <div aria-label="CAD controls" className="flex shrink-0 flex-wrap items-center gap-1 border-b border-outline p-1.5">
        <select
          ref={modelPicker}
          aria-label="Model format"
          value={format}
          onChange={(event) => onFormat(event.target.value === "wrl" ? "wrl" : "glb")}
          className="h-7 max-w-36 border border-outline bg-chrome px-1 font-pixel text-[13px] focus-visible:outline-2 focus-visible:outline-select"
        >
          <option value="glb">GLB · detailed</option>
          {file.models.wrl && <option value="wrl">WRL · legacy</option>}
        </select>
        <Menu.Root>
          <Menu.Trigger render={<RetroButton />}>
            Controls <ChevronDown size={12} className="ml-1" />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner align="start" sideOffset={4} className="z-[1100] outline-none">
              <Menu.Popup className="max-h-(--available-height) w-64 max-w-[calc(100vw-16px)] overflow-y-auto border border-outline bg-chrome py-1 font-pixel text-[13px] text-chrome-ink bevel-out shadow-[2px_3px_0_rgba(15,25,46,0.35)] outline-none">
                <Menu.Group>
                  <Menu.GroupLabel className="px-3 py-2 text-chrome-dim">Shortcuts · model focused</Menu.GroupLabel>
                  {commands.map((command) => (
                    <Menu.Item
                      key={command.key}
                      label={command.label}
                      disabled={!ready}
                      onClick={() => runCommand(command.key)}
                      className="flex cursor-default items-center justify-between gap-6 px-3 py-1.5 outline-none data-highlighted:bg-select data-highlighted:text-white data-disabled:text-chrome-dim"
                    >
                      {command.label}<kbd className="font-mono text-xs">{command.shortcut}</kbd>
                    </Menu.Item>
                  ))}
                </Menu.Group>
                <Menu.Separator className="my-1 border-t border-outline/25" />
                <div className="px-3 py-2 text-xs leading-relaxed">
                  <p className="mb-2 text-chrome-dim">Navigation</p>
                  <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1">
                    <dt>Drag / one finger</dt><dd>{mode === "orbit" ? "Orbit" : "Pan"}</dd>
                    <dt>Right-drag</dt><dd>Pan</dd>
                    <dt>Scroll / pinch</dt><dd>Zoom</dd>
                    <dt>Arrow keys</dt><dd>Pan</dd>
                    <dt>Shift + arrows</dt><dd>Orbit</dd>
                  </dl>
                </div>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
        <RetroButton disabled={!ready} aria-pressed={mode === "orbit"} onClick={() => switchMode("orbit")} title="Orbit tool (O)">
          <Orbit size={14} className="mr-1" /> Orbit
        </RetroButton>
        <RetroButton disabled={!ready} aria-pressed={mode === "pan"} onClick={() => switchMode("pan")} title="Pan tool (P)">
          <Hand size={14} className="mr-1" /> Pan
        </RetroButton>
        <RetroButton disabled={!ready} onClick={() => viewport.current?.fit()} title="Fit model (F)"><Maximize size={14} className="mr-1" /> Fit</RetroButton>
        <RetroButton disabled={!ready} onClick={() => viewport.current?.zoom(1.25)} aria-label="Zoom in" title="Zoom in (+)"><ZoomIn size={14} /></RetroButton>
        <RetroButton disabled={!ready} onClick={() => viewport.current?.zoom(0.8)} aria-label="Zoom out" title="Zoom out (−)"><ZoomOut size={14} /></RetroButton>
        <select
          aria-label="Standard view"
          disabled={!ready}
          value=""
          onChange={(event) => viewport.current?.setView(event.target.value as StandardView)}
          className="h-7 max-w-28 border border-outline bg-chrome px-1 font-pixel text-[13px] focus-visible:outline-2 focus-visible:outline-select disabled:opacity-40"
        >
          <option value="" disabled>Views…</option>
          {Object.keys(viewDirections).map((view) => <option key={view}>{view}</option>)}
        </select>
        <RetroButton disabled={!ready} aria-pressed={grid} onClick={toggleGrid} title="Toggle grid (G)">Grid</RetroButton>
        <RetroButton disabled={!ready} aria-pressed={wireframe} onClick={toggleWireframe} title="Toggle wireframe (W)">Wireframe</RetroButton>
        <RetroLink href={file.source} download className="ml-auto">{file.sourceLabel} ↓</RetroLink>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[#f0f2f3]">
        <div
          ref={container}
          className="absolute inset-0"
          onKeyDown={(event) => {
            if (!ready || event.target !== container.current?.querySelector("canvas")) return;
            if (event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing) return;
            const key = event.key === "=" ? "+" : event.key.toLowerCase();
            const command = commands.find((command) => command.key === key);
            if (command) {
              event.preventDefault();
              runCommand(command.key);
            }
          }}
        />
        {status.kind === "loading" && <p role="status" className="absolute inset-0 flex items-center justify-center bg-[#f0f2f3] px-4 text-center font-pixel text-sm">Opening {file.name}…</p>}
        {status.kind === "error" && (
          <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#f0f2f3] p-5 text-center text-sm">
            <p className="max-w-sm">{status.message}</p>
            <RetroButton onClick={onRetry}>Reload viewer</RetroButton>
            {format === "glb" && file.models.wrl && <RetroButton onClick={() => onFormat("wrl")}>Open WRL version</RetroButton>}
          </div>
        )}
      </div>
      <div className="shrink-0 border-t border-outline py-1 pl-2 pr-7 font-pixel text-[12px]">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span>{ready ? `${file.name} · ${format.toUpperCase()} · ${status.meshes} ${format === "wrl" ? "solids" : "meshes"} · metres · Z up` : file.name}</span>
          <span aria-label="Cursor coordinates" className="flex gap-3 font-mono text-[11px] tabular-nums">
            {(["x", "y", "z"] as const).map((axis) => (
              <span key={axis}><span className={axis === "x" ? "text-[#a33228]" : axis === "y" ? "text-[#28783d]" : "text-[#2557b8]"}>{axis.toUpperCase()}</span> {point ? point[axis].toFixed(2) : "—"}</span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}
