import type { CadModelFormat, CadModelSource } from "@/components/cad/CadModel";

/** The bridge document's supplied GLB and legacy DXF-derived representation. */
export const bridgeFile = {
  id: "bridge-cad",
  projectId: "olivers-bridge",
  name: "samatha-riley-bridge.glb",
  source: "/assets/cad/samatha-riley-bridge.dxf",
  title: "Samatha Riley Bridge — CAD",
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
} as const;
