import { describe, expect, it } from "vitest";
import type { TrainingSession } from "./types";
import { calculateSessionStats, summarizeEnd } from "./analytics";

const session: TrainingSession = {
  id: "session-1",
  date: "2026-06-08",
  distanceMeters: 18,
  bowType: "recurve",
  targetTemplateId: "standard-10-ring",
  arrowsPerEnd: 3,
  notes: "",
  createdAt: "2026-06-08T10:00:00.000Z",
  updatedAt: "2026-06-08T10:00:00.000Z",
  ends: [
    {
      id: "end-1",
      endNumber: 1,
      totalScore: 27,
      averageScore: 9,
      detectionStatus: "detected",
      hits: [
        { id: "a1", arrowNumber: 1, xNormalized: 0, yNormalized: 0, score: 10, confidence: 0.9, source: "auto", corrected: false },
        { id: "a2", arrowNumber: 2, xNormalized: 0.18, yNormalized: 0, score: 9, confidence: 0.9, source: "auto", corrected: false },
        { id: "a3", arrowNumber: 3, xNormalized: 0.28, yNormalized: 0, score: 8, confidence: 0.9, source: "auto", corrected: false }
      ]
    }
  ]
};

describe("summarizeEnd", () => {
  it("calculates total, average, center offset, and grouping radius", () => {
    const result = summarizeEnd(session.ends[0]);
    expect(result.totalScore).toBe(27);
    expect(result.averageScore).toBe(9);
    expect(result.centerOffset.x).toBeCloseTo(0.153, 2);
    expect(result.groupingRadius).toBeGreaterThan(0);
  });
});

describe("calculateSessionStats", () => {
  it("summarizes session-level score stats", () => {
    const result = calculateSessionStats(session);
    expect(result.totalScore).toBe(27);
    expect(result.averageArrowScore).toBe(9);
    expect(result.bestEndScore).toBe(27);
    expect(result.arrowCount).toBe(3);
  });
});
