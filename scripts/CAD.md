# Bridge conversion

`public/assets/cad/samatha-riley-bridge.dxf` is the authoritative drawing. The browser opens
its checked-in `samatha-riley-bridge.wrl` derivative with Three.js's `VRMLLoader`. Conversion
is an offline maintenance task; normal development/builds only need Bun.

## Tools

- [FreeCAD 1.1.3](https://github.com/FreeCAD/FreeCAD/releases/tag/1.1.3), including `FreeCADCmd` and its Python environment.
- [ezdxf 1.4.4](https://ezdxf.readthedocs.io/), installed in that Python environment or an external directory supplied through `CAD_PYTHON_DEPS`.
- [InventorLoader](https://github.com/jmplonka/InventorLoader) at commit `e94bdf5e29052a0dc7ce6fdf755e956ae507caec`, cloned outside this repository.

From the repository root:

```sh
INVENTOR_LOADER_PATH=/path/to/InventorLoader \
CAD_PYTHON_DEPS=/path/to/python-deps \
FreeCADCmd scripts/convert-cad.py
bun test components/cad/model.test.ts
```

On macOS, FreeCADCmd is `FreeCAD.app/Contents/Resources/bin/freecadcmd`.
Its sibling `python` can install dependencies with
`python -m pip install --target /path/to/python-deps ezdxf==1.4.4`.
For headless Linux, set `QT_QPA_PLATFORM=offscreen` if Qt needs a display.
The script can also be run from FreeCAD's Python console with
`runpy.run_path("/absolute/path/scripts/convert-cad.py", run_name="__main__")`
after importing `runpy` and setting the same environment variables.

## Geometry contract

The file stores 55 ACIS binary solids, including trimmed curved surfaces.
The conversion extracts them with ezdxf, translates their topology to STEP
with InventorLoader, and tessellates with FreeCAD. The importer's direct
face-building path drops some deck faces; do not substitute it. FreeCAD
sews disconnected seams when necessary, and export fails if any body loses
a face or has invalid/open surfaces. All 587 source faces are accounted for.

DXF coordinates are metres and Z-up. Conversion works in millimetres for
kernel tolerances, then writes WRL metres with `(x, y, z) → (x, z, -y)`.
The viewer reverses that mapping for its XYZ readout. Tessellation uses
5 mm linear deflection and 0.25 rad angular deflection; the WRL writer rounds
coordinates to 1 mm. This is a viewing mesh; use the DXF for authoring.

Construction lines, points, arcs, and circles are excluded from the solid
view and counted in `samatha-riley-bridge.conversion.json`. That report also records
tool versions, source/output SHA-256 hashes, body handles, face counts,
triangles, and bounds. Commit all three CAD assets together after conversion.
Periodic surfaces can combine two ACIS loops into one seamed FreeCAD wire;
wire and loop counts therefore need not be equal.
