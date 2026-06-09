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

function validateTargetTemplate(target: TargetTemplate): void {
  if (target.ringCount <= 0) {
    throw new Error(`Invalid target template "${target.id}": ringCount must be greater than 0.`);
  }

  if (target.ringRadii.length !== target.ringCount) {
    throw new Error(
      `Invalid target template "${target.id}": ringRadii length must match ringCount.`,
    );
  }

  for (let index = 0; index < target.ringRadii.length; index += 1) {
    const ringRadius = target.ringRadii[index];

    if (!Number.isFinite(ringRadius) || ringRadius <= 0) {
      throw new Error(
        `Invalid target template "${target.id}": ringRadii must contain finite positive numbers.`,
      );
    }

    if (index > 0 && ringRadius <= target.ringRadii[index - 1]) {
      throw new Error(
        `Invalid target template "${target.id}": ringRadii must be strictly ascending.`,
      );
    }
  }
}

export function calculateScore(point: Point, target: TargetTemplate = standardTenRingTarget): number {
  validateTargetTemplate(target);

  const radius = distanceFromCenter(point);
  const ringIndex = target.ringRadii.findIndex((ringRadius) => radius <= ringRadius);

  if (ringIndex === -1) {
    return 0;
  }

  return target.ringCount - ringIndex;
}
