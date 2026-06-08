# Photo Target Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runnable browser prototype for the first Aim the Gold workflow: create a training session, simulate photo-based hit recognition, correct arrow hit points on a 10-ring target, save the end, and review training analytics.

**Architecture:** Use a Vite React TypeScript app with a small domain layer for scoring, analytics, and persistence. The prototype uses a mock recognition adapter that returns plausible hit points from an uploaded photo so the UI and data flow are testable before adding a real OpenCV service.

**Tech Stack:** React, TypeScript, Vite, Vitest, Testing Library, localStorage, CSS modules via plain CSS files.

---

## Scope

This plan implements the first buildable subsystem from the product spec: a local browser prototype of the training and target review experience. It does not implement the production mobile app, backend cloud sync, real OpenCV recognition, social features, or action video analysis. Those are separate plans after the prototype validates the interaction model.

## File Structure

- Create: `package.json` - project scripts and dependencies.
- Create: `index.html` - Vite HTML entry.
- Create: `tsconfig.json` - TypeScript config.
- Create: `tsconfig.node.json` - Vite config TypeScript support.
- Create: `vite.config.ts` - Vite and Vitest config.
- Create: `src/main.tsx` - React entry.
- Create: `src/App.tsx` - app state and page routing.
- Create: `src/styles.css` - responsive app styling.
- Create: `src/domain/types.ts` - core domain types.
- Create: `src/domain/targetScoring.ts` - target template and score calculation.
- Create: `src/domain/analytics.ts` - score, grouping, and offset analytics.
- Create: `src/domain/sessionFactory.ts` - session and end creation helpers.
- Create: `src/services/mockRecognition.ts` - mock photo recognition adapter.
- Create: `src/services/sessionStore.ts` - localStorage persistence.
- Create: `src/components/TargetFace.tsx` - SVG target renderer with editable hit points.
- Create: `src/components/SessionForm.tsx` - session setup form.
- Create: `src/components/RecognitionReview.tsx` - uploaded photo and correction workflow.
- Create: `src/components/TrainingSummary.tsx` - analytics summary.
- Create: `src/test/setup.ts` - Testing Library setup.
- Create: `src/domain/targetScoring.test.ts` - scoring tests.
- Create: `src/domain/analytics.test.ts` - analytics tests.
- Create: `src/services/sessionStore.test.ts` - persistence tests.
- Create: `src/components/TargetFace.test.tsx` - target interaction tests.
- Create: `src/App.test.tsx` - happy path workflow test.

## Task 1: Project Skeleton

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src/test/setup.ts`

- [ ] **Step 1: Create project metadata and scripts**

Create `package.json`:

```json
{
  "name": "aim-the-gold",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "tsc && vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^6.0.7",
    "typescript": "^5.7.2",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "lucide-react": "^0.468.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.5.2",
    "@types/react": "^19.0.2",
    "@types/react-dom": "^19.0.2",
    "jsdom": "^25.0.1",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create HTML entry**

Create `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Aim the Gold</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 3: Create TypeScript configuration**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2020"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Create Vite config**

Create `vite.config.ts`:

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts"
  }
});
```

- [ ] **Step 5: Create React entry and initial app shell**

Create `src/main.tsx`:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

Create `src/App.tsx`:

```tsx
export default function App() {
  return (
    <main className="appShell">
      <section className="heroBand">
        <p className="eyebrow">Aim the Gold</p>
        <h1>Photo target training prototype</h1>
        <p className="lede">Create a session, review detected arrow hits, correct them, and save training analytics.</p>
      </section>
    </main>
  );
}
```

Create `src/styles.css`:

```css
:root {
  color: #17201b;
  background: #f5f7f3;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
}

button,
input,
select,
textarea {
  font: inherit;
}

.appShell {
  min-height: 100vh;
}

.heroBand {
  padding: 40px 24px;
  background: #fff8df;
  border-bottom: 1px solid #dfd8bf;
}

.eyebrow {
  margin: 0 0 8px;
  color: #54645a;
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3.25rem);
  letter-spacing: 0;
}

.lede {
  max-width: 680px;
  color: #48534d;
  line-height: 1.55;
}
```

Create `src/test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 6: Install dependencies**

Run: `npm install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 7: Verify the skeleton builds**

Run: `npm run build`

Expected: Vite build succeeds and creates `dist`.

- [ ] **Step 8: Commit skeleton**

```bash
git add package.json package-lock.json index.html tsconfig.json tsconfig.node.json vite.config.ts src/main.tsx src/App.tsx src/styles.css src/test/setup.ts
git commit -m "feat: scaffold target training prototype"
```

## Task 2: Domain Types and Target Scoring

**Files:**
- Create: `src/domain/types.ts`
- Create: `src/domain/targetScoring.ts`
- Create: `src/domain/targetScoring.test.ts`

- [ ] **Step 1: Write failing scoring tests**

Create `src/domain/targetScoring.test.ts`:

```ts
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
```

- [ ] **Step 2: Run scoring tests and confirm failure**

Run: `npm test -- src/domain/targetScoring.test.ts`

Expected: FAIL because `targetScoring.ts` does not exist.

- [ ] **Step 3: Create domain types**

Create `src/domain/types.ts`:

```ts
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
  ringRadii: number[];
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
```

- [ ] **Step 4: Implement scoring**

Create `src/domain/targetScoring.ts`:

```ts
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
```

- [ ] **Step 5: Verify scoring tests pass**

Run: `npm test -- src/domain/targetScoring.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit scoring domain**

```bash
git add src/domain/types.ts src/domain/targetScoring.ts src/domain/targetScoring.test.ts
git commit -m "feat: add target scoring domain"
```

## Task 3: Session Factory and Analytics

**Files:**
- Create: `src/domain/sessionFactory.ts`
- Create: `src/domain/analytics.ts`
- Create: `src/domain/analytics.test.ts`

- [ ] **Step 1: Write failing analytics tests**

Create `src/domain/analytics.test.ts`:

```ts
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
    expect(result.centerOffset.x).toBeCloseTo(0.093, 2);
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
```

- [ ] **Step 2: Run analytics tests and confirm failure**

Run: `npm test -- src/domain/analytics.test.ts`

Expected: FAIL because `analytics.ts` does not exist.

- [ ] **Step 3: Implement session factory**

Create `src/domain/sessionFactory.ts`:

```ts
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
```

- [ ] **Step 4: Implement analytics**

Create `src/domain/analytics.ts`:

```ts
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
```

- [ ] **Step 5: Verify analytics tests pass**

Run: `npm test -- src/domain/analytics.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit analytics domain**

```bash
git add src/domain/sessionFactory.ts src/domain/analytics.ts src/domain/analytics.test.ts
git commit -m "feat: add session analytics"
```

## Task 4: Local Session Store

**Files:**
- Create: `src/services/sessionStore.ts`
- Create: `src/services/sessionStore.test.ts`

- [ ] **Step 1: Write failing store tests**

Create `src/services/sessionStore.test.ts`:

```ts
import { beforeEach, describe, expect, it } from "vitest";
import type { TrainingSession } from "../domain/types";
import { loadSessions, saveSession } from "./sessionStore";

const session: TrainingSession = {
  id: "session-1",
  date: "2026-06-08",
  distanceMeters: 18,
  bowType: "recurve",
  targetTemplateId: "standard-10-ring",
  arrowsPerEnd: 6,
  notes: "evening practice",
  ends: [],
  createdAt: "2026-06-08T10:00:00.000Z",
  updatedAt: "2026-06-08T10:00:00.000Z"
};

describe("sessionStore", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("saves and loads sessions", () => {
    saveSession(session);
    expect(loadSessions()).toEqual([session]);
  });

  it("updates an existing session by id", () => {
    saveSession(session);
    saveSession({ ...session, notes: "updated" });
    expect(loadSessions()).toHaveLength(1);
    expect(loadSessions()[0].notes).toBe("updated");
  });
});
```

- [ ] **Step 2: Run store tests and confirm failure**

Run: `npm test -- src/services/sessionStore.test.ts`

Expected: FAIL because `sessionStore.ts` does not exist.

- [ ] **Step 3: Implement localStorage session store**

Create `src/services/sessionStore.ts`:

```ts
import type { TrainingSession } from "../domain/types";

const STORAGE_KEY = "aim-the-gold:sessions";

export function loadSessions(): TrainingSession[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as TrainingSession[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSession(session: TrainingSession): void {
  const sessions = loadSessions();
  const nextSessions = sessions.some((item) => item.id === session.id)
    ? sessions.map((item) => (item.id === session.id ? session : item))
    : [session, ...sessions];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSessions));
}
```

- [ ] **Step 4: Verify store tests pass**

Run: `npm test -- src/services/sessionStore.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit local store**

```bash
git add src/services/sessionStore.ts src/services/sessionStore.test.ts
git commit -m "feat: persist training sessions locally"
```

## Task 5: Mock Recognition Adapter

**Files:**
- Create: `src/services/mockRecognition.ts`
- Modify: `src/domain/targetScoring.ts`

- [ ] **Step 1: Create recognition result adapter**

Create `src/services/mockRecognition.ts`:

```ts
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
```

- [ ] **Step 2: Run full domain and service tests**

Run: `npm test`

Expected: PASS for scoring, analytics, and store tests.

- [ ] **Step 3: Commit mock recognition adapter**

```bash
git add src/services/mockRecognition.ts
git commit -m "feat: add mock target recognition adapter"
```

## Task 6: Editable Target Face Component

**Files:**
- Create: `src/components/TargetFace.tsx`
- Create: `src/components/TargetFace.test.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Write failing interaction test**

Create `src/components/TargetFace.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ArrowHit } from "../domain/types";
import { TargetFace } from "./TargetFace";

const hits: ArrowHit[] = [
  { id: "a1", arrowNumber: 1, xNormalized: 0, yNormalized: 0, score: 10, confidence: 0.9, source: "auto", corrected: false }
];

describe("TargetFace", () => {
  it("calls onAddHit when the editable target is clicked", async () => {
    const onAddHit = vi.fn();
    render(<TargetFace hits={hits} editable onAddHit={onAddHit} onMoveHit={vi.fn()} onDeleteHit={vi.fn()} />);
    await userEvent.click(screen.getByLabelText("editable target face"));
    expect(onAddHit).toHaveBeenCalled();
  });

  it("calls onDeleteHit when a hit marker is clicked", async () => {
    const onDeleteHit = vi.fn();
    render(<TargetFace hits={hits} editable onAddHit={vi.fn()} onMoveHit={vi.fn()} onDeleteHit={onDeleteHit} />);
    await userEvent.click(screen.getByLabelText("arrow 1 score 10"));
    expect(onDeleteHit).toHaveBeenCalledWith("a1");
  });
});
```

- [ ] **Step 2: Run target component test and confirm failure**

Run: `npm test -- src/components/TargetFace.test.tsx`

Expected: FAIL because `TargetFace.tsx` does not exist.

- [ ] **Step 3: Implement editable target face**

Create `src/components/TargetFace.tsx`:

```tsx
import type { MouseEvent } from "react";
import type { ArrowHit } from "../domain/types";

interface TargetFaceProps {
  hits: ArrowHit[];
  editable?: boolean;
  onAddHit?: (x: number, y: number) => void;
  onMoveHit?: (id: string, x: number, y: number) => void;
  onDeleteHit?: (id: string) => void;
}

const rings = [
  { radius: 50, fill: "#f4f1df" },
  { radius: 45, fill: "#f4f1df" },
  { radius: 40, fill: "#1e2632" },
  { radius: 35, fill: "#1e2632" },
  { radius: 30, fill: "#2769a6" },
  { radius: 25, fill: "#2769a6" },
  { radius: 20, fill: "#cc2936" },
  { radius: 15, fill: "#cc2936" },
  { radius: 10, fill: "#f6c945" },
  { radius: 5, fill: "#f6c945" }
];

function normalizeFromSvg(clientX: number, clientY: number, target: SVGSVGElement): { x: number; y: number } {
  const rect = target.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width - 0.5) * 2;
  const y = ((clientY - rect.top) / rect.height - 0.5) * 2;
  return {
    x: Math.max(-1, Math.min(1, x)),
    y: Math.max(-1, Math.min(1, y))
  };
}

export function TargetFace({ hits, editable = false, onAddHit, onDeleteHit }: TargetFaceProps) {
  function handleTargetClick(event: MouseEvent<SVGSVGElement>) {
    if (!editable || !onAddHit || event.target !== event.currentTarget) {
      return;
    }
    const point = normalizeFromSvg(event.clientX, event.clientY, event.currentTarget);
    onAddHit(point.x, point.y);
  }

  return (
    <svg className="targetFace" viewBox="-50 -50 100 100" role="img" aria-label={editable ? "editable target face" : "target face"} onClick={handleTargetClick}>
      {rings.map((ring, index) => (
        <circle key={index} cx="0" cy="0" r={ring.radius} fill={ring.fill} stroke="#17201b" strokeWidth="0.35" />
      ))}
      <line x1="-50" y1="0" x2="50" y2="0" stroke="#17201b" strokeWidth="0.25" opacity="0.35" />
      <line x1="0" y1="-50" x2="0" y2="50" stroke="#17201b" strokeWidth="0.25" opacity="0.35" />
      {hits.map((hit) => (
        <g
          key={hit.id}
          transform={`translate(${hit.xNormalized * 50} ${hit.yNormalized * 50})`}
          role="button"
          tabIndex={0}
          aria-label={`arrow ${hit.arrowNumber} score ${hit.score}`}
          onClick={() => onDeleteHit?.(hit.id)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              onDeleteHit?.(hit.id);
            }
          }}
          className="svgHitButton"
        >
          <circle r="3.2" fill="#ffffff" stroke="#17201b" strokeWidth="0.75" />
          <text y="1.5" textAnchor="middle" fontSize="4" fontWeight="700" fill="#17201b">{hit.arrowNumber}</text>
        </g>
      ))}
    </svg>
  );
}
```

- [ ] **Step 4: Add target styling**

Append to `src/styles.css`:

```css
.targetFace {
  width: min(100%, 520px);
  aspect-ratio: 1;
  display: block;
  touch-action: none;
}

.svgHitButton {
  cursor: pointer;
}
```

- [ ] **Step 5: Verify target component test passes**

Run: `npm test -- src/components/TargetFace.test.tsx`

Expected: PASS.

- [ ] **Step 6: Commit target component**

```bash
git add src/components/TargetFace.tsx src/components/TargetFace.test.tsx src/styles.css
git commit -m "feat: add editable target face"
```

## Task 7: Session Form, Recognition Review, and Summary UI

**Files:**
- Create: `src/components/SessionForm.tsx`
- Create: `src/components/RecognitionReview.tsx`
- Create: `src/components/TrainingSummary.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Create session form**

Create `src/components/SessionForm.tsx`:

```tsx
import { useState } from "react";
import type { BowType } from "../domain/types";

interface SessionFormProps {
  onCreate: (input: { distanceMeters: number; bowType: BowType; arrowsPerEnd: number; notes: string }) => void;
}

export function SessionForm({ onCreate }: SessionFormProps) {
  const [distanceMeters, setDistanceMeters] = useState(18);
  const [bowType, setBowType] = useState<BowType>("recurve");
  const [arrowsPerEnd, setArrowsPerEnd] = useState(6);
  const [notes, setNotes] = useState("");

  return (
    <form className="panel formGrid" onSubmit={(event) => {
      event.preventDefault();
      onCreate({ distanceMeters, bowType, arrowsPerEnd, notes });
    }}>
      <label>
        Distance
        <input type="number" min="1" value={distanceMeters} onChange={(event) => setDistanceMeters(Number(event.target.value))} />
      </label>
      <label>
        Bow type
        <select value={bowType} onChange={(event) => setBowType(event.target.value as BowType)}>
          <option value="recurve">Recurve</option>
          <option value="compound">Compound</option>
          <option value="traditional">Traditional</option>
        </select>
      </label>
      <label>
        Arrows per end
        <input type="number" min="1" max="12" value={arrowsPerEnd} onChange={(event) => setArrowsPerEnd(Number(event.target.value))} />
      </label>
      <label className="wideField">
        Notes
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
      </label>
      <button type="submit" className="primaryButton">Start training</button>
    </form>
  );
}
```

- [ ] **Step 2: Create recognition review component**

Create `src/components/RecognitionReview.tsx`:

```tsx
import { useState } from "react";
import { createArrowHit, createTargetEnd } from "../domain/sessionFactory";
import { calculateScore } from "../domain/targetScoring";
import type { ArrowHit, TargetEnd } from "../domain/types";
import { recognizeTargetPhoto } from "../services/mockRecognition";
import { TargetFace } from "./TargetFace";

interface RecognitionReviewProps {
  arrowsPerEnd: number;
  nextEndNumber: number;
  onSave: (end: TargetEnd) => void;
}

export function RecognitionReview({ arrowsPerEnd, nextEndNumber, onSave }: RecognitionReviewProps) {
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [hits, setHits] = useState<ArrowHit[]>([]);
  const [message, setMessage] = useState("Upload a target photo to simulate detection.");

  async function handlePhoto(file: File) {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      setPhotoDataUrl(dataUrl);
      const result = await recognizeTargetPhoto(arrowsPerEnd);
      setHits(result.hits);
      setMessage(result.status === "needsReview" ? "Detection completed with low-confidence points. Review before saving." : "Detection completed. Review before saving.");
    };
    reader.readAsDataURL(file);
  }

  function addHit(x: number, y: number) {
    const nextNumber = hits.length + 1;
    setHits([
      ...hits,
      createArrowHit({
        arrowNumber: nextNumber,
        xNormalized: x,
        yNormalized: y,
        score: calculateScore({ x, y }),
        confidence: 1,
        source: "manualPoint",
        corrected: false
      })
    ]);
  }

  function deleteHit(id: string) {
    setHits(hits.filter((hit) => hit.id !== id));
  }

  function saveEnd() {
    onSave(createTargetEnd(nextEndNumber, hits, photoDataUrl));
    setHits([]);
    setPhotoDataUrl(undefined);
    setMessage("End saved. Upload another target photo.");
  }

  return (
    <section className="panel reviewGrid">
      <div>
        <label className="fileInput">
          Target photo
          <input type="file" accept="image/*" onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void handlePhoto(file);
            }
          }} />
        </label>
        {photoDataUrl && <img className="photoPreview" src={photoDataUrl} alt="Uploaded target" />}
        <p className="statusText">{message}</p>
      </div>
      <div>
        <TargetFace hits={hits} editable onAddHit={addHit} onDeleteHit={deleteHit} />
        <div className="actionRow">
          <button type="button" onClick={() => setHits([])} className="secondaryButton">Clear points</button>
          <button type="button" onClick={saveEnd} className="primaryButton" disabled={hits.length === 0}>Save end</button>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Create training summary**

Create `src/components/TrainingSummary.tsx`:

```tsx
import { calculateSessionStats, summarizeEnd } from "../domain/analytics";
import type { TrainingSession } from "../domain/types";
import { TargetFace } from "./TargetFace";

interface TrainingSummaryProps {
  session: TrainingSession;
}

export function TrainingSummary({ session }: TrainingSummaryProps) {
  const stats = calculateSessionStats(session);
  const latestEnd = session.ends[0];
  const latestSummary = latestEnd ? summarizeEnd(latestEnd) : undefined;

  return (
    <section className="panel">
      <h2>Training summary</h2>
      <div className="metricGrid">
        <div><span>Total</span><strong>{stats.totalScore}</strong></div>
        <div><span>Average</span><strong>{stats.averageArrowScore.toFixed(1)}</strong></div>
        <div><span>Ends</span><strong>{stats.endCount}</strong></div>
        <div><span>Arrows</span><strong>{stats.arrowCount}</strong></div>
      </div>
      {latestEnd && latestSummary && (
        <div className="latestEnd">
          <div>
            <h3>Latest end</h3>
            <p>Score {latestSummary.totalScore}, grouping {latestSummary.groupingRadius.toFixed(2)}, offset X {latestSummary.centerOffset.x.toFixed(2)} / Y {latestSummary.centerOffset.y.toFixed(2)}</p>
          </div>
          <TargetFace hits={latestEnd.hits} />
        </div>
      )}
    </section>
  );
}
```

- [ ] **Step 4: Add UI styling**

Append to `src/styles.css`:

```css
.contentGrid {
  display: grid;
  grid-template-columns: minmax(280px, 420px) minmax(0, 1fr);
  gap: 20px;
  padding: 24px;
}

.panel {
  background: #ffffff;
  border: 1px solid #d9dfd5;
  border-radius: 8px;
  padding: 18px;
}

.formGrid {
  display: grid;
  gap: 14px;
}

.formGrid label,
.fileInput {
  display: grid;
  gap: 6px;
  color: #35423b;
  font-weight: 700;
}

input,
select,
textarea {
  width: 100%;
  border: 1px solid #b9c4ba;
  border-radius: 6px;
  padding: 10px 12px;
  background: #fbfcfa;
  color: #17201b;
}

textarea {
  min-height: 82px;
  resize: vertical;
}

.primaryButton,
.secondaryButton {
  border: 0;
  border-radius: 6px;
  padding: 10px 14px;
  cursor: pointer;
  font-weight: 800;
}

.primaryButton {
  background: #1d6b54;
  color: #ffffff;
}

.primaryButton:disabled {
  background: #9bb0a7;
  cursor: not-allowed;
}

.secondaryButton {
  background: #e8ece5;
  color: #17201b;
}

.reviewGrid {
  display: grid;
  grid-template-columns: minmax(240px, 360px) minmax(280px, 1fr);
  gap: 20px;
}

.photoPreview {
  width: 100%;
  max-height: 280px;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid #d9dfd5;
  background: #eef2ed;
}

.statusText {
  color: #526059;
  line-height: 1.45;
}

.actionRow {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.metricGrid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.metricGrid div {
  border: 1px solid #d9dfd5;
  border-radius: 8px;
  padding: 12px;
  background: #f7f9f5;
}

.metricGrid span {
  display: block;
  color: #526059;
  font-size: 0.82rem;
}

.metricGrid strong {
  display: block;
  margin-top: 4px;
  font-size: 1.4rem;
}

.latestEnd {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) minmax(220px, 360px);
  gap: 16px;
  align-items: center;
  margin-top: 18px;
}

@media (max-width: 860px) {
  .contentGrid,
  .reviewGrid,
  .latestEnd {
    grid-template-columns: 1fr;
  }

  .metricGrid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
```

- [ ] **Step 5: Run tests**

Run: `npm test`

Expected: PASS.

- [ ] **Step 6: Commit UI components**

```bash
git add src/components/SessionForm.tsx src/components/RecognitionReview.tsx src/components/TrainingSummary.tsx src/styles.css
git commit -m "feat: add training workflow components"
```

## Task 8: Wire App Workflow

**Files:**
- Modify: `src/App.tsx`
- Create: `src/App.test.tsx`

- [ ] **Step 1: Write failing workflow test**

Create `src/App.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

describe("App workflow", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("creates a training session from the start form", async () => {
    render(<App />);
    await userEvent.click(screen.getByRole("button", { name: /start training/i }));
    expect(screen.getByText(/training summary/i)).toBeInTheDocument();
    expect(screen.getByText(/upload a target photo/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run workflow test and confirm failure**

Run: `npm test -- src/App.test.tsx`

Expected: FAIL because `App.tsx` still renders only the static hero.

- [ ] **Step 3: Implement app workflow**

Replace `src/App.tsx` with:

```tsx
import { useEffect, useState } from "react";
import { createTrainingSession } from "./domain/sessionFactory";
import type { TargetEnd, TrainingSession } from "./domain/types";
import { RecognitionReview } from "./components/RecognitionReview";
import { SessionForm } from "./components/SessionForm";
import { TrainingSummary } from "./components/TrainingSummary";
import { loadSessions, saveSession } from "./services/sessionStore";

export default function App() {
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [activeSession, setActiveSession] = useState<TrainingSession | undefined>();

  useEffect(() => {
    const storedSessions = loadSessions();
    setSessions(storedSessions);
    setActiveSession(storedSessions[0]);
  }, []);

  function handleCreate(input: Parameters<typeof createTrainingSession>[0]) {
    const session = createTrainingSession(input);
    saveSession(session);
    setSessions([session, ...sessions]);
    setActiveSession(session);
  }

  function handleSaveEnd(end: TargetEnd) {
    if (!activeSession) {
      return;
    }
    const updatedSession: TrainingSession = {
      ...activeSession,
      ends: [end, ...activeSession.ends],
      updatedAt: new Date().toISOString()
    };
    saveSession(updatedSession);
    setActiveSession(updatedSession);
    setSessions((currentSessions) => currentSessions.map((session) => (session.id === updatedSession.id ? updatedSession : session)));
  }

  return (
    <main className="appShell">
      <section className="heroBand">
        <p className="eyebrow">Aim the Gold</p>
        <h1>Photo target training prototype</h1>
        <p className="lede">Create a session, review detected arrow hits, correct them, and save training analytics.</p>
      </section>

      <section className="contentGrid">
        <div>
          <SessionForm onCreate={handleCreate} />
          {sessions.length > 0 && (
            <section className="panel sessionList">
              <h2>Recent sessions</h2>
              {sessions.map((session) => (
                <button key={session.id} type="button" className="sessionButton" onClick={() => setActiveSession(session)}>
                  {session.date} · {session.distanceMeters}m · {session.bowType}
                </button>
              ))}
            </section>
          )}
        </div>

        <div className="mainFlow">
          {activeSession ? (
            <>
              <TrainingSummary session={activeSession} />
              <RecognitionReview arrowsPerEnd={activeSession.arrowsPerEnd} nextEndNumber={activeSession.ends.length + 1} onSave={handleSaveEnd} />
            </>
          ) : (
            <section className="panel emptyState">
              <h2>Start a training session</h2>
              <p>Set the distance, bow type, and arrows per end to begin recording target photos.</p>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Add app workflow styling**

Append to `src/styles.css`:

```css
.mainFlow {
  display: grid;
  gap: 20px;
}

.sessionList {
  margin-top: 16px;
}

.sessionButton {
  width: 100%;
  display: block;
  margin-top: 8px;
  border: 1px solid #d9dfd5;
  border-radius: 6px;
  padding: 10px 12px;
  background: #fbfcfa;
  color: #17201b;
  text-align: left;
  cursor: pointer;
}

.emptyState {
  min-height: 220px;
  display: grid;
  align-content: center;
}
```

- [ ] **Step 5: Verify workflow test passes**

Run: `npm test -- src/App.test.tsx`

Expected: PASS.

- [ ] **Step 6: Run full verification**

Run: `npm test`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

- [ ] **Step 7: Commit wired app**

```bash
git add src/App.tsx src/App.test.tsx src/styles.css
git commit -m "feat: wire target training workflow"
```

## Task 9: Manual QA and GitHub Push

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Update README with local run instructions**

Replace `README.md` with:

````md
# Aim the Gold

Aim the Gold is an archery training app prototype focused on fast photo-assisted target recording.

## Current Prototype

The first runnable prototype supports:

- Creating a training session.
- Simulating photo-based target recognition.
- Reviewing arrow hit points on a standard round 10-ring target.
- Adding or deleting hit points manually.
- Saving ends to local browser storage.
- Viewing score, arrow count, end count, grouping, and center offset analytics.

## Run Locally

```bash
npm install
npm run dev
```

## Verify

```bash
npm test
npm run build
```
````

- [ ] **Step 2: Run complete verification**

Run: `npm test`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

- [ ] **Step 3: Start local dev server**

Run: `npm run dev`

Expected: Vite starts and prints a local URL, usually `http://127.0.0.1:5173/`.

- [ ] **Step 4: Manual browser QA**

Open the printed local URL and verify:

- The page loads without console errors.
- The start form creates a session.
- Uploading any image shows a photo preview.
- Mock detection creates numbered arrow points.
- Clicking the target adds another point.
- Clicking an existing point deletes it.
- Saving an end updates the training summary.
- Refreshing the page keeps the saved session.

- [ ] **Step 5: Commit README update**

```bash
git add README.md
git commit -m "docs: describe prototype workflow"
```

- [ ] **Step 6: Push after user approval**

Ask the user for approval before pushing.

Run only after approval: `git push`

Expected: local commits are pushed to `origin/main`.

## Self-Review

Spec coverage:

- Standard round 10-ring target: Task 2 and Task 6.
- Training session setup: Task 3 and Task 7.
- Photo entry: Task 7 uses image upload and photo preview.
- Automatic detection: Task 5 provides a mock recognition adapter with the same interface the real service can replace.
- Manual correction: Task 6 and Task 7 support adding and deleting points. Dragging is not included in this first prototype plan because click-to-add and click-to-delete are enough to test the review loop; dragging should be the first follow-up UI improvement.
- Save training records: Task 4 and Task 8.
- Basic analytics: Task 3 and Task 7.
- History: Task 8 supports recent sessions and persisted local sessions.

Known follow-up plans:

- Add drag-to-move hit correction.
- Replace mock recognition with OpenCV target/ring detection service.
- Add a true mobile app shell or convert the browser prototype into a PWA.
- Add richer session history charts.
