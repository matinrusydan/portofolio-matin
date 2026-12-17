import { describe, expect, it } from "vitest";
import {
  computeProjectCardState,
  computeProjectsScrollProgress,
  getProjectStackSpacing,
} from "@/components/sections/projects-section";

describe("ProjectsSection native scroll animation", () => {
  it("computes responsive 3D stack spacing by viewport width", () => {
    expect(getProjectStackSpacing(1100)).toEqual({ distX: 35, distY: 45 });
    expect(getProjectStackSpacing(1440)).toEqual({ distX: 50, distY: 60 });
    expect(getProjectStackSpacing(1920)).toEqual({ distX: 60, distY: 70 });
  });

  it("maps sticky section scroll bounds cleanly from 0 to 1 with lead-in and hold-out", () => {
    const viewportHeight = 900;
    const rectHeight = 2655; // 295vh -> totalScrollable = 1755

    expect(computeProjectsScrollProgress(400, rectHeight, viewportHeight)).toBe(
      0,
    );
    expect(computeProjectsScrollProgress(135, rectHeight, viewportHeight)).toBe(
      0,
    );
    const mid = computeProjectsScrollProgress(
      -722.5,
      rectHeight,
      viewportHeight,
    );
    expect(mid).toBeGreaterThan(0.45);
    expect(mid).toBeLessThan(0.55);
    expect(
      computeProjectsScrollProgress(-1580, rectHeight, viewportHeight),
    ).toBe(1);
    expect(
      computeProjectsScrollProgress(-1755, rectHeight, viewportHeight),
    ).toBe(1);
  });

  it("cascades 3 cards sequentially with power3.out easing and interactive threshold", () => {
    const start0 = computeProjectCardState(0, 0, 3);
    expect(start0).toEqual({ opacity: 0, scale: 0.95, interactive: false });

    const mid0 = computeProjectCardState(0.25, 0, 3);
    const mid1 = computeProjectCardState(0.25, 1, 3);
    expect(mid0.opacity).toBeGreaterThan(0.8);
    expect(mid0.interactive).toBe(true);
    expect(mid1.opacity).toBe(0);
    expect(mid1.interactive).toBe(false);

    const end2 = computeProjectCardState(1, 2, 3);
    expect(end2).toEqual({ opacity: 1, scale: 1, interactive: true });
  });
});
