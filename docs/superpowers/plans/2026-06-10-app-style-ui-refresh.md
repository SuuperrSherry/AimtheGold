# App-Style UI Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refresh the prototype UI so it feels like a focused archery training app while preserving the existing workflow.

**Architecture:** Keep React state and domain services unchanged. Update presentational component markup and the shared stylesheet, using the existing `lucide-react` dependency for app-style action icons.

**Tech Stack:** React, TypeScript, Vite, Vitest, Testing Library, lucide-react, plain CSS.

---

## File Structure

- Modify: `src/App.tsx` - Replace the large hero with a compact app header and active-session context.
- Modify: `src/components/SessionForm.tsx` - Add app-style copy and a start icon without changing form behavior.
- Modify: `src/components/RecognitionReview.tsx` - Add upload/save/clear icons and better review panel structure without changing recognition behavior.
- Modify: `src/components/TrainingSummary.tsx` - Improve metric labels and latest-end presentation without changing analytics.
- Modify: `src/styles.css` - Add visual tokens, app shell layout, polished controls, responsive behavior.
- Verify: existing tests in `src/**/*.test.ts(x)` should continue to pass.

## Task 1: App Shell And Header

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Replace hero treatment**

Change the top area from a large marketing-style hero to a compact app header with product name, prototype label, and local status.

- [ ] **Step 2: Add active-session context**

When `activeSession` exists, show a small context row above the main panels with distance, bow type, and arrows per end.

- [ ] **Step 3: Verify App tests**

Run: `npm test -- src/App.test.tsx`
Expected: PASS.

## Task 2: Component Polish

**Files:**
- Modify: `src/components/SessionForm.tsx`
- Modify: `src/components/RecognitionReview.tsx`
- Modify: `src/components/TrainingSummary.tsx`

- [ ] **Step 1: Add action icons**

Use `lucide-react` icons for start, upload, clear, save, and summary affordances.

- [ ] **Step 2: Improve panel copy and structure**

Keep all existing labels and button accessible names intact, while adding app-style eyebrow/helper text where useful.

- [ ] **Step 3: Verify component tests**

Run: `npm test -- src/components/SessionForm.test.tsx src/components/RecognitionReview.test.tsx src/components/TargetFace.test.tsx`
Expected: PASS.

## Task 3: Visual System CSS

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Add design tokens**

Define colors, borders, shadows, and surfaces in `:root`.

- [ ] **Step 2: Refresh layout and controls**

Update panels, buttons, inputs, upload preview, session list, metrics, and responsive rules.

- [ ] **Step 3: Full verification**

Run: `npm test`
Expected: PASS.

Run: `npm run build`
Expected: PASS.

## Task 4: Commit

**Files:**
- Modify: all changed UI files.

- [ ] **Step 1: Commit UI refresh**

Run:

```bash
git add src/App.tsx src/components/SessionForm.tsx src/components/RecognitionReview.tsx src/components/TrainingSummary.tsx src/styles.css docs/superpowers/plans/2026-06-10-app-style-ui-refresh.md
git commit -m "style: refresh app interface"
```
