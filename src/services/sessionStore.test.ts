import { beforeEach, describe, expect, it } from "vitest";
import type { TrainingSession } from "../domain/types";
import { loadSessions, saveSession } from "./sessionStore";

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

describe("sessionStore", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns an empty list when storage is empty", () => {
    expect(loadSessions()).toEqual([]);
  });

  it("returns an empty list when storage contains malformed JSON", () => {
    localStorage.setItem(STORAGE_KEY, "{not-json");

    expect(loadSessions()).toEqual([]);
  });

  it("returns an empty list when storage contains valid non-array JSON", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ session }));

    expect(loadSessions()).toEqual([]);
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
