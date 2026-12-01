import type { CadModelFormat, CadModelSource } from "@/components/cad/CadModel";

export type CadFile = Readonly<{
  id: string;
  projectId: string;
  name: string;
  source: string;
  sourceLabel: string;
  title: string;
  models: Readonly<{ glb: CadModelSource; wrl?: CadModelSource }>;
}>;

/** The bridge document's supplied GLB and legacy DXF-derived representation. */
export const bridgeFile = {
  id: "bridge-cad",
  projectId: "olivers-bridge",
  name: "Concept 1",
  source: "/assets/cad/samatha-riley-bridge.dxf",
  sourceLabel: "Download DXF",
  title: "Concept 1",
  models: {
    glb: {
      format: "glb", url: "/assets/cad/samatha-riley-bridge.glb",
      // This supplied export is Z-up, at 100× the source DXF metre scale.
      unitsToMetres: 0.01, upAxis: "z",
    },
    wrl: {
      format: "wrl", url: "/assets/cad/samatha-riley-bridge.wrl",
      unitsToMetres: 1, upAxis: "y",
    },
  } satisfies Record<CadModelFormat, CadModelSource>,
} as const satisfies CadFile;

/** Redesigned pedestrian bridge model supplied by Oliver. */
export const bridgeConcept3File = {
  id: "bridge-concept-3",
  projectId: "olivers-bridge",
  name: "Concept 3",
  source: "/assets/cad/olivers-bridge-concept-3.dxf.zip",
  sourceLabel: "Download DXF (ZIP)",
  title: "Concept 3",
  models: {
    glb: {
      format: "glb", url: "/assets/cad/olivers-bridge-concept-3.glb",
      unitsToMetres: 0.01, upAxis: "z",
    },
  },
} as const satisfies CadFile;

export const bridgeFiles = [bridgeFile, bridgeConcept3File] as const;
