import { describe, expect, it } from "vitest";
import { computeSkillsScrollProgress } from "@/components/sections/skills-section";

describe("computeSkillsScrollProgress", () => {
  it("computes sticky scroll progress on desktop when section is taller than viewport", () => {
    const viewportHeight = 900;
    const rectHeight = 1215; // 135vh -> totalScrollable = 315

    expect(computeSkillsScrollProgress(200, rectHeight, viewportHeight)).toBe(
      0,
    );
    expect(computeSkillsScrollProgress(0, rectHeight, viewportHeight)).toBe(0);
    expect(
      computeSkillsScrollProgress(-157.5, rectHeight, viewportHeight),
    ).toBeCloseTo(0.5, 4);
    expect(computeSkillsScrollProgress(-315, rectHeight, viewportHeight)).toBe(
      1,
    );
    expect(computeSkillsScrollProgress(-500, rectHeight, viewportHeight)).toBe(
      1,
    );
  });

  it("animates smoothly on mobile when section height is shorter than viewport", () => {
    const viewportHeight = 800;
    const rectHeight = 600; // 75vh -> totalScrollable = -200 <= 0
    // startTop = 576 (0.72 * 800), endTop = 96 (0.12 * 800), travel = 480

    expect(computeSkillsScrollProgress(700, rectHeight, viewportHeight)).toBe(
      0,
    );
    expect(computeSkillsScrollProgress(576, rectHeight, viewportHeight)).toBe(
      0,
    );
    expect(
      computeSkillsScrollProgress(336, rectHeight, viewportHeight),
    ).toBeCloseTo(0.5, 4);
    expect(computeSkillsScrollProgress(96, rectHeight, viewportHeight)).toBe(1);
    expect(computeSkillsScrollProgress(-40, rectHeight, viewportHeight)).toBe(
      1,
    );
  });
});
