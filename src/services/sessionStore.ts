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
