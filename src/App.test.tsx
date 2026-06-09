import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrainingSession } from "./domain/types";
import App from "./App";

const { saveSessionMock } = vi.hoisted(() => ({
  saveSessionMock: vi.fn((session: TrainingSession) => {
    if (session.ends[0]?.photoDataUrl) {
      throw new Error("quota exceeded");
    }
  })
}));

vi.mock("./services/sessionStore", () => ({
  loadSessions: () => [createSession()],
  saveSession: (session: TrainingSession) => saveSessionMock(session)
}));

describe("App", () => {
  beforeEach(() => {
    saveSessionMock.mockClear();
  });

  it("falls back to saving an end without the photo when storage rejects the photo payload", async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.upload(
      screen.getByLabelText(/target photo/i),
      new File(["target"], "target.png", { type: "image/png" })
    );

    await screen.findByText(/recognition complete/i);
    await user.click(screen.getByRole("button", { name: /save end/i }));

    await screen.findByText(/saved without photo to fit storage\./i);

    expect(saveSessionMock).toHaveBeenCalledTimes(2);
    expect(saveSessionMock.mock.calls[0][0].ends[0].photoDataUrl).toBeDefined();
    expect(saveSessionMock.mock.calls[1][0].ends[0].photoDataUrl).toBeUndefined();
  });
});

function createSession(): TrainingSession {
  return {
    id: "session-1",
    date: "2026-06-08",
    distanceMeters: 18,
    bowType: "recurve",
    targetTemplateId: "standard-10-ring",
    arrowsPerEnd: 1,
    notes: "",
    ends: [],
    createdAt: "2026-06-08T10:00:00.000Z",
    updatedAt: "2026-06-08T10:00:00.000Z"
  };
}
