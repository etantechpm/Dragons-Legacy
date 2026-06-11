import Phaser from "phaser";

export default class WinScene extends Phaser.Scene {
  constructor() {
    super({ key: "WinScene" });
  }

  create() {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor("#000010");
    this.cameras.main.fadeIn(500, 0, 0, 0);

    // Background glow
    this.add.image(0, 0, "bg").setOrigin(0, 0).setAlpha(0.4);

    // Golden rays
    const rays = this.add.graphics();
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const x2 = width / 2 + Math.cos(angle) * 600;
      const y2 = height / 2 - 80 + Math.sin(angle) * 400;
      rays.lineStyle(24, 0xFFAA00, 0.06);
      rays.lineBetween(width / 2, height / 2 - 80, x2, y2);
    }

    // Celebration particles
    this.add.particles(width / 2, height / 2 - 80, "blank", {
      speed: { min: 60, max: 200 },
      angle: { min: 0, max: 360 },
      scale: { start: 8, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xFFCC00, 0xFF8800, 0xFF4488, 0x88FFCC, 0x44AAFF],
      lifespan: 1400,
      frequency: 50,
      quantity: 3,
    });

    // Dragon image — victorious (flying, using idle-r scaled up)
    const dragon = this.add.image(width / 2, height / 2 - 90, "player-idle-r")
      .setScale(5).setAlpha(0);
    this.tweens.add({ targets: dragon, alpha: 1, duration: 800, ease: "Power2" });
    this.tweens.add({
      targets: dragon, y: height / 2 - 100,
      duration: 1200, yoyo: true, repeat: -1, ease: "Sine.easeInOut",
    });

    // Title
    this.add.text(width / 2, 40, "WINGS OF FIRE", {
      fontFamily: "monospace", fontSize: "38px",
      color: "#FF8800", stroke: "#441100", strokeThickness: 5,
    }).setOrigin(0.5);

    // Victory text
    const vic = this.add.text(width / 2, height / 2 + 20, "YOU ESCAPED!", {
      fontFamily: "monospace", fontSize: "44px",
      color: "#FFEE44", stroke: "#000000", strokeThickness: 6,
    }).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: vic, alpha: 1, delay: 600, duration: 700 });

    this.add.text(width / 2, height / 2 + 75,
      "The dragonet has escaped the NightWing stronghold!", {
      fontFamily: "monospace", fontSize: "14px",
      color: "#AACCEE", stroke: "#000", strokeThickness: 2,
    }).setOrigin(0.5).setAlpha(0);

    this.add.text(width / 2, height / 2 + 98,
      "All three trials conquered. The world awaits.", {
      fontFamily: "monospace", fontSize: "13px",
      color: "#778899",
    }).setOrigin(0.5);

    // Play again
    const playAgain = this.add.text(width / 2, height / 2 + 148, "[ PLAY AGAIN ]", {
      fontFamily: "monospace", fontSize: "22px",
      color: "#44FFAA", stroke: "#000", strokeThickness: 3,
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    playAgain.on("pointerover", () => playAgain.setColor("#FFFFFF"));
    playAgain.on("pointerout", () => playAgain.setColor("#44FFAA"));
    playAgain.on("pointerdown", () => {
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(500, () => this.scene.start("TitleScene"));
    });

    this.tweens.add({ targets: playAgain, alpha: 0.2, duration: 800, yoyo: true, repeat: -1 });

    this.input.keyboard?.once("keydown-ENTER", () => {
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(500, () => this.scene.start("TitleScene"));
    });
  }
}
