import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ArrowHit } from "../domain/types";
import { TargetFace } from "./TargetFace";

const hits: ArrowHit[] = [
  {
    id: "a1",
    arrowNumber: 1,
    xNormalized: 0,
    yNormalized: 0,
    score: 10,
    confidence: 0.9,
    source: "auto",
    corrected: false
  }
];

describe("TargetFace", () => {
  it("calls onAddHit when the editable target is clicked", async () => {
    const onAddHit = vi.fn();
    render(<TargetFace hits={hits} editable onAddHit={onAddHit} onMoveHit={vi.fn()} onDeleteHit={vi.fn()} />);
    await userEvent.click(screen.getByLabelText("editable target face"));
    expect(onAddHit).toHaveBeenCalled();
  });

  it("calls onDeleteHit when a hit marker is clicked", async () => {
    const onDeleteHit = vi.fn();
    render(<TargetFace hits={hits} editable onAddHit={vi.fn()} onMoveHit={vi.fn()} onDeleteHit={onDeleteHit} />);
    await userEvent.click(screen.getByLabelText("arrow 1 score 10"));
    expect(onDeleteHit).toHaveBeenCalledWith("a1");
  });
});
