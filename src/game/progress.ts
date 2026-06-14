export type Ability = "doubleJump" | "fire" | "glide";

export interface Checkpoint {
  x: number;
  y: number;
}

export interface ProgressSnapshot {
  abilities: Ability[];
  foods: string[];
  checkpoint: Checkpoint;
}

export const ALL_ABILITIES: Ability[] = ["doubleJump", "fire", "glide"];

export class RunProgress {
  private readonly abilitySet = new Set<Ability>();
  private readonly foodSet = new Set<string>();
  checkpoint: Checkpoint = { x: 120, y: 390 };

  constructor(snapshot?: Partial<ProgressSnapshot>) {
    snapshot?.abilities?.forEach((ability) => {
      if (ALL_ABILITIES.includes(ability)) this.abilitySet.add(ability);
    });
    snapshot?.foods?.forEach((food) => this.foodSet.add(food));
    if (snapshot?.checkpoint) this.checkpoint = { ...snapshot.checkpoint };
  }

  unlock(ability: Ability): boolean {
    const wasLocked = !this.abilitySet.has(ability);
    this.abilitySet.add(ability);
    return wasLocked;
  }

  hasAbility(ability: Ability): boolean {
    return this.abilitySet.has(ability);
  }

  collect(id: string): boolean {
    const wasNew = !this.foodSet.has(id);
    this.foodSet.add(id);
    return wasNew;
  }

  hasFood(id: string): boolean {
    return this.foodSet.has(id);
  }

  setCheckpoint(x: number, y: number): void {
    this.checkpoint = { x, y };
  }

  canFinish(): boolean {
    return ALL_ABILITIES.every((ability) => this.hasAbility(ability));
  }

  get foodCount(): number {
    return this.foodSet.size;
  }

  get abilities(): Ability[] {
    return ALL_ABILITIES.filter((ability) => this.hasAbility(ability));
  }

  snapshot(): ProgressSnapshot {
    return {
      abilities: this.abilities,
      foods: [...this.foodSet],
      checkpoint: { ...this.checkpoint }
    };
  }
}
