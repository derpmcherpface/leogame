import { describe, expect, it } from "vitest";
import { SaveStore, type StorageLike } from "./save";

class MemoryStorage implements StorageLike {
  value: string | null = null;
  getItem(): string | null { return this.value; }
  setItem(_key: string, value: string): void { this.value = value; }
  removeItem(): void { this.value = null; }
}

describe("SaveStore", () => {
  it("returns a new game for missing or corrupt data", () => {
    const storage = new MemoryStorage();
    const store = new SaveStore(storage);
    expect(store.load().currentLevelId).toBe("sunny-valley");
    storage.value = "not-json";
    expect(store.load().abilities).toEqual([]);
  });

  it("round trips level progress and abilities", () => {
    const storage = new MemoryStorage();
    const store = new SaveStore(storage);
    const save = store.load();
    save.abilities = ["doubleJump", "fire"];
    save.levels["sunny-valley"] = { foods: ["apple-1"], checkpoint: { x: 800, y: 390 } };
    store.save(save);
    expect(store.load()).toEqual(save);
  });

  it("clears saved progress", () => {
    const storage = new MemoryStorage();
    const store = new SaveStore(storage);
    store.save({ ...store.load(), abilities: ["glide"] });
    expect(store.clear().abilities).toEqual([]);
    expect(storage.value).toBeNull();
  });

  it("unlocks newly added levels after an older completed level", () => {
    const storage = new MemoryStorage();
    storage.value = JSON.stringify({
      version: 1,
      currentLevelId: "sky-bakery",
      unlockedLevelIds: ["sunny-valley", "sugar-caverns", "sky-bakery"],
      completedLevelIds: ["sunny-valley", "sugar-caverns", "sky-bakery"],
      abilities: ["doubleJump", "fire", "glide"],
      levels: {}
    });
    const save = new SaveStore(storage).load();
    expect(save.unlockedLevelIds).toContain("molten-kitchen");
    expect(save.currentLevelId).toBe("molten-kitchen");
  });
});
