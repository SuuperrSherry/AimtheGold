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

  it("returns zero grouping and center offset for manual-score-only hits", () => {
    const result = summarizeEnd({
      id: "end-manual",
      endNumber: 1,
      totalScore: 18,
      averageScore: 9,
      detectionStatus: "manual",
      hits: [
        { id: "m1", arrowNumber: 1, xNormalized: 0.12, yNormalized: -0.08, score: 9, confidence: 1, source: "manualScore", corrected: true },
        { id: "m2", arrowNumber: 2, xNormalized: -0.22, yNormalized: 0.16, score: 9, confidence: 1, source: "manualScore", corrected: true }
      ]
    });

    expect(result.groupingRadius).toBe(0);
    expect(result.centerOffset).toEqual({ x: 0, y: 0 });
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

  it("returns zero stats for an empty session", () => {
    const result = calculateSessionStats({
      id: "session-empty",
      date: "2026-06-08",
      distanceMeters: 18,
      bowType: "recurve",
      targetTemplateId: "standard-10-ring",
      arrowsPerEnd: 3,
      notes: "",
      createdAt: "2026-06-08T10:00:00.000Z",
      updatedAt: "2026-06-08T10:00:00.000Z",
      ends: []
    });

    expect(result).toEqual({
      totalScore: 0,
      averageArrowScore: 0,
      bestEndScore: 0,
      arrowCount: 0,
      endCount: 0
    });
  });
});
