import type { Point, TargetTemplate } from "./types";

export const standardTenRingTarget: TargetTemplate = {
  id: "standard-10-ring",
  name: "Standard round 10-ring target",
  ringCount: 10,
  ringRadii: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
};

export function distanceFromCenter(point: Point): number {
  return Math.sqrt(point.x * point.x + point.y * point.y);
}

export function calculateScore(point: Point, target: TargetTemplate = standardTenRingTarget): number {
  const radius = distanceFromCenter(point);
  const ringIndex = target.ringRadii.findIndex((ringRadius) => radius <= ringRadius);

  if (ringIndex === -1) {
    return 0;
  }

  return target.ringCount - ringIndex;
}
