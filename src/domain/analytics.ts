import type { Point, TargetEnd, TrainingSession } from "./types";

export interface EndSummary {
  totalScore: number;
  averageScore: number;
  groupingRadius: number;
  centerOffset: Point;
}

export interface SessionStats {
  totalScore: number;
  averageArrowScore: number;
  bestEndScore: number;
  arrowCount: number;
  endCount: number;
}

export function summarizeEnd(end: TargetEnd): EndSummary {
  const coordinateHits = end.hits.filter((hit) => hit.source !== "manualScore");
  const totalScore = end.hits.reduce((sum, hit) => sum + hit.score, 0);
  const averageScore = end.hits.length === 0 ? 0 : totalScore / end.hits.length;

  if (coordinateHits.length === 0) {
    return {
      totalScore,
      averageScore,
      groupingRadius: 0,
      centerOffset: { x: 0, y: 0 }
    };
  }

  const centerOffset = coordinateHits.reduce(
    (acc, hit) => ({
      x: acc.x + hit.xNormalized / coordinateHits.length,
      y: acc.y + hit.yNormalized / coordinateHits.length
    }),
    { x: 0, y: 0 }
  );

  const groupingRadius =
    coordinateHits.reduce((sum, hit) => {
      const dx = hit.xNormalized - centerOffset.x;
      const dy = hit.yNormalized - centerOffset.y;
      return sum + Math.sqrt(dx * dx + dy * dy);
    }, 0) / coordinateHits.length;

  return {
    totalScore,
    averageScore,
    groupingRadius,
    centerOffset
  };
}

export function calculateSessionStats(session: TrainingSession): SessionStats {
  const hits = session.ends.flatMap((end) => end.hits);
  const totalScore = hits.reduce((sum, hit) => sum + hit.score, 0);
  return {
    totalScore,
    averageArrowScore: hits.length === 0 ? 0 : totalScore / hits.length,
    bestEndScore: session.ends.length === 0 ? 0 : Math.max(...session.ends.map((end) => end.totalScore)),
    arrowCount: hits.length,
    endCount: session.ends.length
  };
}
