import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createArrowHit } from "../domain/sessionFactory";
import { RecognitionReview } from "./RecognitionReview";

const { recognizeTargetPhotoMock } = vi.hoisted(() => ({
  recognizeTargetPhotoMock: vi.fn()
}));

vi.mock("../services/mockRecognition", () => ({
  recognizeTargetPhoto: recognizeTargetPhotoMock
}));

describe("RecognitionReview", () => {
  beforeEach(() => {
    recognizeTargetPhotoMock.mockReset();
  });

  it("invalidates pending recognition when the review is cleared", async () => {
    const user = userEvent.setup();
    const deferred = createDeferred<{ status: "detected" | "needsReview"; hits: ReturnType<typeof createArrowHit>[] }>();
    recognizeTargetPhotoMock.mockReturnValueOnce(deferred.promise);

    render(<RecognitionReview arrowsPerEnd={2} nextEndNumber={1} onSave={vi.fn()} />);

    await user.upload(
      screen.getByLabelText(/target photo/i),
      new File(["target"], "target.png", { type: "image/png" })
    );

    await screen.findByText(/running recognition/i);
    expect(screen.getByRole("button", { name: /save end/i })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: /clear points/i }));

    await act(async () => {
      deferred.resolve({
        status: "detected",
        hits: [
          createArrowHit({
            arrowNumber: 1,
            xNormalized: 0.1,
            yNormalized: 0.1,
            score: 10,
            confidence: 0.9,
            source: "auto",
            corrected: false
          })
        ]
      });
    });

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: /arrow 1 score 10/i })).toBeNull();
    });
    expect(screen.getByRole("button", { name: /save end/i })).toBeDisabled();
    expect(screen.getByText(/all points cleared\./i)).toBeInTheDocument();
  });

  it("prevents manual hits from exceeding the configured arrow count", async () => {
    const user = userEvent.setup();
    recognizeTargetPhotoMock.mockResolvedValueOnce({
      status: "detected",
      hits: [
        createArrowHit({
          arrowNumber: 1,
          xNormalized: 0.1,
          yNormalized: 0.1,
          score: 10,
          confidence: 0.9,
          source: "auto",
          corrected: false
        }),
        createArrowHit({
          arrowNumber: 2,
          xNormalized: 0.2,
          yNormalized: 0.1,
          score: 9,
          confidence: 0.9,
          source: "auto",
          corrected: false
        })
      ]
    });

    render(<RecognitionReview arrowsPerEnd={2} nextEndNumber={1} onSave={vi.fn()} />);

    await user.upload(
      screen.getByLabelText(/target photo/i),
      new File(["target"], "target.png", { type: "image/png" })
    );

    await screen.findByRole("button", { name: /arrow 2 score 9/i });

    await user.click(screen.getByLabelText(/editable target face/i));

    expect(screen.getAllByRole("button", { name: /arrow \d score/i })).toHaveLength(2);
    expect(screen.getByText(/reached the 2-arrow limit for this end\./i)).toBeInTheDocument();
  });
});

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((promiseResolve, promiseReject) => {
    resolve = promiseResolve;
    reject = promiseReject;
  });

  return { promise, resolve, reject };
}
