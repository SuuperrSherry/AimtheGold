import { describe, expect, it } from "vitest";
import { calculateScore, standardTenRingTarget } from "./targetScoring";

describe("calculateScore", () => {
  it("scores the center as 10", () => {
    expect(calculateScore({ x: 0, y: 0 }, standardTenRingTarget)).toBe(10);
  });

  it("scores exact ring boundaries consistently", () => {
    expect(calculateScore({ x: 0.1, y: 0 }, standardTenRingTarget)).toBe(10);
    expect(calculateScore({ x: 0.2, y: 0 }, standardTenRingTarget)).toBe(9);
    expect(calculateScore({ x: 1.0, y: 0 }, standardTenRingTarget)).toBe(1);
  });

  it("scores outer-ring hits by normalized radius", () => {
    expect(calculateScore({ x: 0.29, y: 0 }, standardTenRingTarget)).toBe(8);
    expect(calculateScore({ x: 0.49, y: 0 }, standardTenRingTarget)).toBe(6);
    expect(calculateScore({ x: 0.91, y: 0 }, standardTenRingTarget)).toBe(1);
  });

  it("scores misses outside the target as 0", () => {
    expect(calculateScore({ x: 1.1, y: 0 }, standardTenRingTarget)).toBe(0);
  });

  it("throws when ringCount and ringRadii length do not match", () => {
    expect(() =>
      calculateScore(
        { x: 0, y: 0 },
        {
          id: "mismatch",
          name: "Mismatch",
          ringCount: 2,
          ringRadii: [0.5]
        }
      )
    ).toThrow('Invalid target template "mismatch": ringRadii length must match ringCount.');
  });

  it("throws when ring radii are not strictly ascending", () => {
    expect(() =>
      calculateScore(
        { x: 0, y: 0 },
        {
          id: "unordered",
          name: "Unordered",
          ringCount: 3,
          ringRadii: [0.2, 0.2, 0.4]
        }
      )
    ).toThrow('Invalid target template "unordered": ringRadii must be strictly ascending.');
  });
});
