import Phaser from "phaser";

export default class DeathScene extends Phaser.Scene {
  constructor() {
    super({ key: "DeathScene" });
  }

  create(data: { level?: number }) {
    const { width, height } = this.scale;
    const level = data?.level ?? 1;

    this.cameras.main.setBackgroundColor("#000000");
    this.cameras.main.fadeIn(300, 0, 0, 0);

    // Red vignette overlay
    const vignette = this.add.graphics();
    vignette.fillStyle(0x330000, 0.55);
    vignette.fillRect(0, 0, width, height);

    // "YOU HAVE PERISHED" — big, dramatic
    this.add
      .text(width / 2, height / 2 - 95, "YOU HAVE PERISHED", {
        fontFamily: "monospace",
        fontSize: "42px",
        color: "#CC2200",
        stroke: "#000000",
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    // Dead dragon sprite
    const dragon = this.add.image(width / 2, height / 2 - 20, "player-dead")
      .setOrigin(0.5)
      .setScale(3)
      .setAlpha(0);
    this.tweens.add({
      targets: dragon, alpha: 0.9, duration: 600, ease: "Power2",
    });

    // Flavour text
    const quotes = [
      "The NightWings have claimed another soul...",
      "Your scales grow cold in the darkness...",
      "The dragonet's journey ends here...",
      "Darkness swallows the flames...",
      "Even the bravest dragons fall...",
    ];
    const quote = quotes[Math.floor(Math.random() * quotes.length)];

    this.add.text(width / 2, height / 2 + 50, quote, {
      fontFamily: "monospace",
      fontSize: "15px",
      color: "#AA5544",
      stroke: "#000000",
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 82, `Fell on Level ${level}`, {
      fontFamily: "monospace",
      fontSize: "13px",
      color: "#664444",
    }).setOrigin(0.5);

    // Retry button
    const retryBtn = this.add
      .text(width / 2, height / 2 + 125, "[ RETRY LEVEL ]", {
        fontFamily: "monospace",
        fontSize: "22px",
        color: "#FFCC44",
        stroke: "#000000",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    retryBtn.on("pointerover", () => retryBtn.setColor("#FFFFFF"));
    retryBtn.on("pointerout", () => retryBtn.setColor("#FFCC44"));
    retryBtn.on("pointerdown", () => this.retry(level));

    this.tweens.add({
      targets: retryBtn, alpha: 0.3, duration: 600,
      yoyo: true, repeat: -1,
    });

    // Title button
    const titleBtn = this.add
      .text(width / 2, height / 2 + 165, "[ RETURN TO TITLE ]", {
        fontFamily: "monospace",
        fontSize: "15px",
        color: "#8899AA",
        stroke: "#000000",
        strokeThickness: 2,
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    titleBtn.on("pointerover", () => titleBtn.setColor("#FFFFFF"));
    titleBtn.on("pointerout", () => titleBtn.setColor("#8899AA"));
    titleBtn.on("pointerdown", () => this.scene.start("TitleScene"));

    // Keyboard shortcuts
    this.input.keyboard?.once("keydown-R", () => this.retry(level));
    this.input.keyboard?.once("keydown-ENTER", () => this.retry(level));
    this.input.keyboard?.once("keydown-ESC", () => this.scene.start("TitleScene"));

    // Blood-red particle drips (decorative)
    const emitter = this.add.particles(width / 2, height / 2 - 15, "blank", {
      speed: { min: 10, max: 35 },
      angle: { min: 80, max: 100 },
      scale: { start: 6, end: 2 },
      alpha: { start: 0.7, end: 0 },
      tint: [0xAA0000, 0x880000],
      lifespan: 1200,
      frequency: 180,
      quantity: 1,
    });
    this.time.delayedCall(3000, () => emitter.stop());
  }

  retry(level: number) {
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.time.delayedCall(400, () => {
      this.scene.start("GameScene", { level, hp: 3 });
    });
  }
}
