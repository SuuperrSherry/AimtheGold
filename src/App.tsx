import { useState } from "react";
import { RecognitionReview } from "./components/RecognitionReview";
import { SessionForm, type SessionFormValues } from "./components/SessionForm";
import { TrainingSummary } from "./components/TrainingSummary";
import { createTrainingSession } from "./domain/sessionFactory";
import type { TargetEnd, TrainingSession } from "./domain/types";
import { loadSessions, saveSession } from "./services/sessionStore";

export default function App() {
  const [activeSession, setActiveSession] = useState<TrainingSession | undefined>(() => loadSessions()[0]);

  function handleCreateSession(values: SessionFormValues) {
    const nextSession = createTrainingSession(values);
    saveSession(nextSession);
    setActiveSession(nextSession);
  }

  function handleSaveEnd(end: TargetEnd) {
    setActiveSession((currentSession) => {
      if (!currentSession) {
        return currentSession;
      }

      const updatedSession: TrainingSession = {
        ...currentSession,
        ends: [end, ...currentSession.ends],
        updatedAt: new Date().toISOString()
      };

      saveSession(updatedSession);
      return updatedSession;
    });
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
        <SessionForm onSubmit={handleCreateSession} />

        <div className="mainFlow">
          {activeSession ? (
            <>
              <TrainingSummary session={activeSession} />
              <RecognitionReview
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
