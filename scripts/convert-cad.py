"""Convert the portfolio bridge's ACIS solids to WRL with FreeCADCmd.

See scripts/CAD.md for the pinned tools and invocation. This runs offline,
outside the web build, and replaces assets only after every body validates.
"""

import hashlib
import io
import json
import math
import os
from collections import Counter
from pathlib import Path
import subprocess
import sys
import tempfile


def main():
    importer = Path(os.environ["INVENTOR_LOADER_PATH"]).resolve()
    if os.environ.get("CAD_PYTHON_DEPS"):
        sys.path.insert(0, os.environ["CAD_PYTHON_DEPS"])
    sys.path.insert(0, str(importer))

    import FreeCAD
    import Part
    import MeshPart
    import ezdxf
    import Acis
    import Acis2Step
    import importerUtils

    importer_commit = subprocess.check_output(
        ["git", "-C", str(importer), "rev-parse", "HEAD"], text=True
    ).strip()
    if importer_commit != "e94bdf5e29052a0dc7ce6fdf755e956ae507caec":
        raise ValueError("Use the InventorLoader revision documented in scripts/CAD.md")

    assets = Path(__file__).resolve().parents[1] / "public/assets/cad"
    source = assets / "samatha-riley-bridge.dxf"
    drawing = ezdxf.readfile(source)
    if drawing.units != 6:
        raise ValueError("This bridge conversion expects DXF modelspace units in metres")
    entities = list(drawing.modelspace().query("3DSOLID"))
    if len(entities) != 55:
        raise ValueError("Bridge source changed: review the expected 55 solid bodies")
    counts = Counter(entity.dxftype() for entity in drawing.modelspace())
    if set(counts) - {"3DSOLID", "LINE", "POINT", "ARC", "CIRCLE"}:
        raise ValueError("Unaccounted modelspace entity type; review before exporting")

    parts = []
    scene = ["#VRML V2.0 utf8\n# Bridge: DXF metres/Z-up -> WRL metres/Y-up.\n"]
    with tempfile.TemporaryDirectory(prefix="bridge-cad-") as temporary:
        folder = Path(temporary)
        importerUtils.setDumpFolder(str(folder / "extract.sab"))
        for entity in entities:
            handle = entity.dxf.handle
            reader = Acis.AcisReader(io.BytesIO(entity.sab))
            if not reader.readBinary():
                raise ValueError(f"Cannot read ACIS body {handle}")
            reader.name = f"solid_{handle}"
            # ACIS reports 25.4, but DXF modelspace coordinates are metres.
            # Work in FreeCAD millimetres to preserve small features at kernel
            # tolerances, then return to metres for the browser.
            reader.header.scale = 1000.0
            Acis.setReader(reader)
            records = list(reader.getRecords())
            bodies = []
            faces = []
            for record in records:
                parsed = Acis.createEntity(record)
                if record.name == "body":
                    bodies.append(parsed)
                elif record.name == "face":
                    faces.append(parsed)
            if not bodies or not all(bodies) or not faces or not all(faces):
                raise ValueError(f"Incomplete ACIS topology in {handle}")

            # STEP retains trimmed surfaces and inner loops. The importer's
            # direct Face.build() path can silently omit these on this file.
            shape = Part.read(Acis2Step.export(reader.name, reader.header, bodies))
            sewn = not shape.isClosed()
            if sewn:
                shape.sewShape()
            if len(shape.Faces) != len(faces) or not shape.isValid() or not shape.isClosed():
                raise ValueError(f"Body {handle} lost faces or has invalid/open surfaces")

            mesh = MeshPart.meshFromShape(
                Shape=shape, LinearDeflection=5.0, AngularDeflection=0.25, Relative=False
            )
            if not mesh.CountFacets:
                raise ValueError(f"Empty tessellation for {handle}")
            bound = mesh.BoundBox
            source_bounds = [
                value / 1000 for value in
                [bound.XMin, bound.YMin, bound.ZMin, bound.XMax, bound.YMax, bound.ZMax]
            ]
            if not all(math.isfinite(value) for value in source_bounds):
                raise ValueError(f"Non-finite coordinates in {handle}")
            transform = FreeCAD.Matrix()
            transform.scale(0.001, 0.001, 0.001)
            transform.rotateX(-math.pi / 2)
            mesh.transform(transform)
            filename = folder / f"{reader.name}.wrl"
            mesh.write(str(filename))
            header, geometry = filename.read_text().split("\n", 1)
            if header != "#VRML V2.0 utf8":
                raise ValueError("FreeCAD did not export VRML 2")
            # Keep the native exporter; group each body's output for inspection.
            scene.append(f"DEF {reader.name} Group {{ children [\n{geometry}\n] }}\n")
            parts.append({
                "handle": handle,
                "sourceFaces": len(faces),
                "convertedFaces": len(shape.Faces),
                "sourceLoops": sum(len(face.getLoops()) for face in faces),
                "convertedWires": sum(len(face.Wires) for face in shape.Faces),
                "closed": True,
                "valid": True,
                "sewn": sewn,
                "triangles": mesh.CountFacets,
                "sourceBoundsMetres": source_bounds,
            })

    data = "\n".join(scene).encode()
    provenance = {
        "source": "samatha-riley-bridge.dxf",
        "sourceSha256": hashlib.sha256(source.read_bytes()).hexdigest(),
        "output": "samatha-riley-bridge.wrl",
        "outputSha256": hashlib.sha256(data).hexdigest(),
        "tools": {
            "FreeCAD": ".".join(FreeCAD.Version()[:3]),
            "ezdxf": ezdxf.__version__,
            "InventorLoaderCommit": importer_commit,
        },
        "sourceUnits": "metres",
        "sourceUp": "Z",
        "worldTransform": "(x, y, z) -> (x, z, -y)",
        "linearDeflectionMetres": 0.005,
        "angularDeflectionRadians": 0.25,
        "coordinatePrecisionMetres": 0.001,
        "sourceEntityCounts": dict(sorted(counts.items())),
        "excludedConstructionEntities": {key: counts[key] for key in sorted(counts) if key != "3DSOLID"},
        "bodyCount": len(parts),
        "faceCount": sum(part["convertedFaces"] for part in parts),
        "triangleCount": sum(part["triangles"] for part in parts),
        "parts": parts,
    }
    (assets / "samatha-riley-bridge.wrl").write_bytes(data)
    (assets / "samatha-riley-bridge.conversion.json").write_text(json.dumps(provenance, indent=2) + "\n")
    print(f"Converted {len(parts)} bodies / {provenance['faceCount']} faces / {provenance['triangleCount']} triangles")


if __name__ == "__main__":
    main()
