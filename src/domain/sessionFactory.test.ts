import { describe, expect, it } from "vitest";
import { formatLocalDate } from "./sessionFactory";

describe("formatLocalDate", () => {
  it("formats a date using local calendar parts", () => {
    const date = new Date(2026, 0, 5, 23, 30);

    expect(formatLocalDate(date)).toBe("2026-01-05");
  });
});
