import Phaser from "phaser";

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: "TitleScene" });
  }

  create() {
    const { width, height } = this.scale;

    // Background
    this.add.image(0, 0, "bg").setOrigin(0, 0);

    // Fire particles (fake — just orange rects fading up)
    const emitter = this.add.particles(width / 2, height - 60, "blank", {
      speed: { min: 20, max: 60 },
      angle: { min: 260, max: 280 },
      scale: { start: 20, end: 0 },
      alpha: { start: 0.8, end: 0 },
      tint: [0xFF6600, 0xFF4400, 0xFFAA00],
      lifespan: 900,
      frequency: 60,
      quantity: 2,
    });

    // Title text — glow layers
    this.add
      .text(width / 2, 80, "WINGS OF FIRE", {
        fontFamily: "monospace",
        fontSize: "52px",
        color: "#FF8800",
        stroke: "#AA4400",
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, 138, "Prince of Persia Tribute", {
        fontFamily: "monospace",
        fontSize: "20px",
        color: "#CC88FF",
        stroke: "#330066",
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    // Dragon subtitle
    this.add
      .text(width / 2, 178, "A pixel-art adventure through the dragonet world", {
        fontFamily: "monospace",
        fontSize: "13px",
        color: "#8899AA",
      })
      .setOrigin(0.5);

    // Controls panel
    const panelX = width / 2 - 160;
    const panelY = 220;
    const panel = this.add.graphics();
    panel.fillStyle(0x0D0D1E, 0.88);
    panel.fillRoundedRect(panelX, panelY, 320, 150, 8);
    panel.lineStyle(2, 0x4422AA, 1);
    panel.strokeRoundedRect(panelX, panelY, 320, 150, 8);

    this.add
      .text(width / 2, panelY + 16, "— CONTROLS —", {
        fontFamily: "monospace",
        fontSize: "13px",
        color: "#AA88FF",
      })
      .setOrigin(0.5);

    const controls = [
      ["← →", "Move"],
      ["↑  /  SPACE", "Jump"],
      ["Z  or  SHIFT", "Fire Breath Attack"],
      ["Survive spikes!", "They kill instantly"],
    ];
    controls.forEach(([key, desc], i) => {
      const y = panelY + 40 + i * 26;
      this.add
        .text(panelX + 20, y, key, {
          fontFamily: "monospace",
          fontSize: "12px",
          color: "#FFCC44",
        });
      this.add
        .text(panelX + 155, y, desc, {
          fontFamily: "monospace",
          fontSize: "12px",
          color: "#AABBCC",
        });
    });

    // Start prompt
    const startText = this.add
      .text(width / 2, 400, "PRESS  ENTER  or  CLICK  TO  BEGIN", {
        fontFamily: "monospace",
        fontSize: "16px",
        color: "#FFFFFF",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: startText,
      alpha: 0.1,
      duration: 700,
      yoyo: true,
      repeat: -1,
    });

    // Start triggers
    this.input.keyboard?.once("keydown-ENTER", () => this.startGame());
    this.input.keyboard?.once("keydown-SPACE", () => this.startGame());
    this.input.once("pointerdown", () => this.startGame());
  }

  startGame() {
    this.scene.start("GameScene", { level: 1, hp: 3 });
  }
}
