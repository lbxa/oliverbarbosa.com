import {
  AmbientLight, AxesHelper, Box3, Color, DirectionalLight, EdgesGeometry,
  GridHelper, Group, LineBasicMaterial, LineSegments, Material, Mesh,
  MeshPhongMaterial, MOUSE, Object3D, OrthographicCamera, Plane, Raycaster,
  Scene, Sphere, TOUCH, Vector2, Vector3, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { VRMLLoader } from "three/addons/loaders/VRMLLoader.js";
import { ViewportGizmo } from "three-viewport-gizmo";
import { fitHeight, viewOffset, worldToCad, type CadPoint, type StandardView } from "./coordinates";

export type CadStatus =
  | { kind: "loading" }
  | { kind: "ready"; bodies: number }
  | { kind: "error"; message: string };

/** Owns the browser/WebGL lifecycle; the desktop never holds Three.js objects. */
export class CadViewport {
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0.01, 1000);
  private readonly renderer: WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly gizmo: ViewportGizmo;
  private readonly observer: ResizeObserver;
  private readonly abort = new AbortController();
  private readonly bounds = new Sphere(new Vector3(), 1);
  private readonly model = new Group();
  private readonly edges = new Group();
  private readonly raycaster = new Raycaster();
  private readonly ground = new Plane(new Vector3(0, 1, 0), 0);
  private readonly pointer = new Vector2();
  private grid: GridHelper | null = null;
  private frame = 0;
  private disposed = false;
  private ready = false;

  constructor(
    private readonly container: HTMLDivElement,
    private readonly onStatus: (status: CadStatus) => void,
    private readonly onPoint: (point: CadPoint | null) => void,
  ) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.scene.background = new Color("#f0f2f3");
    const canvas = this.renderer.domElement;
    canvas.className = "block h-full w-full touch-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-select";
    canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", "Bridge CAD viewport");
    canvas.setAttribute("aria-description", "Use the Controls menu for keyboard shortcuts and mouse gestures.");
    container.appendChild(canvas);

    this.camera.position.set(3, 2, 3);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.screenSpacePanning = true;
    this.controls.minZoom = 0.05;
    this.controls.maxZoom = 200;
    this.controls.listenToKeyEvents(canvas);
    this.controls.addEventListener("change", this.requestRender);

    this.gizmo = new ViewportGizmo(this.camera, this.renderer, {
      container, type: "cube", size: 96, placement: "top-right",
      offset: { top: 12, right: 12 }, animated: false,
      className: "cad-view-cube",
      font: { family: "sans-serif", weight: 600 },
      top: { label: "TOP", color: "#c9ddf5" },
      bottom: { label: "BOTTOM", color: "#c9ddf5" },
      right: { label: "RIGHT", color: "#f4d2ce" },
      left: { label: "LEFT", color: "#f4d2ce" },
      front: { label: "FRONT", color: "#d3e6d8" },
      back: { label: "BACK", color: "#d3e6d8" },
    });
    this.gizmo.attachControls(this.controls);
    this.gizmo.addEventListener("change", this.requestRender);
    this.gizmo.addEventListener("start", this.requestRender);

    const light = new DirectionalLight(0xffffff, 2.2);
    light.position.set(20, 40, 30);
    this.scene.add(new AmbientLight(0xffffff, 1.8), light, this.model, this.edges);
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(container);
    canvas.addEventListener("pointerdown", this.focus);
    canvas.addEventListener("pointermove", this.pick);
    canvas.addEventListener("pointerleave", this.clearPoint);
    canvas.addEventListener("webglcontextlost", this.contextLost);
    // A desktop drag changes the canvas position without changing its size.
    container.addEventListener("pointerenter", this.updateGizmo);
    container.addEventListener("pointerdown", this.updateGizmo, true);
    container.addEventListener("pointermove", this.requestRender);
    this.resize();
  }

  async load(url: string) {
    try {
      const response = await fetch(url, { signal: this.abort.signal });
      if (!response.ok) throw new Error(`Model request failed (${response.status})`);
      const text = await response.text();
      if (this.disposed) return;
      if (!text.startsWith("#VRML V2.0 utf8")) throw new Error("Invalid WRL asset");
      const object = new VRMLLoader().parse(text, "");
      this.model.add(object);
      const box = new Box3().setFromObject(object);
      if (box.isEmpty() || ![...box.min, ...box.max].every(Number.isFinite)) {
        throw new Error("Model contains no finite geometry");
      }
      box.getBoundingSphere(this.bounds);
      if (this.bounds.radius <= 0) throw new Error("Model has no extent");
      let bodies = 0;
      object.updateMatrixWorld(true);
      object.traverse((child) => {
        if (!(child instanceof Mesh)) return;
        bodies++;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((material: Material) => material.dispose());
        child.material = new MeshPhongMaterial({ color: "#a8bbc8", shininess: 25, flatShading: true });
        const edge = new LineSegments(
          new EdgesGeometry(child.geometry, 28),
          new LineBasicMaterial({ color: "#344955", transparent: true, opacity: 0.48 }),
        );
        edge.applyMatrix4(child.matrixWorld);
        this.edges.add(edge);
      });
      if (!bodies) throw new Error("Model contains no solid meshes");
      const gridSize = 10 ** Math.ceil(Math.log10(this.bounds.radius * 2));
      this.grid = new GridHelper(gridSize, 50, "#a6afb7", "#d7dce0");
      this.scene.add(this.grid);
      const axes = new AxesHelper(this.bounds.radius * 0.35);
      axes.rotation.x = -Math.PI / 2;
      this.scene.add(axes);
      this.ready = true;
      this.setView("Isometric");
      this.fit();
      this.onStatus({ kind: "ready", bodies });
    } catch (error) {
      if (this.disposed) return;
      console.error("CAD model load failed", error);
      this.onStatus({ kind: "error", message: "The bridge model could not be loaded. Try again or download the DXF." });
    }
  }

  setMode(mode: "orbit" | "pan") {
    this.controls.mouseButtons.LEFT = mode === "orbit" ? MOUSE.ROTATE : MOUSE.PAN;
    this.controls.touches.ONE = mode === "orbit" ? TOUCH.ROTATE : TOUCH.PAN;
    this.renderer.domElement.style.cursor = mode === "pan" ? "grab" : "default";
  }

  setView(view: StandardView) {
    if (!this.ready) return;
    this.camera.position.copy(this.controls.target).add(viewOffset(view, this.bounds.radius * 3));
    this.controls.update();
    this.requestRender();
  }

  fit() {
    if (!this.ready) return;
    const direction = this.camera.position.clone().sub(this.controls.target).normalize();
    this.controls.target.copy(this.bounds.center);
    this.camera.position.copy(this.bounds.center).addScaledVector(direction, this.bounds.radius * 3);
    this.camera.near = this.bounds.radius / 1000;
    this.camera.far = this.bounds.radius * 30;
    this.camera.zoom = 1;
    this.controls.update();
    this.resize();
  }

  zoom(factor: number) {
    this.camera.zoom = Math.min(this.controls.maxZoom, Math.max(this.controls.minZoom, this.camera.zoom * factor));
    this.camera.updateProjectionMatrix();
    this.requestRender();
  }

  setGrid(visible: boolean) {
    if (this.grid) this.grid.visible = visible;
    this.requestRender();
  }

  setWireframe(enabled: boolean) {
    this.model.traverse((child) => {
      if (child instanceof Mesh && child.material instanceof MeshPhongMaterial) child.material.wireframe = enabled;
    });
    this.edges.visible = !enabled;
    this.requestRender();
  }

  private focus = () => this.renderer.domElement.focus({ preventScroll: true });
  private clearPoint = () => this.onPoint(null);
  private updateGizmo = () => this.gizmo.domUpdate();
  private contextLost = (event: Event) => {
    event.preventDefault();
    this.onStatus({ kind: "error", message: "The 3D graphics context was lost. Reload the viewer to continue." });
  };

  private pick = (event: PointerEvent) => {
    if (!this.ready || event.buttons) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObject(this.model, true)[0]?.point;
    const point = hit ?? this.raycaster.ray.intersectPlane(this.ground, new Vector3());
    this.onPoint(point ? worldToCad(point) : null);
  };

  private resize = () => {
    const { clientWidth: width, clientHeight: height } = this.container;
    if (width <= 0 || height <= 0 || this.disposed) return;
    const aspect = width / height;
    // Calculate framing only with a visible viewport. A file can finish
    // loading while its window is collapsed; the observer fits it on reveal.
    const frustumHeight = fitHeight(this.bounds.radius, aspect);
    this.camera.left = -frustumHeight * aspect / 2;
    this.camera.right = frustumHeight * aspect / 2;
    this.camera.top = frustumHeight / 2;
    this.camera.bottom = -frustumHeight / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.gizmo.update();
    this.requestRender();
  };

  private requestRender = () => {
    if (this.frame || this.disposed) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.renderer.render(this.scene, this.camera);
      this.gizmo.render();
    });
  };

  dispose() {
    this.disposed = true;
    this.abort.abort();
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.controls.dispose();
    this.gizmo.dispose();
    this.container.removeEventListener("pointerenter", this.updateGizmo);
    this.container.removeEventListener("pointerdown", this.updateGizmo, true);
    this.container.removeEventListener("pointermove", this.requestRender);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener("pointerdown", this.focus);
    canvas.removeEventListener("pointermove", this.pick);
    canvas.removeEventListener("pointerleave", this.clearPoint);
    canvas.removeEventListener("webglcontextlost", this.contextLost);
    this.scene.traverse((object: Object3D) => {
      if (!(object instanceof Mesh || object instanceof LineSegments)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material: Material) => material.dispose());
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    canvas.remove();
  }
}
