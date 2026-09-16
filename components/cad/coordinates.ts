import { Vector3 } from "three";

export const viewDirections = {
  Isometric: [1, 0.8, 1],
  Top: [0, 1, 0.0001],
  Front: [0, 0, 1],
  Right: [1, 0, 0],
  Back: [0, 0, -1],
  Left: [-1, 0, 0],
  Bottom: [0, -1, 0.0001],
} as const;

export type StandardView = keyof typeof viewDirections;
export type CadPoint = Readonly<{ x: number; y: number; z: number }>;

/** Both representations use Y-up world metres: source (x, y, z) → (x, z, -y). */
export function worldToCad(point: CadPoint): CadPoint {
  return { x: point.x, y: -point.z, z: point.y };
}

/** Fit a bounding sphere in both dimensions of an orthographic viewport. */
export function fitHeight(radius: number, aspect: number): number {
  return (2 * radius * 1.15) / Math.min(1, Math.max(aspect, 0.01));
}

export function viewOffset(view: StandardView, distance: number): Vector3 {
  return new Vector3(...viewDirections[view]).normalize().multiplyScalar(distance);
}
