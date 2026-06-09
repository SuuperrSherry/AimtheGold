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

function createLocalStorageMock() {
  const store = new Map<string, string>();

  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    }
  };
}

describe("sessionStore", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: createLocalStorageMock()
    });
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
