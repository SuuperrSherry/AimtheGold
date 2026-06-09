import { useState } from "react";
import { RecognitionReview } from "./components/RecognitionReview";
import { SessionForm, type SessionFormValues } from "./components/SessionForm";
import { TrainingSummary } from "./components/TrainingSummary";
import { createTrainingSession } from "./domain/sessionFactory";
import type { TargetEnd, TrainingSession } from "./domain/types";
import { loadSessions, saveSession } from "./services/sessionStore";

export default function App() {
  const [activeSession, setActiveSession] = useState<TrainingSession | undefined>(() => loadSessions()[0]);
  const [saveNotice, setSaveNotice] = useState<string | undefined>();

  function saveSessionWithFallback(session: TrainingSession): TrainingSession {
    try {
      saveSession(session);
      setSaveNotice(undefined);
      return session;
    } catch {
      const sessionWithoutPhoto: TrainingSession = {
        ...session,
        ends: session.ends.map((end, index) =>
          index === 0 ? { ...end, photoDataUrl: undefined } : end
        )
      };

      try {
        saveSession(sessionWithoutPhoto);
        setSaveNotice("Saved without photo to fit storage.");
        return sessionWithoutPhoto;
      } catch {
        setSaveNotice("Could not save photo locally; score stayed in session.");
        return session;
      }
    }
  }

  function handleCreateSession(values: SessionFormValues) {
    const nextSession = createTrainingSession(values);
    saveSession(nextSession);
    setSaveNotice(undefined);
    setActiveSession(nextSession);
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

    setActiveSession(saveSessionWithFallback(updatedSession));
  }

  return (
    <main className="appShell">
      <section className="heroBand">
        <p className="eyebrow">Aim the Gold</p>
        <h1>Photo target training prototype</h1>
        <p className="lede">
          Create a session, review detected arrow hits, correct them, and save training analytics.
        </p>
      </section>

      <section className="contentGrid">
        <SessionForm onCreate={handleCreateSession} />

        <div className="mainFlow">
          {saveNotice ? <p className="statusText" aria-live="polite">{saveNotice}</p> : null}
          {activeSession ? (
            <>
              <TrainingSummary session={activeSession} />
              <RecognitionReview
                key={activeSession.id}
                arrowsPerEnd={activeSession.arrowsPerEnd}
                nextEndNumber={activeSession.ends.length + 1}
                onSave={handleSaveEnd}
              />
            </>
          ) : (
            <section className="panel emptyState">
              <h2>Start a session</h2>
              <p>Set the distance, bow type, and arrows per end to begin recording target photos.</p>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
