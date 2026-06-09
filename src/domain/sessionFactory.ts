import type { ArrowHit, BowType, TargetEnd, TrainingSession } from "./types";

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createTrainingSession(input: {
  distanceMeters: number;
  bowType: BowType;
  arrowsPerEnd: number;
  notes: string;
}): TrainingSession {
  const now = new Date().toISOString();
  return {
    id: makeId("session"),
    date: now.slice(0, 10),
    distanceMeters: input.distanceMeters,
    bowType: input.bowType,
    targetTemplateId: "standard-10-ring",
    arrowsPerEnd: input.arrowsPerEnd,
    notes: input.notes,
    ends: [],
    createdAt: now,
    updatedAt: now
  };
}

export function createTargetEnd(endNumber: number, hits: ArrowHit[], photoDataUrl?: string): TargetEnd {
  const totalScore = hits.reduce((sum, hit) => sum + hit.score, 0);
  return {
    id: makeId("end"),
    endNumber,
    photoDataUrl,
    totalScore,
    averageScore: hits.length === 0 ? 0 : totalScore / hits.length,
    detectionStatus: hits.length === 0 ? "manual" : "needsReview",
    hits
  };
}

export function createArrowHit(input: Omit<ArrowHit, "id">): ArrowHit {
  return {
    id: makeId("arrow"),
    ...input
  };
}
