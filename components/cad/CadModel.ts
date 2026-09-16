import {
  Box3, BufferGeometry, EdgesGeometry, Group, Line, LineBasicMaterial,
  LineSegments, Material, Mesh, MeshBasicMaterial, MeshPhongMaterial, MeshStandardMaterial, Object3D, Points, Texture,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLLoader } from "three/addons/loaders/VRMLLoader.js";

export type CadModelFormat = "glb" | "wrl";
export type CadModelSource = Readonly<{
  format: CadModelFormat;
  url: string;
  unitsToMetres: number;
  upAxis: "y" | "z";
}>;

/** Owns a parsed model and every resource allocated for its representations. */
export class CadModel {
  readonly root = new Group();
  readonly bounds = new Box3();
  private readonly geometries = new Set<BufferGeometry>();
  private readonly materials = new Set<Material>();
  private readonly textures = new Set<Texture>();
  private readonly wireframes = new Map<MeshBasicMaterial | MeshPhongMaterial | MeshStandardMaterial, boolean>();
  private readonly edges: LineSegments[] = [];
  private statistics = { meshes: 0, triangles: 0 };
  private disposed = false;

  private constructor(object: Object3D, resources: readonly Object3D[]) {
    this.root.add(object);
    resources.forEach((resource) => this.collectResources(resource));
  }

  get stats(): Readonly<{ meshes: number; triangles: number }> {
    return this.statistics;
  }

  static async load(source: CadModelSource, signal: AbortSignal): Promise<CadModel> {
    const response = await fetch(source.url, { signal });
    if (!response.ok) throw new Error(`Model request failed (${response.status})`);
    const data = await response.arrayBuffer();
    signal.throwIfAborted();
    const model = await CadModel.parse(data, source);
    // GLTF decoding is asynchronous and cannot be aborted through GLTFLoader.
    // A closed window must still release the resources that arrive afterwards.
    if (signal.aborted) {
      model.dispose();
      signal.throwIfAborted();
    }
    return model;
  }

  static async parse(data: ArrayBuffer, source: CadModelSource): Promise<CadModel> {
    let object: Object3D;
    let resources: Object3D[];
    if (source.format === "glb") {
      const header = new DataView(data);
      if (data.byteLength < 12 || header.getUint32(0, true) !== 0x46546c67
        || header.getUint32(4, true) !== 2 || header.getUint32(8, true) !== data.byteLength) {
        throw new Error("Invalid GLB 2.0 asset");
      }
      const gltf = await new GLTFLoader().parseAsync(data, "");
      object = gltf.scene;
      resources = gltf.scenes;
    } else {
      const text = new TextDecoder().decode(data);
      if (!text.startsWith("#VRML V2.0 utf8")) throw new Error("Invalid WRL asset");
      object = new VRMLLoader().parse(text, "");
      resources = [object];
    }

    const model = new CadModel(object, resources);
    try {
      model.prepare(source);
      return model;
    } catch (error) {
      model.dispose();
      throw error;
    }
  }

  private prepare(source: CadModelSource) {
    if (!Number.isFinite(source.unitsToMetres) || source.unitsToMetres <= 0) {
      throw new Error("Invalid model scale");
    }
    this.root.scale.setScalar(source.unitsToMetres);
    this.root.rotation.x = source.upAxis === "z" ? -Math.PI / 2 : 0;
    this.root.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      const positions = child.geometry.getAttribute("position");
      if (!positions || !positions.array.every(Number.isFinite)) {
        throw new Error("Model contains invalid vertices");
      }
      this.statistics.meshes++;
      this.statistics.triangles += (child.geometry.index?.count ?? positions.count) / 3;
      if (source.format === "wrl") {
        child.material = new MeshPhongMaterial({ color: "#a8bbc8", shininess: 25, flatShading: true });
        const edge = new LineSegments(
          new EdgesGeometry(child.geometry, 28),
          new LineBasicMaterial({ color: "#344955", transparent: true, opacity: 0.48 }),
        );
        child.add(edge);
        this.edges.push(edge);
        this.collectResources(child);
      }
      const materials: Material[] = Array.isArray(child.material) ? child.material : [child.material];
      for (const material of materials) {
        if (material instanceof MeshBasicMaterial || material instanceof MeshPhongMaterial || material instanceof MeshStandardMaterial) {
          this.wireframes.set(material, material.wireframe);
        }
      }
    });
    this.bounds.setFromObject(this.root);
    if (!this.statistics.meshes || !this.statistics.triangles || this.bounds.isEmpty()
      || ![...this.bounds.min, ...this.bounds.max].every(Number.isFinite)
      || this.bounds.min.distanceTo(this.bounds.max) <= 0) {
      throw new Error("Model contains no finite geometry with positive extent");
    }
  }

  setWireframe(enabled: boolean) {
    this.wireframes.forEach((authored, material) => { material.wireframe = enabled || authored; });
    this.edges.forEach((edge) => { edge.visible = !enabled; });
  }

  private collectResources(root: Object3D) {
    root.traverse((child) => {
      if (!(child instanceof Mesh || child instanceof Line || child instanceof Points)) return;
      this.geometries.add(child.geometry);
      const materials: Material[] = Array.isArray(child.material) ? child.material : [child.material];
      for (const material of materials) {
        this.materials.add(material);
        for (const value of Object.values(material)) {
          if (value instanceof Texture) this.textures.add(value);
        }
      }
    });
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    const bitmaps = new Set<ImageBitmap>();
    this.textures.forEach((texture) => {
      const images: unknown[] = Array.isArray(texture.image) ? texture.image : [texture.image];
      for (const image of images) {
        if (typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap) bitmaps.add(image);
      }
      texture.dispose();
    });
    bitmaps.forEach((bitmap) => bitmap.close());
    this.materials.forEach((material) => material.dispose());
    this.geometries.forEach((geometry) => geometry.dispose());
    this.root.removeFromParent();
    this.root.clear();
    this.materials.clear();
    this.geometries.clear();
    this.textures.clear();
    this.wireframes.clear();
    this.edges.length = 0;
  }
}
