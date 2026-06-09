import { createArrowHit } from "../domain/sessionFactory";
import { calculateScore } from "../domain/targetScoring";
import type { ArrowHit } from "../domain/types";

export interface RecognitionResult {
  status: "detected" | "needsReview";
  hits: ArrowHit[];
}

const samplePoints = [
  { x: -0.12, y: -0.08, confidence: 0.91 },
  { x: 0.08, y: 0.04, confidence: 0.88 },
  { x: 0.2, y: -0.02, confidence: 0.82 },
  { x: -0.26, y: 0.12, confidence: 0.74 },
  { x: 0.04, y: 0.3, confidence: 0.69 },
  { x: -0.35, y: -0.2, confidence: 0.61 }
];

export async function recognizeTargetPhoto(arrowsPerEnd: number): Promise<RecognitionResult> {
  const hits = samplePoints.slice(0, arrowsPerEnd).map((point, index) =>
    createArrowHit({
      arrowNumber: index + 1,
      xNormalized: point.x,
      yNormalized: point.y,
      score: calculateScore({ x: point.x, y: point.y }),
      confidence: point.confidence,
      source: "auto",
      corrected: false
    })
  );

  return {
    status: hits.some((hit) => hit.confidence < 0.75) ? "needsReview" : "detected",
    hits
  };
}
