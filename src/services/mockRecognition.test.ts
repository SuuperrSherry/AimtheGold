import { describe, expect, it } from "vitest";
import { recognizeTargetPhoto } from "./mockRecognition";

describe("recognizeTargetPhoto", () => {
  it("returns the requested number of hits numbered from 1 with auto source and corrected false", async () => {
    const result = await recognizeTargetPhoto(3);

    expect(result.hits).toHaveLength(3);
    expect(result.hits.map((hit) => hit.arrowNumber)).toEqual([1, 2, 3]);
    expect(result.hits.every((hit) => hit.source === "auto")).toBe(true);
    expect(result.hits.every((hit) => hit.corrected === false)).toBe(true);
  });

  it("returns needsReview when requesting 6 arrows because one confidence is below 0.75", async () => {
    const result = await recognizeTargetPhoto(6);

    expect(result.status).toBe("needsReview");
  });

  it("returns detected when requesting 3 arrows because the first three confidences are all at least 0.75", async () => {
    const result = await recognizeTargetPhoto(3);

    expect(result.status).toBe("detected");
  });

  it("throws for a count of 0", async () => {
    await expect(recognizeTargetPhoto(0)).rejects.toThrow(
      "Mock recognition supports 1 to 6 arrows per end."
    );
  });

  it("throws when the count is greater than the sample set", async () => {
    await expect(recognizeTargetPhoto(7)).rejects.toThrow(
      "Mock recognition supports 1 to 6 arrows per end."
    );
  });
});
