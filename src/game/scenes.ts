import Phaser from "phaser";
import { TinySynth } from "./audio";
import { Ability, RunProgress } from "./progress";
import { createTextures } from "./textures";

const WIDTH = 960;
const HEIGHT = 540;
const WORLD_WIDTH = 4560;
const FONT = '"Press Start 2P", monospace';
const BODY_FONT = '"Nunito", sans-serif';

interface PlatformDef {
  x: number;
  y: number;
  width: number;
}

interface FoodDef {
  id: string;
  x: number;
  y: number;
}

const PLATFORMS: PlatformDef[] = [
  { x: 0, y: 478, width: 760 },
  { x: 850, y: 478, width: 650 },
  { x: 1600, y: 478, width: 790 },
  { x: 2510, y: 478, width: 600 },
  { x: 3260, y: 478, width: 1300 },
  { x: 300, y: 390, width: 180 },
  { x: 575, y: 330, width: 150 },
  { x: 925, y: 385, width: 180 },
  { x: 1190, y: 315, width: 170 },
  { x: 1450, y: 385, width: 120 },
  { x: 1720, y: 375, width: 170 },
  { x: 1990, y: 315, width: 170 },
  { x: 2250, y: 250, width: 150 },
  { x: 2550, y: 365, width: 170 },
  { x: 2830, y: 290, width: 160 },
  { x: 3100, y: 225, width: 130 },
  { x: 3400, y: 380, width: 160 },
  { x: 3690, y: 320, width: 150 },
  { x: 3970, y: 260, width: 170 },
  { x: 4230, y: 390, width: 250 }
];

const FOODS: FoodDef[] = [
  { id: "apple-1", x: 350, y: 350 },
  { id: "apple-2", x: 620, y: 290 },
  { id: "apple-3", x: 960, y: 345 },
  { id: "apple-4", x: 1250, y: 275 },
  { id: "apple-5", x: 1770, y: 335 },
  { id: "apple-6", x: 2050, y: 275 },
  { id: "apple-7", x: 2590, y: 325 },
  { id: "apple-8", x: 2890, y: 250 },
  { id: "apple-9", x: 3440, y: 340 },
  { id: "apple-10", x: 3740, y: 280 },
  { id: "apple-11", x: 4025, y: 220 }
];

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  preload(): void {
    this.load.image("background", "assets/art/fantasy-valley.png");
    const loading = this.add.text(WIDTH / 2, HEIGHT / 2, "WAKING THE DRAGON...", {
      fontFamily: FONT,
      fontSize: "14px",
      color: "#fff2b8"
    }).setOrigin(0.5);
    this.load.on("complete", () => loading.destroy());
  }

  create(): void {
    createTextures(this);
    this.scene.start("title");
  }
}

export class TitleScene extends Phaser.Scene {
  constructor() {
    super("title");
  }

  create(): void {
    this.add.image(WIDTH / 2, HEIGHT / 2, "background").setDisplaySize(WIDTH, HEIGHT);
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x211640, 0.28);
    const dragon = this.add.image(250, 294, "dragon").setScale(4).setFlipX(false);
    this.tweens.add({ targets: dragon, y: 278, duration: 900, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    this.add.text(WIDTH / 2, 105, "SNACKWING", {
      fontFamily: FONT,
      fontSize: "50px",
      color: "#fff1a8",
      stroke: "#4b255f",
      strokeThickness: 10
    }).setOrigin(0.5);
    this.add.text(WIDTH / 2, 166, "A VERY HUNGRY DRAGON", {
      fontFamily: FONT,
      fontSize: "13px",
      color: "#ffd0df"
    }).setOrigin(0.5);

    const panel = this.add.rectangle(630, 308, 420, 210, 0x211640, 0.9)
      .setStrokeStyle(4, 0xf4b942);
    this.add.text(panel.x, 252, "EAT. EVOLVE. FEAST.", {
      fontFamily: FONT,
      fontSize: "13px",
      color: "#fff1a8"
    }).setOrigin(0.5);
    this.add.text(panel.x, 310, "MOVE  A D / ARROWS\nJUMP  SPACE\nFIRE  F\nPAUSE ESC", {
      fontFamily: FONT,
      fontSize: "11px",
      lineSpacing: 10,
      align: "center",
      color: "#ffffff"
    }).setOrigin(0.5);
    const prompt = this.add.text(WIDTH / 2, 465, "PRESS SPACE TO START", {
      fontFamily: FONT,
      fontSize: "16px",
      color: "#ffffff",
      backgroundColor: "#7846b8",
      padding: { x: 20, y: 14 }
    }).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.55, duration: 650, yoyo: true, repeat: -1 });
    this.input.keyboard?.once("keydown-SPACE", () => this.scene.start("game"));
  }
}

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private foods!: Phaser.Physics.Arcade.StaticGroup;
  private gates!: Phaser.Physics.Arcade.StaticGroup;
  private hazards!: Phaser.Physics.Arcade.StaticGroup;
  private checkpoints!: Phaser.Physics.Arcade.StaticGroup;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private progress = new RunProgress();
  private synth = new TinySynth();
  private jumpsUsed = 0;
  private isPaused = false;
  private invulnerable = false;
  private facing = 1;
  private fireReady = true;
  private foodText!: Phaser.GameObjects.Text;
  private abilityText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private pausePanel!: Phaser.GameObjects.Container;
  private startTime = 0;

  constructor() {
    super("game");
  }

  create(): void {
    this.progress = new RunProgress();
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, HEIGHT);
    this.cameras.main.setBackgroundColor("#9bd9e8");
    this.add.tileSprite(WORLD_WIDTH / 2, HEIGHT / 2, WORLD_WIDTH, HEIGHT, "background")
      .setScrollFactor(0.18)
      .setDisplaySize(WORLD_WIDTH, HEIGHT);
    this.add.rectangle(WORLD_WIDTH / 2, HEIGHT - 18, WORLD_WIDTH, 36, 0x211640, 0.35);

    this.createPlatforms();
    this.createPickups();
    this.createHazardsAndGates();
    this.createCheckpoints();
    this.createPlayer();
    this.createHud();
    this.createPausePanel();

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys("A,D,F,ESC") as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.on("keydown-ESC", () => this.togglePause());

    this.physics.add.collider(this.player, this.platforms, () => {
      if (this.player.body?.touching.down) this.jumpsUsed = 0;
    });
    this.physics.add.collider(this.player, this.gates);
    this.physics.add.overlap(this.player, this.foods, (_, object) => this.collectFood(object as Phaser.Physics.Arcade.Image));
    this.physics.add.overlap(this.player, this.hazards, () => this.respawn());
    this.physics.add.overlap(this.player, this.checkpoints, (_, object) => this.activateCheckpoint(object as Phaser.Physics.Arcade.Image));

    this.cameras.main.startFollow(this.player, true, 0.09, 0.09, -180, 40);
    this.cameras.main.setDeadzone(260, 120);
    this.showHint("Eat the golden apple to learn DOUBLE JUMP!", 4200);
    this.startTime = this.time.now;
  }

  update(): void {
    if (this.isPaused || !this.player.body) return;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const left = this.cursors.left.isDown || this.keys.A.isDown;
    const right = this.cursors.right.isDown || this.keys.D.isDown;
    const speed = body.blocked.down ? 220 : 205;

    if (left !== right) {
      this.facing = left ? -1 : 1;
      this.player.setVelocityX(speed * this.facing).setFlipX(this.facing < 0);
      this.player.setAngle(body.blocked.down ? Math.sin(this.time.now / 80) * 2 : 0);
    } else {
      this.player.setVelocityX(Phaser.Math.Linear(body.velocity.x, 0, body.blocked.down ? 0.22 : 0.035));
      this.player.setAngle(0);
    }

    if (Phaser.Input.Keyboard.JustDown(this.cursors.space)) this.tryJump();
    const gliding = this.progress.hasAbility("glide") && this.cursors.space.isDown && body.velocity.y > 40;
    body.setGravityY(gliding ? -760 : 0);
    if (gliding) {
      body.setMaxVelocity(300, 95);
      this.player.setAngle(this.facing * -8);
    } else {
      body.setMaxVelocity(300, 620);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.F)) this.breatheFire();
    if (this.player.y > HEIGHT + 40) this.respawn();
  }

  private createPlatforms(): void {
    this.platforms = this.physics.add.staticGroup();
    for (const def of PLATFORMS) {
      const count = Math.ceil(def.width / 64);
      for (let index = 0; index < count; index += 1) {
        const width = Math.min(64, def.width - index * 64);
        const block = this.platforms.create(def.x + index * 64 + width / 2, def.y + 20, "ground") as Phaser.Physics.Arcade.Image;
        block.setDisplaySize(width, 40).refreshBody();
      }
    }
  }

  private createPickups(): void {
    this.foods = this.physics.add.staticGroup();
    for (const food of FOODS) this.spawnFood(food.id, food.x, food.y, "apple");
    this.spawnFood("power-double", 710, 428, "golden-apple", "doubleJump");
    this.spawnFood("power-fire", 1540, 337, "pepper", "fire");
    this.spawnFood("power-glide", 2350, 200, "cloud-cake", "glide");
    this.spawnFood("final-cake", 4390, 340, "cake");
  }

  private spawnFood(id: string, x: number, y: number, texture: string, ability?: Ability): void {
    const food = this.foods.create(x, y, texture) as Phaser.Physics.Arcade.Image;
    food.setData({ id, ability });
    if (texture === "cake") food.setScale(1.35).refreshBody();
    this.tweens.add({ targets: food, y: y - 8, duration: 800 + (x % 300), yoyo: true, repeat: -1, ease: "Sine.inOut" });
  }

  private createHazardsAndGates(): void {
    this.hazards = this.physics.add.staticGroup();
    [
      [780, 492], [1535, 492], [2435, 492], [3165, 492]
    ].forEach(([x, y]) => this.hazards.create(x, y, "spike"));
    this.gates = this.physics.add.staticGroup();
    const gate1 = this.gates.create(1660, 405, "bramble") as Phaser.Physics.Arcade.Image;
    gate1.setData("id", "gate-fire");
    const gate2 = this.gates.create(3280, 405, "bramble") as Phaser.Physics.Arcade.Image;
    gate2.setData("id", "gate-final");
    this.add.text(1605, 285, "FIRE\nBURNS\nBRAMBLES", {
      fontFamily: FONT, fontSize: "9px", align: "center", color: "#fff1a8", backgroundColor: "#39204f",
      padding: { x: 8, y: 8 }
    });
    this.add.text(3225, 285, "USE ALL\nYOU HAVE\nLEARNED!", {
      fontFamily: FONT, fontSize: "9px", align: "center", color: "#fff1a8", backgroundColor: "#39204f",
      padding: { x: 8, y: 8 }
    });
  }

  private createCheckpoints(): void {
    this.checkpoints = this.physics.add.staticGroup();
    [
      [1100, 440], [2180, 440], [3480, 440]
    ].forEach(([x, y], index) => {
      const checkpoint = this.checkpoints.create(x, y, "checkpoint") as Phaser.Physics.Arcade.Image;
      checkpoint.setData({ x: x - 45, y: 390, index, active: false });
    });
  }

  private createPlayer(): void {
    this.player = this.physics.add.sprite(120, 390, "dragon");
    this.player.setScale(1.25).setCollideWorldBounds(false);
    this.player.setBounce(0.02).setDragX(600).setGravityY(900);
    this.player.body!.setSize(34, 28).setOffset(5, 4);
  }

  private createHud(): void {
    const backdrop = this.add.rectangle(18, 18, 420, 74, 0x211640, 0.88)
      .setOrigin(0).setScrollFactor(0).setDepth(50).setStrokeStyle(3, 0xf4b942);
    this.foodText = this.add.text(34, 34, "SNACKS 0 / 11", {
      fontFamily: FONT, fontSize: "11px", color: "#fff1a8"
    }).setScrollFactor(0).setDepth(51);
    this.abilityText = this.add.text(34, 64, "POWERS  ○ ○ ○", {
      fontFamily: FONT, fontSize: "10px", color: "#f2d5ff"
    }).setScrollFactor(0).setDepth(51);
    this.hintText = this.add.text(WIDTH / 2, 470, "", {
      fontFamily: BODY_FONT, fontStyle: "900", fontSize: "20px", color: "#ffffff",
      backgroundColor: "#211640dd", padding: { x: 16, y: 9 }, align: "center"
    }).setOrigin(0.5).setScrollFactor(0).setDepth(52).setAlpha(0);
    backdrop.setData("hud", true);
  }

  private createPausePanel(): void {
    const shade = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x160f2d, 0.78);
    const box = this.add.rectangle(WIDTH / 2, HEIGHT / 2, 470, 250, 0x211640, 0.98).setStrokeStyle(5, 0xf4b942);
    const title = this.add.text(WIDTH / 2, 215, "PAUSED", {
      fontFamily: FONT, fontSize: "28px", color: "#fff1a8"
    }).setOrigin(0.5);
    const body = this.add.text(WIDTH / 2, 295, "ESC  RESUME\nR  RESTART\nQ  TITLE", {
      fontFamily: FONT, fontSize: "12px", lineSpacing: 13, align: "center", color: "#ffffff"
    }).setOrigin(0.5);
    this.pausePanel = this.add.container(0, 0, [shade, box, title, body]).setScrollFactor(0).setDepth(100).setVisible(false);
    this.input.keyboard!.on("keydown-R", () => {
      if (this.isPaused) this.scene.restart();
    });
    this.input.keyboard!.on("keydown-Q", () => {
      if (this.isPaused) this.scene.start("title");
    });
  }

  private tryJump(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (body.blocked.down || body.touching.down) {
      this.jumpsUsed = 1;
      this.player.setVelocityY(-420);
      this.synth.jump();
      return;
    }
    if (this.progress.hasAbility("doubleJump") && this.jumpsUsed < 2) {
      this.jumpsUsed = 2;
      this.player.setVelocityY(-390);
      this.synth.jump();
      this.burst(this.player.x, this.player.y + 18, 0xffef88);
    }
  }

  private collectFood(food: Phaser.Physics.Arcade.Image): void {
    const id = food.getData("id") as string;
    if (id === "final-cake") {
      if (!this.progress.canFinish()) {
        this.showHint("The feast needs all three powers!", 1800);
        return;
      }
      food.disableBody(true, true);
      this.synth.win();
      this.time.delayedCall(700, () => {
        this.scene.start("victory", {
          snacks: this.regularSnackCount,
          elapsed: this.time.now - this.startTime
        });
      });
      return;
    }
    if (!this.progress.collect(id)) return;
    const ability = food.getData("ability") as Ability | undefined;
    food.disableBody(true, true);
    this.synth.eat();
    this.burst(food.x, food.y, ability ? 0xffef88 : 0xff8fa8);
    if (ability && this.progress.unlock(ability)) this.unlockAbility(ability);
    this.updateHud();
  }

  private unlockAbility(ability: Ability): void {
    this.synth.unlock();
    const messages: Record<Ability, string> = {
      doubleJump: "DOUBLE JUMP!\nPress SPACE again in the air.",
      fire: "FIRE BREATH!\nPress F to burn brambles.",
      glide: "CLOUD GLIDE!\nHold SPACE while falling."
    };
    this.showHint(messages[ability], 3500);
    this.cameras.main.flash(350, 255, 239, 136);
  }

  private updateHud(): void {
    this.foodText.setText(`SNACKS ${this.regularSnackCount} / ${FOODS.length}`);
    const icons = [
      this.progress.hasAbility("doubleJump") ? "●" : "○",
      this.progress.hasAbility("fire") ? "●" : "○",
      this.progress.hasAbility("glide") ? "●" : "○"
    ];
    this.abilityText.setText(`POWERS  ${icons.join(" ")}`);
  }

  private breatheFire(): void {
    if (!this.progress.hasAbility("fire")) {
      this.showHint("Find the spicy pepper first!", 1200);
      return;
    }
    if (!this.fireReady) return;
    this.fireReady = false;
    const flame = this.physics.add.image(this.player.x + this.facing * 42, this.player.y, "flame").setFlipX(this.facing < 0);
    flame.setVelocityX(this.facing * 440).setDepth(10);
    this.synth.fire();
    this.physics.add.overlap(flame, this.gates, (_, object) => {
      const gate = object as Phaser.Physics.Arcade.Image;
      if (gate.getData("id") === "gate-final" && !this.progress.canFinish()) {
        this.showHint("This bramble is protected by cloud magic.", 1500);
        flame.destroy();
        return;
      }
      this.burst(gate.x, gate.y, 0xff8636);
      gate.disableBody(true, true);
      flame.destroy();
    });
    this.time.delayedCall(430, () => flame.destroy());
    this.time.delayedCall(500, () => {
      this.fireReady = true;
    });
  }

  private activateCheckpoint(checkpoint: Phaser.Physics.Arcade.Image): void {
    if (checkpoint.getData("active")) return;
    checkpoint.setData("active", true).setTint(0xffef88);
    this.progress.setCheckpoint(checkpoint.getData("x"), checkpoint.getData("y"));
    this.synth.tone(660, 0.18, "triangle", 0.04);
    this.showHint("Checkpoint!", 1200);
  }

  private respawn(): void {
    if (this.invulnerable) return;
    this.invulnerable = true;
    this.synth.hurt();
    this.cameras.main.shake(180, 0.012);
    this.player.setTint(0xff8fa8).setVelocity(0, 0);
    this.time.delayedCall(300, () => {
      this.player.setPosition(this.progress.checkpoint.x, this.progress.checkpoint.y).clearTint();
      this.player.setVelocity(0, 0);
      this.jumpsUsed = 0;
      this.time.delayedCall(650, () => {
        this.invulnerable = false;
      });
    });
  }

  private showHint(message: string, duration: number): void {
    this.hintText.setText(message).setAlpha(1).setScale(0.9);
    this.tweens.killTweensOf(this.hintText);
    this.tweens.add({ targets: this.hintText, scale: 1, duration: 160, ease: "Back.out" });
    this.tweens.add({ targets: this.hintText, alpha: 0, delay: duration, duration: 300 });
  }

  private burst(x: number, y: number, color: number): void {
    for (let index = 0; index < 10; index += 1) {
      const particle = this.add.rectangle(x, y, 5, 5, color).setDepth(20);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const distance = Phaser.Math.Between(24, 62);
      this.tweens.add({
        targets: particle,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: 0,
        angle: Phaser.Math.Between(-180, 180),
        duration: 450,
        onComplete: () => particle.destroy()
      });
    }
  }

  private get regularSnackCount(): number {
    return FOODS.filter((food) => this.progress.hasFood(food.id)).length;
  }

  private togglePause(): void {
    this.isPaused = !this.isPaused;
    this.physics.world.isPaused = this.isPaused;
    this.pausePanel.setVisible(this.isPaused);
  }
}

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super("victory");
  }

  create(data: { snacks?: number; elapsed?: number }): void {
    this.add.image(WIDTH / 2, HEIGHT / 2, "background").setDisplaySize(WIDTH, HEIGHT);
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x211640, 0.35);
    this.add.image(WIDTH / 2, 230, "cake").setScale(2.1);
    const dragon = this.add.image(WIDTH / 2 - 150, 285, "dragon").setScale(2.5);
    this.tweens.add({ targets: [dragon], y: 265, angle: -5, duration: 650, yoyo: true, repeat: -1 });
    this.add.text(WIDTH / 2, 80, "FEAST COMPLETE!", {
      fontFamily: FONT, fontSize: "35px", color: "#fff1a8", stroke: "#4b255f", strokeThickness: 8
    }).setOrigin(0.5);
    const seconds = Math.max(1, Math.round((data.elapsed ?? 0) / 1000));
    this.add.text(WIDTH / 2, 390, `SNACKS ${data.snacks ?? 0}     TIME ${seconds}s`, {
      fontFamily: FONT, fontSize: "13px", color: "#ffffff", backgroundColor: "#211640dd",
      padding: { x: 14, y: 14 }
    }).setOrigin(0.5);
    const prompt = this.add.text(WIDTH / 2, 470, "SPACE  PLAY AGAIN", {
      fontFamily: FONT, fontSize: "15px", color: "#ffffff", backgroundColor: "#7846b8",
      padding: { x: 14, y: 14 }
    }).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.6, duration: 700, yoyo: true, repeat: -1 });
    this.input.keyboard?.once("keydown-SPACE", () => this.scene.start("game"));
  }
}
