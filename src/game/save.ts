import { ALL_ABILITIES, type Ability, type ProgressSnapshot } from "./progress";
import { LEVELS } from "./levels";

const SAVE_KEY = "snackwing-save-v1";

export interface LevelSave {
  foods: string[];
  checkpoint: ProgressSnapshot["checkpoint"];
}

export interface SaveData {
  version: 1;
  currentLevelId: string;
  unlockedLevelIds: string[];
  completedLevelIds: string[];
  abilities: Ability[];
  levels: Record<string, LevelSave>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function newSave(): SaveData {
  return {
    version: 1,
    currentLevelId: LEVELS[0].id,
    unlockedLevelIds: [LEVELS[0].id],
    completedLevelIds: [],
    abilities: [],
    levels: {}
  };
}

export class SaveStore {
  constructor(private readonly storage: StorageLike) {}

  load(): SaveData {
    try {
      const parsed = JSON.parse(this.storage.getItem(SAVE_KEY) ?? "") as Partial<SaveData>;
      if (parsed.version !== 1) return newSave();
      const validIds = new Set(LEVELS.map((level) => level.id));
      const completedLevelIds = (parsed.completedLevelIds ?? []).filter((id) => validIds.has(id));
      const unlockedLevelIds = new Set(
        (parsed.unlockedLevelIds ?? []).filter((id) => validIds.has(id))
      );
      unlockedLevelIds.add(LEVELS[0].id);
      completedLevelIds.forEach((id) => {
        const completedIndex = LEVELS.findIndex((level) => level.id === id);
        const nextLevel = LEVELS[completedIndex + 1];
        if (nextLevel) unlockedLevelIds.add(nextLevel.id);
      });
      let currentLevelId = validIds.has(parsed.currentLevelId ?? "") ? parsed.currentLevelId! : LEVELS[0].id;
      const currentIndex = LEVELS.findIndex((level) => level.id === currentLevelId);
      if (completedLevelIds.includes(currentLevelId) && LEVELS[currentIndex + 1]) {
        currentLevelId = LEVELS[currentIndex + 1].id;
      }
      return {
        version: 1,
        currentLevelId,
        unlockedLevelIds: [...unlockedLevelIds],
        completedLevelIds,
        abilities: (parsed.abilities ?? []).filter((ability) => ALL_ABILITIES.includes(ability)),
        levels: parsed.levels ?? {}
      };
    } catch {
      return newSave();
    }
  }

  save(data: SaveData): void {
    this.storage.setItem(SAVE_KEY, JSON.stringify(data));
  }

  clear(): SaveData {
    this.storage.removeItem(SAVE_KEY);
    return newSave();
  }
}
