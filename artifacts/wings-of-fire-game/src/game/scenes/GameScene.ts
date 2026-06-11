import Phaser from "phaser";
import {
  TILE, CANVAS_W, CANVAS_H,
  PLAYER_SPEED, PLAYER_JUMP, MAX_HP,
  ATTACK_RANGE, ATTACK_DURATION, ATTACK_COOLDOWN,
  ENEMY_ATTACK_COOLDOWN, INVINCIBLE_DURATION, TOTAL_LEVELS,
} from "../constants";
import { LEVELS } from "../levels";

interface EnemyState {
  sprite: Phaser.Physics.Arcade.Sprite;
  hp: number;
  direction: number;
  state: "patrol" | "combat" | "hurt" | "dead";
  attackCooldown: number;
  hurtTimer: number;
  patrolLeft: number;
  patrolRight: number;
  facingRight: boolean;
  alreadyHitThisSwing: boolean;
}

export default class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private spikes!: Phaser.Physics.Arcade.StaticGroup;
  private healthGems!: Phaser.Physics.Arcade.StaticGroup;
  private door!: Phaser.Physics.Arcade.Image;

  private enemyStates: EnemyState[] = [];

  // Player state
  private playerHP = MAX_HP;
  private facingRight = true;
  private isAttacking = false;
  private attackTimer = 0;
  private attackCooldown = 0;
  private isInvincible = false;
  private invincibleTimer = 0;
  private isDead = false;
  private isAdvancing = false;

  private currentLevel = 1;

  // HUD
  private hpIcons: Phaser.GameObjects.Image[] = [];
  private messageText!: Phaser.GameObjects.Text;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private attackKey!: Phaser.Input.Keyboard.Key;
  private attackKey2!: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: "GameScene" });
  }

  create(data: { level?: number; hp?: number }) {
    this.currentLevel = data?.level ?? 1;
    this.playerHP = data?.hp ?? MAX_HP;

    // Reset state
    this.isDead = false;
    this.isAdvancing = false;
    this.isAttacking = false;
    this.attackTimer = 0;
    this.attackCooldown = 0;
    this.isInvincible = false;
    this.invincibleTimer = 0;
    this.enemyStates = [];
    this.hpIcons = [];

    const levelIndex = this.currentLevel - 1;
    const levelData = LEVELS[levelIndex];

    // Background
    this.add.image(0, 0, "bg").setOrigin(0, 0).setDepth(0);

    // Build level from map
    this.buildLevel(levelData.map);

    // HUD
    this.buildHUD(levelData.subtitle, levelData.name);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.attackKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.attackKey2 = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);

    // Brief intro
    this.cameras.main.fadeIn(400, 0, 0, 0);
    this.showMessage(`${levelData.subtitle}: ${levelData.name}`, 2200);
  }

  // ── Level builder ───────────────────────────────────────

  buildLevel(map: string[]) {
    this.platforms = this.physics.add.staticGroup();
    this.spikes = this.physics.add.staticGroup();
    this.healthGems = this.physics.add.staticGroup();

    let playerX = 64;
    let playerY = 400;
    const enemySpawns: { x: number; y: number }[] = [];
    let doorX = CANVAS_W - TILE / 2;
    let doorY = 0;

    for (let row = 0; row < map.length; row++) {
      for (let col = 0; col < map[row].length; col++) {
        const ch = map[row][col];
        const cx = col * TILE + TILE / 2;
        const cy = row * TILE + TILE / 2;

        switch (ch) {
          case "X": {
            const tile = this.platforms.create(cx, cy, "tile-floor") as Phaser.Physics.Arcade.Image;
            tile.setOrigin(0.5).setDepth(2).refreshBody();
            break;
          }
          case "S": {
            const spike = this.spikes.create(cx, cy, "spike") as Phaser.Physics.Arcade.Image;
            spike.setOrigin(0.5).setDepth(2).refreshBody();
            (spike.body as Phaser.Physics.Arcade.StaticBody).setSize(28, 18).setOffset(2, 8);
            spike.refreshBody();
            break;
          }
          case "P":
            playerX = cx;
            playerY = row * TILE + TILE - 4;
            break;
          case "E":
            enemySpawns.push({ x: cx, y: row * TILE + TILE - 4 });
            break;
          case "D":
            doorX = cx;
            doorY = row * TILE;
            break;
          case "H": {
            const gem = this.healthGems.create(cx, cy - 4, "health-gem") as Phaser.Physics.Arcade.Image;
            gem.setOrigin(0.5).setDepth(3).refreshBody();
            this.tweens.add({
              targets: gem, y: cy - 12, duration: 900,
              yoyo: true, repeat: -1, ease: "Sine.easeInOut",
            });
            break;
          }
        }
      }
    }

    // ── Door ──────────────────────────────────────────────
    this.door = this.physics.add.image(doorX, doorY, "door")
      .setOrigin(0.5, 0).setDepth(1) as Phaser.Physics.Arcade.Image;
    const doorBody = this.door.body as Phaser.Physics.Arcade.Body;
    doorBody.setAllowGravity(false).setImmovable(true);
    this.tweens.add({ targets: this.door, alpha: 0.7, duration: 1000, yoyo: true, repeat: -1 });

    // ── Player ────────────────────────────────────────────
    this.player = this.physics.add.sprite(playerX, playerY, "player-idle-r");
    this.player.setOrigin(0.5, 1).setDepth(5).setCollideWorldBounds(true);
    const pb = this.player.body as Phaser.Physics.Arcade.Body;
    pb.setSize(18, 42).setOffset(7, 6);

    // ── Enemies ───────────────────────────────────────────
    enemySpawns.forEach(({ x, y }) => {
      const sprite = this.physics.add.sprite(x, y, "enemy-idle-l");
      sprite.setOrigin(0.5, 1).setDepth(4).setCollideWorldBounds(true);
      (sprite.body as Phaser.Physics.Arcade.Body).setSize(18, 42).setOffset(7, 6);

      this.physics.add.collider(sprite, this.platforms);

      const state: EnemyState = {
        sprite, hp: 2, direction: -1,
        state: "patrol",
        attackCooldown: ENEMY_ATTACK_COOLDOWN * 0.6,
        hurtTimer: 0,
        patrolLeft: Math.max(TILE, x - 3 * TILE),
        patrolRight: Math.min(CANVAS_W - TILE, x + 3 * TILE),
        facingRight: false,
        alreadyHitThisSwing: false,
      };
      this.enemyStates.push(state);
    });

    // ── Colliders & overlaps ──────────────────────────────
    this.physics.add.collider(this.player, this.platforms);

    this.physics.add.overlap(this.player, this.spikes, () => {
      if (!this.isDead) this.killPlayer();
    });

    this.physics.add.overlap(
      this.player, this.healthGems,
      (_p, gem) => {
        (gem as Phaser.Physics.Arcade.Image).destroy();
        this.healPlayer();
      },
    );

    this.physics.add.overlap(this.player, this.door, () => {
      if (!this.isAdvancing && !this.isDead) this.advanceLevel();
    });
  }

  // ── HUD ─────────────────────────────────────────────────

  buildHUD(subtitle: string, name: string) {
    // HP scale icons
    for (let i = 0; i < MAX_HP; i++) {
      const icon = this.add.image(16 + i * 28, 16, "hp-full")
        .setScrollFactor(0).setDepth(20);
      this.hpIcons.push(icon);
    }

    this.add.text(CANVAS_W / 2, 12, `${subtitle} — ${name}`, {
      fontFamily: "monospace", fontSize: "13px",
      color: "#AABBCC", stroke: "#000", strokeThickness: 2,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20);

    this.add.text(CANVAS_W - 8, CANVAS_H - 8,
      "← → Move   ↑ / SPACE Jump   Z / SHIFT Attack",
      { fontFamily: "monospace", fontSize: "11px", color: "#445566" })
      .setOrigin(1, 1).setScrollFactor(0).setDepth(20);

    this.messageText = this.add.text(CANVAS_W / 2, CANVAS_H / 2 - 50, "", {
      fontFamily: "monospace", fontSize: "20px",
      color: "#FFFFFF", stroke: "#000", strokeThickness: 4,
      backgroundColor: "#00000099",
      padding: { x: 16, y: 8 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30).setAlpha(0);
  }

  showMessage(msg: string, duration = 1800) {
    this.messageText.setText(msg).setAlpha(1);
    this.time.delayedCall(duration, () => {
      this.tweens.add({ targets: this.messageText, alpha: 0, duration: 400 });
    });
  }

  updateHPDisplay() {
    this.hpIcons.forEach((icon, i) => {
      icon.setTexture(i < this.playerHP ? "hp-full" : "hp-empty");
    });
  }

  // ── Actions ──────────────────────────────────────────────

  healPlayer() {
    if (this.playerHP < MAX_HP) {
      this.playerHP++;
      this.updateHPDisplay();
      this.showMessage("♦ Health restored!", 1000);
    }
  }

  hurtPlayer() {
    if (this.isInvincible || this.isDead) return;
    this.playerHP = Math.max(0, this.playerHP - 1);
    this.updateHPDisplay();
    if (this.playerHP <= 0) { this.killPlayer(); return; }

    this.isInvincible = true;
    this.invincibleTimer = INVINCIBLE_DURATION;
    (this.player.body as Phaser.Physics.Arcade.Body).setVelocityY(-140);
    this.player.setTexture(this.facingRight ? "player-hurt-r" : "player-hurt-l");
    this.time.delayedCall(250, () => {
      if (!this.isDead) this.player.setTexture(this.facingRight ? "player-idle-r" : "player-idle-l");
    });
    this.cameras.main.shake(140, 0.005);
  }

  killPlayer() {
    if (this.isDead) return;
    this.isDead = true;
    this.playerHP = 0;
    this.updateHPDisplay();

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0).setEnable(false);
    this.player.setTexture("player-dead").setOrigin(0.5, 0.5).setDepth(5);

    this.cameras.main.shake(300, 0.008);

    this.tweens.add({
      targets: this.player, alpha: 0, y: this.player.y + 16,
      duration: 700, ease: "Power2",
      onComplete: () => {
        this.cameras.main.fadeOut(400, 0, 0, 0);
        this.time.delayedCall(600, () => {
          this.scene.start("DeathScene", { level: this.currentLevel });
        });
      },
    });
  }

  hitEnemy(enemy: EnemyState) {
    if (enemy.state === "dead" || enemy.alreadyHitThisSwing) return;
    enemy.alreadyHitThisSwing = true;
    enemy.hp--;

    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    const kbDir = this.facingRight ? 1 : -1;
    body.setVelocityX(kbDir * 130).setVelocityY(-70);

    if (enemy.hp <= 0) {
      enemy.state = "dead";
      body.setEnable(false);
      enemy.sprite.setTexture("enemy-dead").setOrigin(0.5, 0.5);
      this.tweens.add({ targets: enemy.sprite, alpha: 0, delay: 1400, duration: 500 });
    } else {
      enemy.state = "hurt";
      enemy.hurtTimer = 480;
      enemy.sprite.setTexture("enemy-hurt-l");
    }

    this.cameras.main.flash(80, 255, 120, 0);
  }

  advanceLevel() {
    if (this.isAdvancing || this.isDead) return;
    this.isAdvancing = true;

    if (this.currentLevel >= TOTAL_LEVELS) {
      this.showMessage("Freedom! You escaped!", 1000);
      this.cameras.main.fadeOut(700, 255, 240, 200);
      this.time.delayedCall(900, () => this.scene.start("WinScene"));
    } else {
      this.showMessage("Level clear! Onward!", 1000);
      this.cameras.main.fadeOut(600, 0, 0, 50);
      this.time.delayedCall(800, () => {
        this.scene.start("GameScene", { level: this.currentLevel + 1, hp: this.playerHP });
      });
    }
  }

  // ── Main loop ────────────────────────────────────────────

  update(_time: number, delta: number) {
    if (this.isDead || this.isAdvancing) return;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const grounded = body.blocked.down;

    // ── Invincibility timer ────
    if (this.isInvincible) {
      this.invincibleTimer -= delta;
      this.player.setAlpha(Math.sin(this.invincibleTimer * 0.025) > 0 ? 1 : 0.35);
      if (this.invincibleTimer <= 0) {
        this.isInvincible = false;
        this.player.setAlpha(1);
      }
    }

    // ── Attack timers ──────────
    if (this.attackCooldown > 0) this.attackCooldown -= delta;

    if (this.isAttacking) {
      this.attackTimer -= delta;
      if (this.attackTimer <= 0) {
        this.isAttacking = false;
        // Reset hit flags
        this.enemyStates.forEach((e) => (e.alreadyHitThisSwing = false));
        this.player.setTexture(this.facingRight ? "player-idle-r" : "player-idle-l");
      } else {
        this.checkAttackHits();
      }
    }

    // ── Input ──────────────────
    const left = this.cursors.left.isDown;
    const right = this.cursors.right.isDown;
    const jumpJust = Phaser.Input.Keyboard.JustDown(this.cursors.up!) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space!);
    const attackJust =
      Phaser.Input.Keyboard.JustDown(this.attackKey) ||
      Phaser.Input.Keyboard.JustDown(this.attackKey2);

    // Horizontal move
    if (left) {
      body.setVelocityX(-PLAYER_SPEED);
      this.facingRight = false;
      if (!this.isAttacking) this.player.setTexture("player-idle-l");
    } else if (right) {
      body.setVelocityX(PLAYER_SPEED);
      this.facingRight = true;
      if (!this.isAttacking) this.player.setTexture("player-idle-r");
    } else {
      body.setVelocityX(0);
      if (!this.isAttacking)
        this.player.setTexture(this.facingRight ? "player-idle-r" : "player-idle-l");
    }

    // Jump
    if (jumpJust && grounded) {
      body.setVelocityY(PLAYER_JUMP);
    }

    // Attack
    if (attackJust && !this.isAttacking && this.attackCooldown <= 0) {
      this.isAttacking = true;
      this.attackTimer = ATTACK_DURATION;
      this.attackCooldown = ATTACK_COOLDOWN;
      this.player.setTexture(this.facingRight ? "player-attack-r" : "player-attack-l");
      this.checkAttackHits();
    }

    // ── Enemy AI ───────────────
    this.enemyStates.forEach((e) => this.updateEnemy(e, delta));
  }

  checkAttackHits() {
    const px = this.player.x;
    const py = this.player.y;
    this.enemyStates.forEach((enemy) => {
      if (enemy.state === "dead" || enemy.alreadyHitThisSwing) return;
      const dist = Math.abs(px - enemy.sprite.x);
      const sameLevel = Math.abs(py - enemy.sprite.y) < 55;
      const inFront = this.facingRight ? enemy.sprite.x > px - 12 : enemy.sprite.x < px + 12;
      if (dist < ATTACK_RANGE && sameLevel && inFront) {
        this.hitEnemy(enemy);
      }
    });
  }

  updateEnemy(enemy: EnemyState, delta: number) {
    if (enemy.state === "dead") return;

    const { sprite } = enemy;
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    const dist = Math.abs(this.player.x - sprite.x);
    const sameLevel = Math.abs(this.player.y - sprite.y) < 60;

    // ── Hurt recovery ──
    if (enemy.state === "hurt") {
      enemy.hurtTimer -= delta;
      if (enemy.hurtTimer <= 0) {
        enemy.state = dist < 150 && sameLevel ? "combat" : "patrol";
        sprite.setTexture(enemy.facingRight ? "enemy-idle-r" : "enemy-idle-l");
      }
      return;
    }

    // ── Combat ──
    if (dist < 150 && sameLevel) {
      enemy.state = "combat";
      enemy.facingRight = this.player.x > sprite.x;
      body.setVelocityX(0);

      enemy.attackCooldown -= delta;
      if (dist < ATTACK_RANGE + 8 && enemy.attackCooldown <= 0) {
        enemy.attackCooldown = ENEMY_ATTACK_COOLDOWN;
        sprite.setTexture(enemy.facingRight ? "enemy-attack-r" : "enemy-attack-l");
        this.time.delayedCall(320, () => {
          if (enemy.state !== "dead")
            sprite.setTexture(enemy.facingRight ? "enemy-idle-r" : "enemy-idle-l");
        });
        this.hurtPlayer();
      } else {
        sprite.setTexture(enemy.facingRight ? "enemy-idle-r" : "enemy-idle-l");
      }
    } else {
      // ── Patrol ──
      enemy.state = "patrol";
      if (sprite.x <= enemy.patrolLeft || body.blocked.left) enemy.direction = 1;
      else if (sprite.x >= enemy.patrolRight || body.blocked.right) enemy.direction = -1;

      enemy.facingRight = enemy.direction > 0;
      body.setVelocityX(enemy.direction * 55);
      sprite.setTexture(enemy.facingRight ? "enemy-idle-r" : "enemy-idle-l");
    }
  }
}
