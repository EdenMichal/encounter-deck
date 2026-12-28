import { describe, expect, it } from "vitest";
import { brightnessOf, dimFor } from "../src/glass";

const picture = (...greys: number[]) => new Uint8ClampedArray(greys.flatMap(g => [g, g, g, 255]));

describe("dimFor", () => {
  it("lets less light through the brighter the scene is, within limits", () => {
    expect(dimFor(0)).toBe(0.7);
    expect(dimFor(0.3)).toBe(0.7);
    expect(dimFor(0.6)).toBe(0.57);
    expect(dimFor(1)).toBe(0.34);
  });
});

describe("brightnessOf", () => {
  it("goes from black to white", () => {
    expect(brightnessOf(picture(0, 0))).toBe(0);
    expect(brightnessOf(picture(255, 255))).toBeCloseTo(1);
  });
  it("ignores a small bright corner but counts a large one", () => {
    expect(brightnessOf(picture(...Array(19).fill(0), 255))).toBe(0);
    expect(brightnessOf(picture(...Array(15).fill(0), ...Array(5).fill(255)))).toBeCloseTo(1);
  });
  it("counts an empty picture as bright", () => {
    expect(brightnessOf(new Uint8ClampedArray())).toBe(1);
  });
});
