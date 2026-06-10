# App-Style UI Refresh Design

## Goal

Make the current Aim the Gold prototype feel more like a focused training app instead of a plain web form, without changing the core workflow or data model.

## Visual Direction

Use a quiet training-console layout:

- A compact top app bar with the product name, current prototype mode, and a simple local-storage status.
- A left control column for starting sessions and switching recent sessions.
- A main work area for training summary and target/photo review.
- A palette built from neutral surfaces, deep green actions, warm gold highlights, and small target-inspired red/blue accents.
- Slightly richer panels, buttons, inputs, and status treatments while keeping cards at 8px radius or less.

## Component Changes

`App`
- Replace the large hero band with a compact app header.
- Add small session context copy near the main work area when a session is active.
- Keep recent sessions in the side column.

`SessionForm`
- Keep the existing fields and behavior.
- Improve labels, helper copy, and button presentation.
- Add a start/play icon to the primary action.

`RecognitionReview`
- Keep photo upload, mock detection, manual add/delete, clear, and save behavior unchanged.
- Make the upload area and action row feel like app controls.
- Add upload, clear, and save icons.

`TrainingSummary`
- Keep existing metrics.
- Make the metric grid feel more like an app dashboard with better labels and visual hierarchy.

`styles.css`
- Introduce design tokens for colors, borders, shadows, and surfaces.
- Improve responsive behavior for desktop and mobile.
- Avoid marketing-page hero treatment and decorative blobs.

## Testing

This is a visual refresh, so existing behavior tests should continue to pass unchanged. Run:

- `npm test`
- `npm run build`

Manual QA should confirm:

- The app loads at the local Vite URL.
- Creating a session still reveals summary and recognition review.
- Upload, manual hit edits, save, and recent session switching still work.
- Layout remains readable on narrow viewport widths.
