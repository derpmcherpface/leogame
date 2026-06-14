import { describe, expect, it } from "vitest";
import { getNextLevel, LEVELS } from "./levels";

describe("campaign levels", () => {
  it("contains five sequential levels", () => {
    expect(LEVELS).toHaveLength(5);
    expect(getNextLevel(LEVELS[0].id)?.id).toBe(LEVELS[1].id);
    expect(getNextLevel(LEVELS[3].id)?.id).toBe(LEVELS[4].id);
    expect(getNextLevel(LEVELS[4].id)).toBeUndefined();
  });

  it("ends with a configured boss fight", () => {
    const finalLevel = LEVELS[4];
    expect(finalLevel.boss).toEqual(expect.objectContaining({
      health: 6
    }));
    expect(finalLevel.finalCake.x).toBeGreaterThan(finalLevel.boss!.arenaStart);
  });

  it("uses unique identifiers for every level", () => {
    expect(new Set(LEVELS.map((level) => level.id)).size).toBe(LEVELS.length);
  });
});
