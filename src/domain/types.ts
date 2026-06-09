export type BowType = "recurve" | "compound" | "traditional";

export type HitSource = "auto" | "manualPoint" | "manualScore";

export type DetectionStatus = "notRun" | "detected" | "needsReview" | "failed" | "manual";

export interface Point {
  x: number;
  y: number;
}

export interface TargetTemplate {
  id: string;
  name: string;
  ringCount: number;
  ringRadii: readonly number[];
}

export interface ArrowHit {
  id: string;
  arrowNumber: number;
  xNormalized: number;
  yNormalized: number;
  score: number;
  confidence: number;
  source: HitSource;
  corrected: boolean;
}

export interface TargetEnd {
  id: string;
  endNumber: number;
  photoDataUrl?: string;
  totalScore: number;
  averageScore: number;
  detectionStatus: DetectionStatus;
  hits: ArrowHit[];
}

export interface TrainingSession {
  id: string;
  date: string;
  distanceMeters: number;
  bowType: BowType;
  targetTemplateId: string;
  arrowsPerEnd: number;
  notes: string;
  ends: TargetEnd[];
  createdAt: string;
  updatedAt: string;
}
