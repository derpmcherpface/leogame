import type { Ability, Checkpoint } from "./progress";

export interface PlatformDef {
  x: number;
  y: number;
  width: number;
}

export interface FoodDef {
  id: string;
  x: number;
  y: number;
  texture?: string;
  ability?: Ability;
}

export interface GateDef {
  id: string;
  x: number;
  y: number;
  requiresAllAbilities?: boolean;
}

export interface BossDef {
  arenaStart: number;
  x: number;
  y: number;
  health: number;
}

export interface LevelDefinition {
  id: string;
  name: string;
  subtitle: string;
  worldWidth: number;
  tint: number;
  spawn: Checkpoint;
  platforms: PlatformDef[];
  foods: FoodDef[];
  hazards: Array<[number, number]>;
  gates: GateDef[];
  checkpoints: Checkpoint[];
  finalCake: Checkpoint;
  intro: string;
  boss?: BossDef;
}

const levelOnePlatforms: PlatformDef[] = [
  { x: 0, y: 478, width: 760 }, { x: 850, y: 478, width: 650 },
  { x: 1600, y: 478, width: 790 }, { x: 2510, y: 478, width: 600 },
  { x: 3260, y: 478, width: 1300 }, { x: 300, y: 390, width: 180 },
  { x: 575, y: 330, width: 150 }, { x: 925, y: 385, width: 180 },
  { x: 1190, y: 315, width: 170 }, { x: 1450, y: 385, width: 120 },
  { x: 1720, y: 375, width: 170 }, { x: 1990, y: 315, width: 170 },
  { x: 2250, y: 250, width: 150 }, { x: 2550, y: 365, width: 170 },
  { x: 2830, y: 290, width: 160 }, { x: 3100, y: 225, width: 130 },
  { x: 3400, y: 380, width: 160 }, { x: 3690, y: 320, width: 150 },
  { x: 3970, y: 260, width: 170 }, { x: 4230, y: 390, width: 250 }
];

export const LEVELS: LevelDefinition[] = [
  {
    id: "sunny-valley",
    name: "SUNNY VALLEY",
    subtitle: "The First Feast",
    worldWidth: 4560,
    tint: 0xffffff,
    spawn: { x: 120, y: 390 },
    platforms: levelOnePlatforms,
    foods: [
      [350, 350], [620, 290], [960, 345], [1250, 275], [1770, 335], [2050, 275],
      [2590, 325], [2890, 250], [3440, 340], [3740, 280], [4025, 220]
    ].map(([x, y], index) => ({ id: `valley-apple-${index + 1}`, x, y })),
    hazards: [[780, 492], [1535, 492], [2435, 492], [3165, 492]],
    gates: [
      { id: "valley-fire", x: 1660, y: 405 },
      { id: "valley-final", x: 3280, y: 405, requiresAllAbilities: true }
    ],
    checkpoints: [{ x: 1055, y: 390 }, { x: 2135, y: 390 }, { x: 3435, y: 390 }],
    finalCake: { x: 4390, y: 340 },
    intro: "Eat the magical foods and learn all three powers!"
  },
  {
    id: "sugar-caverns",
    name: "SUGAR CAVERNS",
    subtitle: "Crystal Cravings",
    worldWidth: 4300,
    tint: 0xb9a2ff,
    spawn: { x: 100, y: 390 },
    platforms: [
      { x: 0, y: 478, width: 620 }, { x: 760, y: 478, width: 510 },
      { x: 1410, y: 478, width: 620 }, { x: 2180, y: 478, width: 430 },
      { x: 2770, y: 478, width: 560 }, { x: 3490, y: 478, width: 810 },
      { x: 260, y: 390, width: 150 }, { x: 500, y: 305, width: 130 },
      { x: 795, y: 375, width: 130 }, { x: 1050, y: 285, width: 140 },
      { x: 1320, y: 220, width: 125 }, { x: 1530, y: 365, width: 150 },
      { x: 1810, y: 290, width: 130 }, { x: 2070, y: 220, width: 115 },
      { x: 2290, y: 350, width: 145 }, { x: 2540, y: 275, width: 130 },
      { x: 2840, y: 365, width: 140 }, { x: 3090, y: 285, width: 130 },
      { x: 3340, y: 210, width: 120 }, { x: 3600, y: 355, width: 150 },
      { x: 3880, y: 285, width: 160 }, { x: 4110, y: 390, width: 170 }
    ],
    foods: [
      [300, 350], [535, 265], [825, 335], [1090, 245], [1355, 180], [1570, 325],
      [1850, 250], [2325, 310], [2575, 235], [2880, 325], [3130, 245], [3380, 170],
      [3640, 315], [3920, 245]
    ].map(([x, y], index) => ({ id: `cavern-berry-${index + 1}`, x, y, texture: "cloud-cake" })),
    hazards: [[660, 492], [1320, 492], [2070, 492], [2665, 492], [3400, 492]],
    gates: [{ id: "cavern-fire-1", x: 1450, y: 405 }, { id: "cavern-fire-2", x: 3500, y: 405 }],
    checkpoints: [{ x: 980, y: 390 }, { x: 2250, y: 390 }, { x: 3540, y: 390 }],
    finalCake: { x: 4190, y: 340 },
    intro: "The crystal berries are hidden above deep sugar pits."
  },
  {
    id: "sky-bakery",
    name: "SKY BAKERY",
    subtitle: "The Royal Banquet",
    worldWidth: 4680,
    tint: 0xffc9dd,
    spawn: { x: 110, y: 390 },
    platforms: [
      { x: 0, y: 478, width: 520 }, { x: 720, y: 478, width: 420 },
      { x: 1370, y: 478, width: 360 }, { x: 1990, y: 478, width: 440 },
      { x: 2700, y: 478, width: 410 }, { x: 3390, y: 478, width: 500 },
      { x: 4090, y: 478, width: 590 }, { x: 250, y: 370, width: 130 },
      { x: 470, y: 285, width: 120 }, { x: 690, y: 205, width: 110 },
      { x: 920, y: 300, width: 130 }, { x: 1170, y: 220, width: 115 },
      { x: 1400, y: 340, width: 120 }, { x: 1610, y: 250, width: 120 },
      { x: 1840, y: 175, width: 120 }, { x: 2070, y: 330, width: 130 },
      { x: 2310, y: 245, width: 120 }, { x: 2550, y: 170, width: 110 },
      { x: 2780, y: 340, width: 130 }, { x: 3010, y: 250, width: 120 },
      { x: 3250, y: 180, width: 115 }, { x: 3480, y: 335, width: 135 },
      { x: 3730, y: 250, width: 125 }, { x: 3980, y: 180, width: 120 },
      { x: 4240, y: 330, width: 150 }, { x: 4480, y: 390, width: 170 }
    ],
    foods: [
      [285, 330], [500, 245], [720, 165], [955, 260], [1205, 180], [1435, 300],
      [1645, 210], [1875, 135], [2105, 290], [2345, 205], [2580, 130], [2815, 300],
      [3045, 210], [3285, 140], [3515, 295], [3765, 210], [4015, 140], [4280, 290]
    ].map(([x, y], index) => ({ id: `sky-bun-${index + 1}`, x, y, texture: "golden-apple" })),
    hazards: [[590, 492], [1235, 492], [1800, 492], [2500, 492], [3190, 492], [3970, 492]],
    gates: [
      { id: "sky-fire-1", x: 1380, y: 405 },
      { id: "sky-fire-2", x: 3400, y: 405, requiresAllAbilities: true }
    ],
    checkpoints: [{ x: 780, y: 390 }, { x: 2050, y: 390 }, { x: 3440, y: 390 }],
    finalCake: { x: 4540, y: 340 },
    intro: "Double jump and glide between the bakery's floating terraces."
  },
  {
    id: "molten-kitchen",
    name: "MOLTEN KITCHEN",
    subtitle: "Too Hot to Handle",
    worldWidth: 4740,
    tint: 0xffa06e,
    spawn: { x: 110, y: 390 },
    platforms: [
      { x: 0, y: 478, width: 590 }, { x: 730, y: 478, width: 480 },
      { x: 1360, y: 478, width: 520 }, { x: 2040, y: 478, width: 460 },
      { x: 2660, y: 478, width: 500 }, { x: 3320, y: 478, width: 550 },
      { x: 4050, y: 478, width: 690 }, { x: 280, y: 380, width: 150 },
      { x: 520, y: 300, width: 130 }, { x: 790, y: 365, width: 150 },
      { x: 1050, y: 270, width: 125 }, { x: 1310, y: 190, width: 120 },
      { x: 1510, y: 350, width: 150 }, { x: 1780, y: 265, width: 130 },
      { x: 2010, y: 185, width: 110 }, { x: 2240, y: 350, width: 150 },
      { x: 2500, y: 260, width: 125 }, { x: 2740, y: 180, width: 115 },
      { x: 2970, y: 340, width: 145 }, { x: 3220, y: 250, width: 125 },
      { x: 3470, y: 170, width: 110 }, { x: 3700, y: 335, width: 140 },
      { x: 3950, y: 245, width: 130 }, { x: 4200, y: 350, width: 150 },
      { x: 4470, y: 275, width: 160 }
    ],
    foods: [
      [315, 340], [555, 260], [830, 325], [1085, 230], [1345, 150], [1550, 310],
      [1815, 225], [2045, 145], [2280, 310], [2535, 220], [2775, 140], [3010, 300],
      [3255, 210], [3505, 130], [3740, 295], [3985, 205], [4240, 310], [4510, 235]
    ].map(([x, y], index) => ({ id: `kitchen-pepper-${index + 1}`, x, y, texture: "pepper" })),
    hazards: [[650, 492], [1275, 492], [1950, 492], [2575, 492], [3240, 492], [3960, 492]],
    gates: [
      { id: "kitchen-fire-1", x: 1370, y: 405 },
      { id: "kitchen-fire-2", x: 3330, y: 405, requiresAllAbilities: true }
    ],
    checkpoints: [{ x: 820, y: 390 }, { x: 2170, y: 390 }, { x: 3500, y: 390 }],
    finalCake: { x: 4610, y: 220 },
    intro: "The ovens are blazing. Glide over the hottest gaps!"
  },
  {
    id: "sugar-citadel",
    name: "SUGAR CITADEL",
    subtitle: "The Sugar Baron's Keep",
    worldWidth: 5200,
    tint: 0x9b76c9,
    spawn: { x: 110, y: 390 },
    platforms: [
      { x: 0, y: 478, width: 650 }, { x: 790, y: 478, width: 530 },
      { x: 1470, y: 478, width: 550 }, { x: 2170, y: 478, width: 510 },
      { x: 2830, y: 478, width: 550 }, { x: 3530, y: 478, width: 1670 },
      { x: 300, y: 375, width: 145 }, { x: 550, y: 285, width: 125 },
      { x: 835, y: 365, width: 150 }, { x: 1110, y: 275, width: 130 },
      { x: 1390, y: 195, width: 115 }, { x: 1600, y: 350, width: 145 },
      { x: 1870, y: 260, width: 125 }, { x: 2110, y: 180, width: 115 },
      { x: 2350, y: 345, width: 145 }, { x: 2610, y: 250, width: 120 },
      { x: 2860, y: 175, width: 115 }, { x: 3110, y: 340, width: 145 },
      { x: 3370, y: 245, width: 125 }, { x: 3650, y: 340, width: 155 },
      { x: 3920, y: 260, width: 140 }, { x: 4200, y: 350, width: 150 },
      { x: 4470, y: 275, width: 145 }
    ],
    foods: [
      [335, 335], [585, 245], [875, 325], [1145, 235], [1425, 155], [1640, 310],
      [1905, 220], [2145, 140], [2390, 305], [2645, 210], [2895, 135], [3150, 300],
      [3405, 205], [3690, 300], [3960, 220]
    ].map(([x, y], index) => ({ id: `citadel-snack-${index + 1}`, x, y, texture: "cloud-cake" })),
    hazards: [[700, 492], [1385, 492], [2085, 492], [2750, 492], [3450, 492]],
    gates: [
      { id: "citadel-fire-1", x: 1480, y: 405 },
      { id: "citadel-fire-2", x: 3540, y: 405, requiresAllAbilities: true }
    ],
    checkpoints: [{ x: 920, y: 390 }, { x: 2290, y: 390 }, { x: 3700, y: 390 }],
    finalCake: { x: 5060, y: 380 },
    intro: "Reach the throne room and challenge the Sugar Baron!",
    boss: { arenaStart: 4300, x: 4930, y: 330, health: 6 }
  }
];

export function getLevel(levelId?: string): LevelDefinition {
  return LEVELS.find((level) => level.id === levelId) ?? LEVELS[0];
}

export function getNextLevel(levelId: string): LevelDefinition | undefined {
  const index = LEVELS.findIndex((level) => level.id === levelId);
  return LEVELS[index + 1];
}
