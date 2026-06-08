import { describe, expect, it } from "vitest";
import { calculateScore, standardTenRingTarget } from "./targetScoring";

describe("calculateScore", () => {
  it("scores the center as 10", () => {
    expect(calculateScore({ x: 0, y: 0 }, standardTenRingTarget)).toBe(10);
  });

  it("scores outer-ring hits by normalized radius", () => {
    expect(calculateScore({ x: 0.29, y: 0 }, standardTenRingTarget)).toBe(8);
    expect(calculateScore({ x: 0.49, y: 0 }, standardTenRingTarget)).toBe(6);
    expect(calculateScore({ x: 0.91, y: 0 }, standardTenRingTarget)).toBe(1);
  });

  it("scores misses outside the target as 0", () => {
    expect(calculateScore({ x: 1.1, y: 0 }, standardTenRingTarget)).toBe(0);
  });
});
