import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { Box3, Mesh } from "three";
import { VRMLLoader } from "three/addons/loaders/VRMLLoader.js";
import conversion from "../../public/assets/cad/samatha-riley-bridge.conversion.json";

const asset = (name: string) => Bun.file(new URL(`../../public/assets/cad/${name}`, import.meta.url));
const sha256 = (data: Uint8Array) => createHash("sha256").update(data).digest("hex");

test("the WRL provenance matches the original DXF and every converted body", async () => {
  const source = new Uint8Array(await asset("samatha-riley-bridge.dxf").arrayBuffer());
  const model = new Uint8Array(await asset("samatha-riley-bridge.wrl").arrayBuffer());
  expect(sha256(source)).toBe(conversion.sourceSha256);
  expect(sha256(model)).toBe(conversion.outputSha256);
  expect(conversion.bodyCount).toBe(55);
  expect(conversion.parts).toHaveLength(conversion.sourceEntityCounts["3DSOLID"]);
  expect(conversion.faceCount).toBe(587);

  const scene = new VRMLLoader().parse(new TextDecoder().decode(model), "");
  let meshes = 0;
  let triangles = 0;
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    meshes++;
    triangles += (object.geometry.index?.count ?? object.geometry.attributes.position.count) / 3;
    expect(Array.from(object.geometry.attributes.position.array).every(Number.isFinite)).toBe(true);
  });
  expect(meshes).toBe(conversion.bodyCount);
  expect(triangles).toBe(conversion.triangleCount);

  for (const part of conversion.parts) {
    expect(part.convertedFaces).toBe(part.sourceFaces);
    expect(part.closed && part.valid).toBe(true);
    const object = scene.getObjectByName(`solid_${part.handle}`);
    expect(object).toBeDefined();
    const bounds = new Box3().setFromObject(object!);
    const [xMin, yMin, zMin, xMax, yMax, zMax] = part.sourceBoundsMetres;
    // Check each body's placement and axes, allowing the WRL writer's 1 mm precision.
    const expected = [xMin, zMin, -yMax, xMax, zMax, -yMin];
    [...bounds.min, ...bounds.max].forEach((value, index) => {
      expect(Math.abs(value - expected[index])).toBeLessThan(0.001);
    });
  }
});
