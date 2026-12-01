import { expect, spyOn, test } from "bun:test";
import { createHash } from "node:crypto";
import { Box3, Mesh, MeshPhongMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Texture } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { bridgeConcept3File, bridgeFile } from "../../content/cad";
import { CadModel } from "./CadModel";

const asset = (format: "glb" | "wrl") => Bun.file(new URL(`../../public${bridgeFile.models[format].url}`, import.meta.url)).arrayBuffer();
const concept3Asset = () => Bun.file(new URL(`../../public${bridgeConcept3File.models.glb.url}`, import.meta.url)).arrayBuffer();
const meshes = (model: CadModel) => {
  const result: Mesh[] = [];
  model.root.traverse((child) => { if (child instanceof Mesh) result.push(child); });
  return result;
};

test("GLB preserves the supplied geometry, materials, normals and extra node", async () => {
  const data = await asset("glb");
  expect(createHash("sha256").update(new Uint8Array(data)).digest("hex"))
    .toBe("8dc1649fb5b808a939654e317368d732a8d41e153eb54b77f58be8287742bbdc");
  const model = await CadModel.parse(data, bridgeFile.models.glb);
  try {
    expect(model.stats).toEqual({ meshes: 5, triangles: 263660 });
    expect(model.root.getObjectByName("Cube")).toBeDefined();
    const materials = meshes(model).map((mesh) => {
      expect(mesh.geometry.getAttribute("normal")).toBeDefined();
      expect(mesh.geometry.getAttribute("uv")).toBeDefined();
      expect(mesh.material instanceof MeshStandardMaterial).toBe(true);
      if (!(mesh.material instanceof MeshStandardMaterial)) throw new Error("Expected PBR material");
      expect(mesh.material.flatShading).toBe(false);
      return mesh.material;
    });
    expect(materials.map((material) => material.name)).toEqual([
      "Black_Steel", "Surface_-_Matte", "Black_Steel_1", "LED_-_SMD_5630_-_50lm_(White)", "Material",
    ]);
    expect(materials.filter((material) => material instanceof MeshPhysicalMaterial)).toHaveLength(4);
    expect(materials[0].color.r).toBeCloseTo(0.2705882353, 6);
    expect(materials[1].color.g).toBeCloseTo(0.6901960784, 6);
    expect(materials[2].color.b).toBeCloseTo(0.9098039216, 6);
    model.setWireframe(true);
    expect(materials.every((material) => material.wireframe)).toBe(true);
    model.setWireframe(false);
    expect(materials.every((material) => !material.wireframe)).toBe(true);
    expect(meshes(model).map((mesh) => mesh.material)).toEqual(materials);
  } finally { model.dispose(); }
});

test("GLB bridge aligns with the WRL's metre scale and Y-up viewer coordinates", async () => {
  const glb = await CadModel.parse(await asset("glb"), bridgeFile.models.glb);
  const wrl = await CadModel.parse(await asset("wrl"), bridgeFile.models.wrl);
  try {
    const bridge = glb.root.getObjectByName("Configuration_1");
    expect(bridge).toBeDefined();
    const bounds = new Box3().setFromObject(bridge!);
    [...bounds.min, ...bounds.max].forEach((value, index) => {
      expect(Math.abs(value - [...wrl.bounds.min, ...wrl.bounds.max][index])).toBeLessThan(0.001);
    });
    expect(glb.bounds.min.y).toBeCloseTo(-0.01, 5); // Preserve the small export cube.
    expect(glb.bounds.max.x).toBeCloseTo(0.01, 5);
    expect(wrl.stats).toEqual({ meshes: 55, triangles: 34510 });
    expect(meshes(wrl).every((mesh) => mesh.material instanceof MeshPhongMaterial)).toBe(true);
    wrl.setWireframe(true);
    expect(meshes(wrl).every((mesh) => mesh.material instanceof MeshPhongMaterial && mesh.material.wireframe)).toBe(true);
    expect(meshes(wrl).every((mesh) => !mesh.children[0].visible)).toBe(true);
    wrl.setWireframe(false);
    expect(meshes(wrl).every((mesh) => mesh.children[0].visible)).toBe(true);
  } finally { glb.dispose(); wrl.dispose(); }
});

test("Concept 3 GLB contains renderable bridge geometry", async () => {
  expect(bridgeConcept3File.source).toBe("/assets/cad/olivers-bridge-concept-3.dxf.zip");
  const model = await CadModel.parse(await concept3Asset(), bridgeConcept3File.models.glb);
  try {
    expect(model.stats.meshes).toBeGreaterThan(0);
    expect(model.stats.triangles).toBeGreaterThan(0);
    expect(model.bounds.isEmpty()).toBe(false);
  } finally { model.dispose(); }
});

// Two nodes intentionally share one mesh, proving disposal does not double-release.
function sharedTriangleGlb(positions = [0, 0, 0, 1, 0, 0, 0, 1, 0]) {
  const json = JSON.stringify({
    asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0, 1] }],
    nodes: [{ mesh: 0 }, { mesh: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0 }, material: 0 }] }],
    materials: [{ pbrMetallicRoughness: { metallicFactor: 0 } }],
    buffers: [{ byteLength: 36 }], bufferViews: [{ buffer: 0, byteLength: 36 }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3", min: [0, 0, 0], max: [1, 1, 0] }],
  });
  const encoded = new TextEncoder().encode(json.padEnd(Math.ceil(json.length / 4) * 4, " "));
  const data = new ArrayBuffer(12 + 8 + encoded.length + 8 + 36);
  const view = new DataView(data);
  [0x46546c67, 2, data.byteLength, encoded.length, 0x4e4f534a].forEach((value, index) => view.setUint32(index * 4, value, true));
  new Uint8Array(data, 20, encoded.length).set(encoded);
  view.setUint32(20 + encoded.length, 36, true);
  view.setUint32(24 + encoded.length, 0x004e4942, true);
  new Float32Array(data, 28 + encoded.length, 9).set(positions);
  return data;
}

test("shared geometry and material are disposed once, even if cleanup repeats", async () => {
  const model = await CadModel.parse(sharedTriangleGlb(), bridgeFile.models.glb);
  const [first, second] = meshes(model);
  expect(first.geometry).toBe(second.geometry);
  expect(first.material).toBe(second.material);
  let geometryDisposals = 0;
  let materialDisposals = 0;
  first.geometry.addEventListener("dispose", () => geometryDisposals++);
  if (Array.isArray(first.material)) throw new Error("Expected one material");
  first.material.addEventListener("dispose", () => materialDisposals++);
  model.dispose();
  model.dispose();
  expect(geometryDisposals).toBe(1);
  expect(materialDisposals).toBe(1);
  expect(model.root.children).toHaveLength(0);
});

test("invalid formats, scale, empty scenes and nonfinite vertices are rejected", async () => {
  const invalid = new TextEncoder().encode("not a CAD model").buffer;
  await expect(CadModel.parse(invalid, bridgeFile.models.glb)).rejects.toThrow("Invalid GLB");
  await expect(CadModel.parse(invalid, bridgeFile.models.wrl)).rejects.toThrow("Invalid WRL");
  await expect(CadModel.parse(new TextEncoder().encode("#VRML V2.0 utf8\nGroup { children [] }").buffer, bridgeFile.models.wrl)).rejects.toThrow("no finite geometry");
  await expect(CadModel.parse(sharedTriangleGlb(), { ...bridgeFile.models.glb, unitsToMetres: 0 })).rejects.toThrow("Invalid model scale");
  await expect(CadModel.parse(sharedTriangleGlb([NaN, 0, 0, 1, 0, 0, 0, 1, 0]), bridgeFile.models.glb)).rejects.toThrow("invalid vertices");
});

test("material arrays preserve appearance and release their shared texture once", async () => {
  const data = sharedTriangleGlb();
  const gltf = await new GLTFLoader().parseAsync(data, "");
  const texture = new Texture();
  let textureDisposals = 0;
  texture.addEventListener("dispose", () => textureDisposals++);
  const materials = new Set<MeshStandardMaterial>();
  gltf.scene.traverse((child) => {
    if (!(child instanceof Mesh) || !(child.material instanceof MeshStandardMaterial)) return;
    const material = child.material;
    material.map = texture;
    material.roughnessMap = texture;
    materials.add(material);
    child.material = [material, material];
  });
  const parseMock = spyOn(GLTFLoader.prototype, "parseAsync").mockResolvedValue(gltf);
  try {
    const model = await CadModel.parse(data, bridgeFile.models.glb);
    try {
      model.setWireframe(true);
      expect([...materials].every((material) => material.wireframe)).toBe(true);
      model.setWireframe(false);
      expect([...materials].every((material) => !material.wireframe && material.map === texture)).toBe(true);
    } finally { model.dispose(); }
    expect(textureDisposals).toBe(1);
  } finally { parseMock.mockRestore(); }
});

test("a model decoded after cancellation is disposed instead of becoming ready", async () => {
  const model = await CadModel.parse(sharedTriangleGlb(), bridgeFile.models.glb);
  const controller = new AbortController();
  const fetchMock = spyOn(globalThis, "fetch").mockResolvedValue(new Response(sharedTriangleGlb()));
  const parseMock = spyOn(CadModel, "parse").mockImplementation(async () => {
    controller.abort();
    return model;
  });
  try {
    await expect(CadModel.load(bridgeFile.models.glb, controller.signal)).rejects.toThrow();
    expect(model.root.children).toHaveLength(0);
  } finally { fetchMock.mockRestore(); parseMock.mockRestore(); model.dispose(); }
});

test("HTTP failures do not enter model parsing", async () => {
  const fetchMock = spyOn(globalThis, "fetch").mockResolvedValue(new Response("missing", { status: 404 }));
  try {
    await expect(CadModel.load(bridgeFile.models.glb, new AbortController().signal)).rejects.toThrow("404");
  } finally { fetchMock.mockRestore(); }
});
