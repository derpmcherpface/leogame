import { describe, expect, it } from "vitest";
import { RunProgress } from "./progress";

describe("RunProgress", () => {
  it("unlocks each ability once", () => {
    const progress = new RunProgress();
    expect(progress.unlock("doubleJump")).toBe(true);
    expect(progress.unlock("doubleJump")).toBe(false);
    expect(progress.hasAbility("doubleJump")).toBe(true);
  });

  it("does not count collected food twice", () => {
    const progress = new RunProgress();
    expect(progress.collect("apple-1")).toBe(true);
    expect(progress.collect("apple-1")).toBe(false);
    expect(progress.foodCount).toBe(1);
  });

  it("preserves unlocks and food when a checkpoint changes", () => {
    const progress = new RunProgress();
    progress.unlock("fire");
    progress.collect("berry-2");
    progress.setCheckpoint(800, 300);
    expect(progress.snapshot()).toEqual({
      abilities: ["fire"],
      foods: ["berry-2"],
      checkpoint: { x: 800, y: 300 }
    });
  });

  it("requires all abilities to finish", () => {
    const progress = new RunProgress();
    progress.unlock("doubleJump");
    progress.unlock("fire");
    expect(progress.canFinish()).toBe(false);
    progress.unlock("glide");
    expect(progress.canFinish()).toBe(true);
  });

  it("restores a run from a persisted snapshot", () => {
    const progress = new RunProgress({
      abilities: ["doubleJump", "glide"],
      foods: ["cavern-berry-1", "cavern-berry-2"],
      checkpoint: { x: 2250, y: 390 }
    });
    expect(progress.hasAbility("doubleJump")).toBe(true);
    expect(progress.hasFood("cavern-berry-2")).toBe(true);
    expect(progress.checkpoint).toEqual({ x: 2250, y: 390 });
  });
});
