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
    render(<TargetFace hits={hits} editable onAddHit={onAddHit} onDeleteHit={vi.fn()} />);
    await userEvent.click(screen.getByLabelText("editable target face"));
    expect(onAddHit).toHaveBeenCalled();
  });

  it("calls onDeleteHit when a hit marker is clicked", async () => {
    const onDeleteHit = vi.fn();
    render(<TargetFace hits={hits} editable onAddHit={vi.fn()} onDeleteHit={onDeleteHit} />);
    await userEvent.click(screen.getByLabelText("arrow 1 score 10"));
    expect(onDeleteHit).toHaveBeenCalledWith("a1");
  });

  it("calls onAddHit when a visible ring is clicked", async () => {
    const onAddHit = vi.fn();
    const { container } = render(<TargetFace hits={hits} editable onAddHit={onAddHit} onDeleteHit={vi.fn()} />);
    await userEvent.click(container.querySelector("circle") as SVGCircleElement);
    expect(onAddHit).toHaveBeenCalledWith(0, 0);
  });

  it("calls onDeleteHit when delete is pressed on a marker", async () => {
    const onDeleteHit = vi.fn();
    render(<TargetFace hits={hits} editable onAddHit={vi.fn()} onDeleteHit={onDeleteHit} />);
    const marker = screen.getByLabelText("arrow 1 score 10");
    marker.focus();

    await userEvent.keyboard("{Delete}");

    expect(onDeleteHit).toHaveBeenCalledWith("a1");
  });

  it("does not add a hit when a marker is clicked", async () => {
    const onAddHit = vi.fn();
    const onDeleteHit = vi.fn();
    render(<TargetFace hits={hits} editable onAddHit={onAddHit} onDeleteHit={onDeleteHit} />);

    await userEvent.click(screen.getByLabelText("arrow 1 score 10"));

    expect(onDeleteHit).toHaveBeenCalledWith("a1");
    expect(onAddHit).not.toHaveBeenCalled();
  });
});
