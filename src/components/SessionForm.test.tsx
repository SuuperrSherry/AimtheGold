import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SessionForm } from "./SessionForm";

describe("SessionForm", () => {
  it("submits the default clamped values", async () => {
    const onCreate = vi.fn();
    render(<SessionForm onCreate={onCreate} />);

    await userEvent.click(screen.getByRole("button", { name: /start training/i }));

    expect(onCreate).toHaveBeenCalledWith({
      distanceMeters: 18,
      bowType: "recurve",
      arrowsPerEnd: 6,
      notes: ""
    });
  });

  it("clamps arrows per end before storing and submitting", async () => {
    const onCreate = vi.fn();
    const user = userEvent.setup();
    render(<SessionForm onCreate={onCreate} />);

    const arrowsInput = screen.getByLabelText(/arrows per end/i);
    await user.clear(arrowsInput);
    await user.type(arrowsInput, "9");
    await user.click(screen.getByRole("button", { name: /start training/i }));

    expect(arrowsInput).toHaveValue(6);
    expect(onCreate).toHaveBeenCalledWith({
      distanceMeters: 18,
      bowType: "recurve",
      arrowsPerEnd: 6,
      notes: ""
    });
  });

  it("coerces invalid or low arrows per end inputs back into range", async () => {
    const onCreate = vi.fn();
    render(<SessionForm onCreate={onCreate} />);

    const arrowsInput = screen.getByLabelText(/arrows per end/i);
    fireEvent.change(arrowsInput, { target: { value: "0" } });
    await userEvent.click(screen.getByRole("button", { name: /start training/i }));

    expect(arrowsInput).toHaveValue(1);
    expect(onCreate).toHaveBeenCalledWith({
      distanceMeters: 18,
      bowType: "recurve",
      arrowsPerEnd: 1,
      notes: ""
    });
  });
});
