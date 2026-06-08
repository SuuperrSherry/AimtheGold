# Aim the Gold Photo Target Training App Design

## Summary

Aim the Gold is a mobile-first archery training app for hobbyist archers. The first version focuses on one high-value workflow: recording a standard round 10-ring target quickly from a photo. The app detects the target face and arrow hit points, calculates scores, lets the user correct the result by dragging, adding, or deleting points, and saves the confirmed data as a training log.

The product should feel like a practical training companion rather than a broad social network in the first release. Later versions can add more target types, action video analysis, coaching feedback, training video recommendations, and community sharing.

## Product Goal

The main goal is to make recording a group of arrows faster than paper scoring or manual app entry while preserving enough point-level data to support meaningful training analysis.

Success means a user can:

- Start a training session with minimal setup.
- Photograph a standard 10-ring target after shooting an end.
- Receive automatically detected arrow hit points and scores.
- Correct any detection mistakes in a few seconds.
- Save the end into a session history.
- Review score trends, grouping, center offset, and training frequency.

## Target User

The first target user is an archery hobbyist who trains independently or at a club and wants easier record keeping. They may not have a coach present, may not want to manually enter every arrow score, and may be willing to review an AI-assisted result if the correction workflow is fast.

The first version is not optimized for tournament administration, professional coach dashboards, or club management. Those can become later product modules.

## MVP Scope

The MVP supports:

- Standard round 10-ring target face.
- Mobile photo capture or image upload.
- Automatic target circle and ring detection.
- Automatic arrow hole or arrow endpoint detection.
- Per-arrow score calculation.
- Manual correction of detected points.
- Manual fallback entry if photo detection fails.
- Training sessions with distance, bow type, target type, date, and notes.
- End-level records with target photo, hit points, scores, and total score.
- Basic analytics: total score, average arrow score, grouping, center offset, and training trend.

The MVP does not support:

- Indoor 3-spot targets.
- Custom target faces.
- Real-time camera scoring.
- Full AI action correction from video.
- Public social feeds.
- Paid coaching workflows.
- Competition-grade rule enforcement.

## User Flow

1. The user starts a new training session.
2. The user selects distance, bow type, target type, and arrows per end.
3. After shooting an end, the user opens photo entry.
4. The user takes a photo of the target or selects an existing image.
5. The app detects the target face, target center, scoring rings, and arrow hit points.
6. The app shows an editable target overlay with numbered hit points and calculated scores.
7. The user confirms, drags points, adds missing points, deletes false positives, or switches to manual entry.
8. The user saves the end.
9. The training detail screen updates total score, average score, grouping, and center offset.
10. The user reviews trends across sessions from the history screen.

## Core Screens

### Home

Shows today's training summary, recent sessions, training frequency, and a primary action to start or continue training.

### New Training

Collects only the setup required for useful analysis:

- Distance.
- Bow type.
- Target type.
- Arrows per end.
- Optional notes.

### Photo Entry

Handles camera capture or image selection. It should guide the user to keep the target visible and avoid heavy blur, but it should not require a rigid setup.

### Recognition Review

Displays the target photo with an overlay:

- Detected rings.
- Detected hit points.
- Per-arrow numbering.
- Per-arrow score.
- End total score.
- Confidence warning when recognition is uncertain.

Controls:

- Drag a hit point to correct position.
- Tap to add a missing hit point.
- Select and delete a false point.
- Change a score manually when needed.
- Retry recognition.
- Switch to manual entry.
- Confirm and save.

### Manual Entry

Supports two fallback modes:

- Point mode: user taps hit points on a target graphic.
- Score mode: user enters scores directly without coordinates.

Point mode is preferred because it preserves grouping and offset analysis. Score mode exists for convenience when the user cannot photograph the target.

### Training Detail

Shows:

- Session metadata.
- End list.
- Total score.
- Average arrow score.
- Best end.
- Grouping radius.
- Center offset.
- Target heatmap or hit plot.
- Notes.

### History

Shows:

- Training frequency.
- Score trend.
- Average arrow score trend.
- Grouping trend.
- Distance and bow type filters.

## Data Model

### User

- id
- displayName
- createdAt

### TrainingSession

- id
- userId
- date
- distanceMeters
- bowType
- targetTemplateId
- arrowsPerEnd
- notes
- createdAt
- updatedAt

### TargetEnd

- id
- sessionId
- endNumber
- photoId
- totalScore
- averageScore
- detectionStatus
- createdAt
- updatedAt

### ArrowHit

- id
- endId
- arrowNumber
- xNormalized
- yNormalized
- score
- confidence
- source
- corrected
- createdAt
- updatedAt

`xNormalized` and `yNormalized` are target-relative coordinates, not raw image pixels. This keeps saved hit points usable even if the source image is resized or corrected.

`source` is one of:

- auto
- manualPoint
- manualScore

### TargetPhoto

- id
- userId
- storageUrl
- width
- height
- captureMetadata
- createdAt

### TargetTemplate

- id
- name
- ringCount
- scoringRules
- ringRadii
- supported

The MVP ships with one supported template: standard round 10-ring target. Future templates can add 3-spot and custom targets without changing the core session and hit-point model.

## Image Recognition Pipeline

The photo recognition pipeline has these stages:

1. Image preprocessing: resize, normalize color, reduce noise, and correct obvious rotation.
2. Target detection: locate the round target face and estimate the outer ring boundary.
3. Ring detection: estimate center and ring radii from visible ring geometry.
4. Perspective correction: map the photographed target into target-relative coordinates.
5. Hit detection: identify likely arrow holes or arrow endpoints.
6. Score calculation: convert each hit point into a score based on distance from center.
7. Confidence scoring: mark low-certainty detections for user review.
8. Review payload generation: return image overlay data to the app.

The first working version can combine classical computer vision and lightweight object detection:

- OpenCV for target circle, ring, contour, and perspective work.
- A small object detection model for arrow holes or arrow endpoints if classical detection is not robust enough.
- Human review as a required confirmation step.

The app should not promise perfect automatic scoring. It should promise fast assisted recording with easy correction.

## Manual Correction Behavior

Manual correction is part of the primary workflow, not an error state.

Rules:

- Dragging a point updates its normalized coordinates and recalculates score.
- Adding a point assigns the next arrow number by default.
- Deleting a point renumbers only if the user chooses automatic renumbering.
- Manual score edits are allowed but should mark the hit as `manualScore` if coordinates no longer determine the score.
- Corrected auto detections remain `source = auto` and set `corrected = true`.

## Analytics

The first analytics layer should be simple and useful:

- Total session score.
- Average arrow score.
- Best and worst end.
- Grouping radius.
- Center offset from target center.
- Horizontal and vertical bias.
- Training frequency by week.
- Score trend over time.

These metrics depend on saved hit coordinates. If an end is entered only by score, it contributes to score trends but not grouping or offset analytics.

## Architecture

### Mobile App

The mobile app owns the user workflow:

- Session creation.
- Photo capture.
- Recognition review.
- Manual correction.
- Session and history views.

Good implementation choices include Flutter or React Native. Flutter is attractive for custom target overlays because it gives strong control over drawing, gestures, and cross-platform consistency. React Native is attractive if the team already knows JavaScript and wants a large ecosystem.

### Backend

The backend owns persistent data, image storage, and recognition orchestration:

- Authentication.
- Training data.
- Photo storage.
- Recognition job creation.
- Recognition result storage.

Supabase or Firebase can work for the first version. Supabase is a strong fit if PostgreSQL and relational training data are important from day one.

### Recognition Service

The recognition service can start as a separate Python service:

- Receives image reference or uploaded image.
- Runs OpenCV and detection logic.
- Returns target geometry, hit points, scores, and confidence.

Keeping recognition separate from the app backend makes it easier to improve the model later without rewriting the mobile app.

## Error Handling

The app should handle these cases clearly:

- Target not found: show the photo and offer manual point entry.
- Rings uncertain: show detected rings as editable and ask user to confirm target center.
- Too few or too many hits detected: let the user add or delete points before saving.
- Low confidence hit: visually mark the point and ask for review.
- Upload failure: allow retry and preserve the local photo.
- Offline training: allow manual entry locally and sync later if the app supports offline mode.

Recognition failure should never block training record creation.

## Testing Strategy

### Product Tests

- User can create a session.
- User can add an end from photo.
- User can correct detected hit points.
- User can save an end after recognition failure through manual entry.
- History updates after saving.

### Recognition Tests

- Clean straight-on target photo.
- Angled target photo.
- Low-light photo.
- Partially damaged target face.
- Hit points near ring boundaries.
- Missing hit detection.
- False positive hit detection.

### Data Tests

- Score recalculates when coordinates change.
- Manual score entry does not produce false grouping analytics.
- Session totals update when ends are edited.
- Target template scoring rules are applied consistently.

## Expansion Path

### Version 2

- Indoor 3-spot target support.
- Better model-assisted arrow hole detection.
- Local drafts and offline sync.
- Shareable training cards.

### Version 3

- Action video upload linked to a training session.
- Slow-motion review and coach-style annotations.
- Pose estimation for stance, draw, anchor, release, and follow-through signals.
- Personalized drill recommendations based on target pattern and video notes.

### Version 4

- Community spaces.
- Training challenges.
- Coach feedback threads.
- Curated training video library.
- Club or small-team dashboards.

## Key Product Principle

The product wins only if recording an end is faster than paper scoring. Automatic recognition is valuable, but the correction workflow is equally important. The user should feel that even imperfect recognition saves time because fixing the result is quick and obvious.
