import { describe, expect, it } from "vitest";
import type { TrainingSession } from "../domain/types";
import { createSessionStore } from "./sessionStore";

const STORAGE_KEY = "aim-the-gold:sessions";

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

function createMemoryStorage() {
  const store = new Map<string, string>();

  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    clear: () => {
      store.clear();
    }
  };
}

describe("sessionStore", () => {
  it("returns an empty list when storage is empty", () => {
    const storage = createMemoryStorage();
    const store = createSessionStore(storage);

    expect(store.loadSessions()).toEqual([]);
  });

  it("returns an empty list when storage contains malformed JSON", () => {
    const storage = createMemoryStorage();
    const store = createSessionStore(storage);
    storage.setItem(STORAGE_KEY, "{not-json");

    expect(store.loadSessions()).toEqual([]);
  });

  it("returns an empty list when storage contains valid non-array JSON", () => {
    const storage = createMemoryStorage();
    const store = createSessionStore(storage);
    storage.setItem(STORAGE_KEY, JSON.stringify({ session }));

    expect(store.loadSessions()).toEqual([]);
  });

  it("saves and loads sessions", () => {
    const storage = createMemoryStorage();
    const store = createSessionStore(storage);

    store.saveSession(session);
    expect(store.loadSessions()).toEqual([session]);
  });

  it("updates an existing session by id", () => {
    const storage = createMemoryStorage();
    const store = createSessionStore(storage);

    store.saveSession(session);
    store.saveSession({ ...session, notes: "updated" });

    expect(store.loadSessions()).toHaveLength(1);
    expect(store.loadSessions()[0].notes).toBe("updated");
  });

  it("moves an updated existing session to the front", () => {
    const storage = createMemoryStorage();
    const store = createSessionStore(storage);
    const olderSession: TrainingSession = {
      ...session,
      id: "session-2",
      date: "2026-06-07",
      createdAt: "2026-06-07T10:00:00.000Z",
      updatedAt: "2026-06-07T10:00:00.000Z"
    };

    store.saveSession(session);
    store.saveSession(olderSession);
    store.saveSession({ ...session, notes: "updated", updatedAt: "2026-06-09T10:00:00.000Z" });

    expect(store.loadSessions().map((item) => item.id)).toEqual(["session-1", "session-2"]);
    expect(store.loadSessions()[0].notes).toBe("updated");
  });
});
