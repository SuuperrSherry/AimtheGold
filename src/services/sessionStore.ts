import type { TrainingSession } from "../domain/types";

const STORAGE_KEY = "aim-the-gold:sessions";

interface SessionStoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function createSessionStore(storage: SessionStoragePort) {
  function loadSessions(): TrainingSession[] {
    const raw = storage.getItem(STORAGE_KEY);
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

  function saveSession(session: TrainingSession): void {
    const sessions = loadSessions();
    const nextSessions = sessions.some((item) => item.id === session.id)
      ? sessions.map((item) => (item.id === session.id ? session : item))
      : [session, ...sessions];
    storage.setItem(STORAGE_KEY, JSON.stringify(nextSessions));
  }

  return { loadSessions, saveSession };
}

function getBrowserStorage(): SessionStoragePort {
  return window.localStorage;
}

export function loadSessions(): TrainingSession[] {
  return createSessionStore(getBrowserStorage()).loadSessions();
}

export function saveSession(session: TrainingSession): void {
  createSessionStore(getBrowserStorage()).saveSession(session);
}
