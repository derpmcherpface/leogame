import Phaser from "phaser";
import { TinySynth } from "./audio";
import { getLevel, getNextLevel, LEVELS, type LevelDefinition } from "./levels";
import { Ability, RunProgress } from "./progress";
import { newSave, SaveStore, type SaveData } from "./save";
import { createTextures } from "./textures";

const WIDTH = 960;
const HEIGHT = 540;
const FONT = '"Press Start 2P", monospace';
const BODY_FONT = '"Nunito", sans-serif';
const NORMAL_GRAVITY = 900;
const GLIDE_GRAVITY = 180;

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
  private store = new SaveStore(window.localStorage);

  constructor() {
    super("title");
  }

  create(): void {
    const save = this.store.load();
    const currentLevel = getLevel(save.currentLevelId);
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
    this.add.text(panel.x, 392, `CONTINUE: ${currentLevel.name}\nLEVELS: ${save.unlockedLevelIds.length} / ${LEVELS.length}`, {
      fontFamily: FONT,
      fontSize: "9px",
      lineSpacing: 8,
      align: "center",
      color: "#ffd0df"
    }).setOrigin(0.5);
    const prompt = this.add.text(WIDTH / 2, 465, "SPACE CONTINUE     N NEW GAME", {
      fontFamily: FONT,
      fontSize: "12px",
      color: "#ffffff",
      backgroundColor: "#7846b8",
      padding: { x: 20, y: 14 }
    }).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.55, duration: 650, yoyo: true, repeat: -1 });
    this.input.keyboard?.once("keydown-SPACE", () => this.scene.start("game", { levelId: save.currentLevelId }));
    this.input.keyboard?.once("keydown-N", () => {
      const freshSave = this.store.clear();
      this.scene.start("game", { levelId: freshSave.currentLevelId });
    });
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
  private activeLevel: LevelDefinition = LEVELS[0];
  private store = new SaveStore(window.localStorage);
  private saveData: SaveData = newSave();
  private requestedLevelId?: string;
  private boss?: Phaser.Physics.Arcade.Sprite;
  private bossProjectiles?: Phaser.Physics.Arcade.Group;
  private bossTimer?: Phaser.Time.TimerEvent;
  private bossHealthText?: Phaser.GameObjects.Text;
  private bossHealth = 0;
  private bossActive = false;
  private bossDefeated = false;

  constructor() {
    super("game");
  }

  init(data: { levelId?: string }): void {
    this.requestedLevelId = data.levelId;
  }

  create(): void {
    this.boss = undefined;
    this.bossTimer = undefined;
    this.bossHealthText = undefined;
    this.bossActive = false;
    this.bossDefeated = false;
    this.saveData = this.store.load();
    const requested = getLevel(this.requestedLevelId ?? this.saveData.currentLevelId);
    this.activeLevel = this.saveData.unlockedLevelIds.includes(requested.id)
      ? requested
      : getLevel(this.saveData.currentLevelId);
    const savedLevel = this.saveData.levels[this.activeLevel.id];
    this.progress = new RunProgress({
      abilities: this.saveData.abilities,
      foods: savedLevel?.foods,
      checkpoint: savedLevel?.checkpoint ?? this.activeLevel.spawn
    });
    this.saveData.currentLevelId = this.activeLevel.id;
    this.persistProgress();

    this.physics.world.setBounds(0, 0, this.activeLevel.worldWidth, HEIGHT);
    this.cameras.main.setBounds(0, 0, this.activeLevel.worldWidth, HEIGHT);
    this.cameras.main.setBackgroundColor("#9bd9e8");
    this.add.tileSprite(this.activeLevel.worldWidth / 2, HEIGHT / 2, this.activeLevel.worldWidth, HEIGHT, "background")
      .setScrollFactor(0.18)
      .setDisplaySize(this.activeLevel.worldWidth, HEIGHT)
      .setTint(this.activeLevel.tint);
    this.add.rectangle(this.activeLevel.worldWidth / 2, HEIGHT - 18, this.activeLevel.worldWidth, 36, 0x211640, 0.35);

    this.createPlatforms();
    this.createPickups();
    this.createHazardsAndGates();
    this.createCheckpoints();
    this.createPlayer();
    this.createHud();
    this.updateHud();
    this.createBoss();
    this.createPausePanel();

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys("A,D,F,ESC") as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.on("keydown-ESC", () => this.togglePause());

    this.physics.add.collider(this.player, this.platforms, () => {
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      if (body.blocked.down || body.touching.down) this.jumpsUsed = 0;
    });
    this.physics.add.collider(this.player, this.gates);
    this.physics.add.overlap(this.player, this.foods, (_, object) => this.collectFood(object as Phaser.Physics.Arcade.Image));
    this.physics.add.overlap(this.player, this.hazards, () => this.respawn());
    this.physics.add.overlap(this.player, this.checkpoints, (_, object) => this.activateCheckpoint(object as Phaser.Physics.Arcade.Image));
    if (this.boss && this.bossProjectiles) {
      this.physics.add.collider(this.player, this.boss, () => this.respawn());
      this.physics.add.overlap(this.player, this.bossProjectiles, (_, object) => {
        (object as Phaser.Physics.Arcade.Image).destroy();
        this.respawn();
      });
    }

    this.cameras.main.startFollow(this.player, true, 0.09, 0.09, -180, 40);
    this.cameras.main.setDeadzone(260, 120);
    this.showHint(this.activeLevel.intro, 4200);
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
    body.setGravityY(gliding ? GLIDE_GRAVITY : NORMAL_GRAVITY);
    if (gliding) {
      body.setMaxVelocity(300, 95);
      this.player.setAngle(this.facing * -8);
    } else {
      body.setMaxVelocity(300, 620);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.F)) this.breatheFire();
    if (!this.bossActive && this.activeLevel.boss && this.player.x >= this.activeLevel.boss.arenaStart) {
      this.activateBoss();
    }
    if (this.player.y > HEIGHT + 40) this.respawn();
  }

  private createPlatforms(): void {
    this.platforms = this.physics.add.staticGroup();
    for (const def of this.activeLevel.platforms) {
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
    for (const food of this.activeLevel.foods) {
      if (!this.progress.hasFood(food.id)) {
        this.spawnFood(food.id, food.x, food.y, food.texture ?? "apple", food.ability);
      }
    }
    if (this.activeLevel.id === LEVELS[0].id) {
      if (!this.progress.hasAbility("doubleJump")) {
        this.spawnFood("power-double", 710, 428, "golden-apple", "doubleJump");
      }
      if (!this.progress.hasAbility("fire")) {
        this.spawnFood("power-fire", 1540, 337, "pepper", "fire");
      }
      if (!this.progress.hasAbility("glide")) {
        this.spawnFood("power-glide", 2350, 200, "cloud-cake", "glide");
      }
    }
    if (!this.activeLevel.boss) {
      this.spawnFood("final-cake", this.activeLevel.finalCake.x, this.activeLevel.finalCake.y, "cake");
    }
  }

  private spawnFood(id: string, x: number, y: number, texture: string, ability?: Ability): void {
    const food = this.foods.create(x, y, texture) as Phaser.Physics.Arcade.Image;
    food.setData({ id, ability });
    if (texture === "cake") food.setScale(1.35).refreshBody();
    this.tweens.add({ targets: food, y: y - 8, duration: 800 + (x % 300), yoyo: true, repeat: -1, ease: "Sine.inOut" });
  }

  private createHazardsAndGates(): void {
    this.hazards = this.physics.add.staticGroup();
    this.activeLevel.hazards.forEach(([x, y]) => this.hazards.create(x, y, "spike"));
    this.gates = this.physics.add.staticGroup();
    this.activeLevel.gates.forEach((def) => {
      const gate = this.gates.create(def.x, def.y, "bramble") as Phaser.Physics.Arcade.Image;
      gate.setData({ id: def.id, requiresAllAbilities: def.requiresAllAbilities ?? false });
    });
  }

  private createCheckpoints(): void {
    this.checkpoints = this.physics.add.staticGroup();
    this.activeLevel.checkpoints.forEach(({ x, y }, index) => {
      const checkpoint = this.checkpoints.create(x + 45, y + 50, "checkpoint") as Phaser.Physics.Arcade.Image;
      const active = this.progress.checkpoint.x >= x;
      checkpoint.setData({ x, y, index, active });
      if (active) checkpoint.setTint(0xffef88);
    });
  }

  private createPlayer(): void {
    this.player = this.physics.add.sprite(this.progress.checkpoint.x, this.progress.checkpoint.y, "dragon");
    this.player.setScale(1.25).setCollideWorldBounds(false);
    this.player.setBounce(0.02).setDragX(600).setGravityY(NORMAL_GRAVITY);
    this.player.body!.setSize(34, 28).setOffset(5, 4);
  }

  private createBoss(): void {
    const definition = this.activeLevel.boss;
    if (!definition) return;
    this.bossHealth = definition.health;
    this.boss = this.physics.add.sprite(definition.x, definition.y, "boss");
    this.boss.setImmovable(true).setDepth(12);
    const bossBody = this.boss.body as Phaser.Physics.Arcade.Body;
    bossBody.setAllowGravity(false).setSize(76, 90).setOffset(10, 10);
    this.bossProjectiles = this.physics.add.group({ allowGravity: false });
    this.bossHealthText = this.add.text(WIDTH / 2, 108, "", {
      fontFamily: FONT,
      fontSize: "12px",
      color: "#fff1a8",
      backgroundColor: "#4a164fee",
      padding: { x: 16, y: 10 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(55).setVisible(false);
    this.tweens.add({
      targets: this.boss,
      y: definition.y - 105,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut"
    });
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
    this.add.text(WIDTH - 24, 25, this.activeLevel.name, {
      fontFamily: FONT, fontSize: "10px", color: "#fff1a8",
      backgroundColor: "#211640dd", padding: { x: 12, y: 9 }
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(51);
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
      if (this.isPaused) this.scene.restart({ levelId: this.activeLevel.id });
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
      this.completeLevel();
      this.time.delayedCall(700, () => {
        const nextLevel = getNextLevel(this.activeLevel.id);
        this.scene.start("victory", {
          snacks: this.regularSnackCount,
          totalSnacks: this.activeLevel.foods.length,
          elapsed: this.time.now - this.startTime,
          levelName: this.activeLevel.name,
          nextLevelId: nextLevel?.id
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
    this.persistProgress();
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
    this.foodText.setText(`SNACKS ${this.regularSnackCount} / ${this.activeLevel.foods.length}`);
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
      if (gate.getData("requiresAllAbilities") && !this.progress.canFinish()) {
        this.showHint("This bramble is protected by cloud magic.", 1500);
        flame.destroy();
        return;
      }
      this.burst(gate.x, gate.y, 0xff8636);
      gate.disableBody(true, true);
      flame.destroy();
    });
    if (this.boss && !this.bossDefeated) {
      this.physics.add.overlap(flame, this.boss, () => {
        if (!flame.active || !this.bossActive) return;
        flame.destroy();
        this.hitBoss();
      });
    }
    this.time.delayedCall(430, () => flame.destroy());
    this.time.delayedCall(500, () => {
      this.fireReady = true;
    });
  }

  private activateCheckpoint(checkpoint: Phaser.Physics.Arcade.Image): void {
    if (checkpoint.getData("active")) return;
    checkpoint.setData("active", true).setTint(0xffef88);
    this.progress.setCheckpoint(checkpoint.getData("x"), checkpoint.getData("y"));
    this.persistProgress();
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

  private activateBoss(): void {
    if (!this.boss || !this.bossHealthText || !this.activeLevel.boss) return;
    this.bossActive = true;
    this.bossHealthText.setVisible(true);
    this.updateBossHud();
    this.showHint("THE SUGAR BARON!\nDodge the sugar shots and use FIRE!", 3000);
    this.cameras.main.shake(400, 0.01);
    this.bossTimer = this.time.addEvent({
      delay: 1250,
      loop: true,
      callback: () => this.fireBossProjectile()
    });
  }

  private fireBossProjectile(): void {
    if (!this.bossActive || this.bossDefeated || !this.boss || !this.bossProjectiles) return;
    const projectile = this.bossProjectiles.create(this.boss.x - 40, this.boss.y, "sugar-shot") as Phaser.Physics.Arcade.Image;
    const angle = Phaser.Math.Angle.Between(projectile.x, projectile.y, this.player.x, this.player.y);
    const speed = 245 + (this.activeLevel.boss!.health - this.bossHealth) * 12;
    projectile.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed).setDepth(11);
    projectile.setAngularVelocity(260);
    this.time.delayedCall(5500, () => {
      if (projectile.active) projectile.destroy();
    });
  }

  private hitBoss(): void {
    if (!this.boss || this.bossDefeated) return;
    this.bossHealth -= 1;
    this.boss.setTint(0xffef88);
    this.cameras.main.shake(120, 0.008);
    this.synth.tone(160, 0.15, "sawtooth", 0.05);
    this.burst(this.boss.x, this.boss.y, 0xff8636);
    this.time.delayedCall(140, () => this.boss?.clearTint());
    this.updateBossHud();
    if (this.bossHealth <= 0) this.defeatBoss();
  }

  private updateBossHud(): void {
    const maxHealth = this.activeLevel.boss?.health ?? 0;
    this.bossHealthText?.setText(`SUGAR BARON  ${"◆".repeat(this.bossHealth)}${"◇".repeat(maxHealth - this.bossHealth)}`);
  }

  private defeatBoss(): void {
    if (!this.boss || !this.bossProjectiles) return;
    this.bossDefeated = true;
    this.bossActive = false;
    this.bossTimer?.remove();
    this.bossProjectiles.clear(true, true);
    this.bossHealthText?.setText("SUGAR BARON DEFEATED!");
    this.synth.win();
    this.cameras.main.flash(500, 255, 239, 136);
    this.burst(this.boss.x, this.boss.y, 0xffef88);
    this.boss.disableBody(true, true);
    this.time.delayedCall(900, () => {
      this.bossHealthText?.setVisible(false);
      this.spawnFood("final-cake", this.activeLevel.finalCake.x, this.activeLevel.finalCake.y, "cake");
      this.showHint("The royal cake is yours!", 2400);
    });
  }

  private get regularSnackCount(): number {
    return this.activeLevel.foods.filter((food) => this.progress.hasFood(food.id)).length;
  }

  private persistProgress(): void {
    const snapshot = this.progress.snapshot();
    this.saveData.currentLevelId = this.activeLevel.id;
    this.saveData.abilities = snapshot.abilities;
    this.saveData.levels[this.activeLevel.id] = {
      foods: snapshot.foods,
      checkpoint: snapshot.checkpoint
    };
    this.store.save(this.saveData);
  }

  private completeLevel(): void {
    if (!this.saveData.completedLevelIds.includes(this.activeLevel.id)) {
      this.saveData.completedLevelIds.push(this.activeLevel.id);
    }
    const nextLevel = getNextLevel(this.activeLevel.id);
    if (nextLevel) {
      if (!this.saveData.unlockedLevelIds.includes(nextLevel.id)) {
        this.saveData.unlockedLevelIds.push(nextLevel.id);
      }
      this.saveData.currentLevelId = nextLevel.id;
    } else {
      this.saveData.currentLevelId = this.activeLevel.id;
    }
    this.store.save(this.saveData);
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

  create(data: {
    snacks?: number;
    totalSnacks?: number;
    elapsed?: number;
    levelName?: string;
    nextLevelId?: string;
  }): void {
    this.add.image(WIDTH / 2, HEIGHT / 2, "background").setDisplaySize(WIDTH, HEIGHT);
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x211640, 0.35);
    this.add.image(WIDTH / 2, 230, "cake").setScale(2.1);
    const dragon = this.add.image(WIDTH / 2 - 150, 285, "dragon").setScale(2.5);
    this.tweens.add({ targets: [dragon], y: 265, angle: -5, duration: 650, yoyo: true, repeat: -1 });
    this.add.text(WIDTH / 2, 65, "FEAST COMPLETE!", {
      fontFamily: FONT, fontSize: "35px", color: "#fff1a8", stroke: "#4b255f", strokeThickness: 8
    }).setOrigin(0.5);
    this.add.text(WIDTH / 2, 116, data.levelName ?? "LEVEL COMPLETE", {
      fontFamily: FONT, fontSize: "12px", color: "#ffd0df"
    }).setOrigin(0.5);
    const seconds = Math.max(1, Math.round((data.elapsed ?? 0) / 1000));
    this.add.text(
      WIDTH / 2,
      390,
      `SNACKS ${data.snacks ?? 0}/${data.totalSnacks ?? 0}     TIME ${seconds}s`,
      {
      fontFamily: FONT, fontSize: "13px", color: "#ffffff", backgroundColor: "#211640dd",
      padding: { x: 14, y: 14 }
      }
    ).setOrigin(0.5);
    const promptLabel = data.nextLevelId ? "SPACE  NEXT LEVEL" : "SPACE  TITLE";
    const prompt = this.add.text(WIDTH / 2, 470, promptLabel, {
      fontFamily: FONT, fontSize: "15px", color: "#ffffff", backgroundColor: "#7846b8",
      padding: { x: 14, y: 14 }
    }).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.6, duration: 700, yoyo: true, repeat: -1 });
    this.input.keyboard?.once("keydown-SPACE", () => {
      if (data.nextLevelId) this.scene.start("game", { levelId: data.nextLevelId });
      else this.scene.start("title");
    });
  }
}
