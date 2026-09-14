import { describe, expect, test } from "bun:test";
import { fitHeight, viewOffset, worldToCad } from "./coordinates";

describe("CAD coordinates", () => {
  test("reports the original DXF coordinates after the Z-up to Y-up transform", () => {
    expect(worldToCad({ x: 12, y: 4, z: -7 })).toEqual({ x: 12, y: 7, z: 4 });
  });

  test("top, front, and right views align with DXF axes", () => {
    expect(worldToCad(viewOffset("Top", 1)).z).toBeCloseTo(1);
    expect(worldToCad(viewOffset("Front", 1)).y).toBe(-1);
    expect(worldToCad(viewOffset("Right", 1)).x).toBe(1);
  });

  test("fit keeps the model inside portrait and landscape viewports", () => {
    for (const aspect of [0.3, 1, 2.5]) {
      const height = fitHeight(20, aspect);
      expect(height).toBeGreaterThan(40);
      expect(height * aspect).toBeGreaterThan(40);
    }
  });
});
