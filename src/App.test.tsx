import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TargetEnd, TrainingSession } from "./domain/types";
import App from "./App";

const { loadSessionsMock, saveSessionMock } = vi.hoisted(() => ({
  loadSessionsMock: vi.fn(),
  saveSessionMock: vi.fn()
}));

vi.mock("./services/sessionStore", () => ({
  loadSessions: () => loadSessionsMock(),
  saveSession: (session: TrainingSession) => saveSessionMock(session)
}));

describe("App", () => {
  beforeEach(() => {
    loadSessionsMock.mockReset();
    loadSessionsMock.mockReturnValue([]);
    saveSessionMock.mockReset();
    saveSessionMock.mockImplementation(() => undefined);
  });

  it("starts the training workflow from an empty state", async () => {
    const user = userEvent.setup();

    render(<App />);

    expect(screen.getByRole("heading", { name: /start a session/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /start training/i }));

    expect(await screen.findByRole("heading", { name: /training summary/i })).toBeInTheDocument();
    expect(screen.getByText(/upload a target photo to simulate detection\./i)).toBeInTheDocument();
    expect(saveSessionMock).toHaveBeenCalledWith(
      expect.objectContaining({
        distanceMeters: 18,
        bowType: "recurve",
        arrowsPerEnd: 6,
        ends: []
      })
    );
  });

  it("renders recent sessions and switches the active session", async () => {
    const user = userEvent.setup();
    const scoredSession = createSession({
      id: "session-1",
      date: "2026-06-08",
      bowType: "recurve",
      distanceMeters: 18,
      arrowsPerEnd: 1,
      ends: [createEnd()]
    });
    const emptySession = createSession({
      id: "session-2",
      date: "2026-06-07",
      bowType: "compound",
      distanceMeters: 30,
      arrowsPerEnd: 2,
      ends: []
    });
    loadSessionsMock.mockReturnValue([scoredSession, emptySession]);

    render(<App />);

    expect(screen.getByRole("heading", { name: /recent sessions/i })).toBeInTheDocument();
    expect(screen.getByText(/end 1, score 10/i)).toBeInTheDocument();

    const emptySessionButton = screen.getByRole("button", {
      name: /2026-06-07.*compound.*30 m.*0 ends/i
    });
    expect(emptySessionButton).toHaveAttribute("aria-pressed", "false");

    await user.click(emptySessionButton);

    expect(emptySessionButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/save an end to see the latest summary\./i)).toBeInTheDocument();
    expect(screen.queryByText(/end 1, score 10/i)).not.toBeInTheDocument();
  });

  it("moves an older session to the top after saving a new end", async () => {
    const user = userEvent.setup();
    const recentSession = createSession({
      id: "session-1",
      date: "2026-06-08",
      bowType: "recurve",
      distanceMeters: 18,
      arrowsPerEnd: 1,
      ends: [createEnd()]
    });
    const olderSession = createSession({
      id: "session-2",
      date: "2026-06-07",
      bowType: "compound",
      distanceMeters: 30,
      arrowsPerEnd: 1,
      ends: []
    });
    loadSessionsMock.mockReturnValue([recentSession, olderSession]);

    render(<App />);

    await user.click(
      screen.getByRole("button", {
        name: /2026-06-07.*compound.*30 m.*0 ends/i
      })
    );
    await user.upload(
      screen.getByLabelText(/target photo/i),
      new File(["target"], "target.png", { type: "image/png" })
    );
    await screen.findByText(/recognition complete/i);
    await user.click(screen.getByRole("button", { name: /save end/i }));

    const recentSessions = screen.getByRole("region", { name: /recent sessions/i });
    const sessionButtons = within(recentSessions).getAllByRole("button");

    expect(sessionButtons[0]).toHaveAccessibleName(/2026-06-07.*compound.*30 m.*1 end/i);
    expect(sessionButtons[0]).toHaveAttribute("aria-pressed", "true");
    expect(sessionButtons[1]).toHaveAccessibleName(/2026-06-08.*recurve.*18 m.*1 end/i);
  });

  it("falls back to saving an end without the photo when storage rejects the photo payload", async () => {
    const user = userEvent.setup();
    loadSessionsMock.mockReturnValue([createSession()]);
    saveSessionMock.mockImplementation((session: TrainingSession) => {
      if (session.ends[0]?.photoDataUrl) {
        throw new Error("quota exceeded");
      }
    });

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

function createSession(overrides: Partial<TrainingSession> = {}): TrainingSession {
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
    updatedAt: "2026-06-08T10:00:00.000Z",
    ...overrides
  };
}

function createEnd(overrides: Partial<TargetEnd> = {}): TargetEnd {
  return {
    id: "end-1",
    endNumber: 1,
    totalScore: 10,
    averageScore: 10,
    detectionStatus: "manual",
    hits: [
      {
        id: "arrow-1",
        arrowNumber: 1,
        xNormalized: 0,
        yNormalized: 0,
        score: 10,
        confidence: 1,
        source: "manualPoint",
        corrected: false
      }
    ],
    ...overrides
  };
}
