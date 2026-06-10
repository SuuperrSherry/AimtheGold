import { useState } from "react";
import { Activity, Database, Target } from "lucide-react";
import { RecognitionReview } from "./components/RecognitionReview";
import { SessionForm, type SessionFormValues } from "./components/SessionForm";
import { TrainingSummary } from "./components/TrainingSummary";
import { createTrainingSession } from "./domain/sessionFactory";
import type { TargetEnd, TrainingSession } from "./domain/types";
import { loadSessions, saveSession } from "./services/sessionStore";

interface SessionState {
  sessions: TrainingSession[];
  activeSession?: TrainingSession;
}

function createInitialSessionState(): SessionState {
  const sessions = loadSessions();

  return {
    sessions,
    activeSession: sessions[0]
  };
}

function upsertSession(sessions: TrainingSession[], session: TrainingSession): TrainingSession[] {
  return [session, ...sessions.filter((item) => item.id !== session.id)];
}

function formatBowType(bowType: TrainingSession["bowType"]): string {
  return bowType.charAt(0).toUpperCase() + bowType.slice(1);
}

function formatEndCount(endCount: number): string {
  return `${endCount} ${endCount === 1 ? "end" : "ends"}`;
}

export default function App() {
  const [{ sessions, activeSession }, setSessionState] = useState<SessionState>(createInitialSessionState);
  const [saveNotice, setSaveNotice] = useState<string | undefined>();

  function commitSession(session: TrainingSession) {
    setSessionState((currentState) => ({
      sessions: upsertSession(currentState.sessions, session),
      activeSession: session
    }));
  }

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
    commitSession(nextSession);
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

    commitSession(saveSessionWithFallback(updatedSession));
  }

  function handleSelectSession(sessionId: string) {
    setSessionState((currentState) => ({
      ...currentState,
      activeSession: currentState.sessions.find((session) => session.id === sessionId) ?? currentState.activeSession
    }));
    setSaveNotice(undefined);
  }

  return (
    <main className="appShell">
      <header className="appHeader">
        <div className="brandCluster">
          <span className="brandMark" aria-hidden="true">
            <Target size={24} strokeWidth={2.4} />
          </span>
          <div>
            <p className="eyebrow">Aim the Gold</p>
            <h1>Training Console</h1>
          </div>
        </div>

        <div className="headerStatus" aria-label="App status">
          <span>
            <Activity size={16} aria-hidden="true" />
            Photo target prototype
          </span>
          <span>
            <Database size={16} aria-hidden="true" />
            Local storage
          </span>
        </div>
      </header>

      <section className="contentGrid">
        <div className="sideFlow">
          <SessionForm onCreate={handleCreateSession} />

          {sessions.length > 0 ? (
            <section className="panel sessionList" aria-labelledby="recent-sessions-heading">
              <h2 id="recent-sessions-heading">Recent sessions</h2>

              <div className="sessionList__items">
                {sessions.map((session) => {
                  const isActive = session.id === activeSession?.id;

                  return (
                    <button
                      key={session.id}
                      type="button"
                      className={`sessionButton${isActive ? " sessionButton--active" : ""}`}
                      aria-pressed={isActive}
                      onClick={() => handleSelectSession(session.id)}
                    >
                      <span className="sessionButton__date">{session.date}</span>
                      <span className="sessionButton__meta">
                        {formatBowType(session.bowType)} - {session.distanceMeters} m -{" "}
                        {formatEndCount(session.ends.length)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>

        <div className="mainFlow">
          {saveNotice ? <p className="statusText" aria-live="polite">{saveNotice}</p> : null}
          {activeSession ? (
            <>
              <section className="sessionContext" aria-label="Active session">
                <div>
                  <span>Active session</span>
                  <strong>{activeSession.distanceMeters} m - {formatBowType(activeSession.bowType)}</strong>
                </div>
                <div>
                  <span>End setup</span>
                  <strong>{activeSession.arrowsPerEnd} arrows per end</strong>
                </div>
              </section>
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
