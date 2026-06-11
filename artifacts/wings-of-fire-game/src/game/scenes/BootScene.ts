import Phaser from "phaser";

/* ──────────────────────────────────────────────────────────
   BootScene — generates ALL pixel-art textures programmatically.
   No external assets needed.
────────────────────────────────────────────────────────── */

function make(scene: Phaser.Scene, w: number, h: number) {
  return scene.make.graphics({ x: 0, y: 0, add: false });
}

// ── draw helpers ───────────────────────────────────────────

function drawDragonBody(
  g: Phaser.GameObjects.Graphics,
  primary: number,
  dark: number,
  wingColor: number,
  eyeColor: number,
  facingRight: boolean
) {
  const fx = facingRight ? 1 : -1;
  const ox = facingRight ? 0 : 31; // x-offset for flipping

  const px = (x: number) => (facingRight ? x : 31 - x);

  // Wing (behind body)
  g.fillStyle(wingColor);
  g.fillTriangle(px(2), 8, px(11), 4, px(11), 26);

  // Body
  g.fillStyle(primary);
  g.fillRect(px(8) < px(22) ? px(8) : px(22), 16, 14, 18); // torso

  // Neck
  g.fillRect(px(10) < px(18) ? px(10) : px(18), 7, 9, 12);

  // Head
  g.fillRect(px(8) < px(22) ? px(8) : px(22), 1, 15, 10);

  // Snout
  g.fillStyle(dark);
  if (facingRight) {
    g.fillRect(20, 4, 9, 5);
  } else {
    g.fillRect(3, 4, 9, 5);
  }

  // Eye
  g.fillStyle(eyeColor);
  if (facingRight) g.fillRect(22, 3, 4, 3);
  else g.fillRect(6, 3, 4, 3);

  // Belly scales (lighter strip)
  g.fillStyle(wingColor);
  g.fillRect(px(12) < px(16) ? px(12) : px(16), 16, 5, 18);

  // Front leg
  g.fillStyle(primary);
  if (facingRight) {
    g.fillRect(9, 33, 5, 13);
    g.fillRect(18, 33, 5, 13);
  } else {
    g.fillRect(8, 33, 5, 13);
    g.fillRect(18, 33, 5, 13);
  }

  // Claws
  g.fillStyle(dark);
  if (facingRight) {
    g.fillRect(8, 43, 3, 5);
    g.fillRect(11, 43, 3, 5);
    g.fillRect(17, 43, 3, 5);
    g.fillRect(20, 43, 3, 5);
  } else {
    g.fillRect(8, 43, 3, 5);
    g.fillRect(11, 43, 3, 5);
    g.fillRect(17, 43, 3, 5);
    g.fillRect(20, 43, 3, 5);
  }

  // Tail
  g.fillStyle(primary);
  if (facingRight) {
    g.fillTriangle(10, 28, 0, 42, 10, 40);
  } else {
    g.fillTriangle(22, 28, 32, 42, 22, 40);
  }
}

function drawAttackFrame(
  g: Phaser.GameObjects.Graphics,
  primary: number,
  dark: number,
  wingColor: number,
  eyeColor: number,
  fireColor: number,
  facingRight: boolean
) {
  drawDragonBody(g, primary, dark, wingColor, eyeColor, facingRight);

  // Fire breath
  g.fillStyle(fireColor);
  if (facingRight) {
    g.fillTriangle(26, 5, 32, 2, 32, 9);
  } else {
    g.fillTriangle(6, 5, 0, 2, 0, 9);
  }
  // Inner fire (brighter)
  g.fillStyle(0xFFFF00);
  if (facingRight) {
    g.fillTriangle(26, 6, 31, 4, 31, 8);
  } else {
    g.fillTriangle(6, 6, 1, 4, 1, 8);
  }
}

function drawHurtFrame(
  g: Phaser.GameObjects.Graphics,
  primary: number,
  dark: number,
  wingColor: number,
  eyeColor: number,
  facingRight: boolean
) {
  // Flash white tint — draw normally but offset slightly
  drawDragonBody(g, 0xFFFFFF, 0xCCCCCC, 0xEEEEEE, eyeColor, facingRight);
}

function drawDeadFrame(g: Phaser.GameObjects.Graphics, primary: number) {
  // Dragon lying on ground (32x16)
  g.fillStyle(primary);
  g.fillRect(2, 6, 28, 8);   // body on ground
  g.fillRect(0, 8, 10, 5);   // head
  g.fillRect(22, 4, 8, 4);   // tail up
  // X eyes
  g.fillStyle(0xFF0000);
  g.fillRect(3, 9, 2, 2);
  g.fillRect(5, 9, 2, 2);
}

// ── tile drawers ───────────────────────────────────────────

function drawFloorTile(g: Phaser.GameObjects.Graphics) {
  // Stone floor — dark gray base
  g.fillStyle(0x5A5A6E);
  g.fillRect(0, 0, 32, 32);
  // Stone brick pattern
  g.fillStyle(0x4A4A5E);
  g.fillRect(0, 0, 32, 1);
  g.fillRect(0, 0, 1, 32);
  g.fillRect(31, 0, 1, 32);
  g.fillRect(0, 31, 32, 1);
  // Highlight (top-left bevel)
  g.fillStyle(0x6E6E82);
  g.fillRect(1, 1, 30, 2);
  g.fillRect(1, 1, 2, 30);
  // Center grout lines
  g.fillStyle(0x3A3A50);
  g.fillRect(0, 15, 32, 2);
  g.fillRect(15, 0, 2, 32);
  // Mortar dot accents
  g.fillStyle(0x7E7E92);
  g.fillRect(6, 6, 3, 3);
  g.fillRect(22, 6, 3, 3);
  g.fillRect(6, 22, 3, 3);
  g.fillRect(22, 22, 3, 3);
}

function drawBgTile(g: Phaser.GameObjects.Graphics) {
  // Dark cave background
  g.fillStyle(0x1A1A28);
  g.fillRect(0, 0, 32, 32);
  // Subtle rock texture
  g.fillStyle(0x22222E);
  g.fillRect(4, 8, 8, 6);
  g.fillRect(16, 4, 10, 4);
  g.fillRect(2, 22, 6, 8);
  g.fillRect(20, 20, 10, 6);
}

function drawSpikeTile(g: Phaser.GameObjects.Graphics) {
  // Base
  g.fillStyle(0x4A4A5E);
  g.fillRect(0, 24, 32, 8);
  // Spikes (5 triangles)
  g.fillStyle(0xB8C4D4);
  for (let i = 0; i < 4; i++) {
    const bx = i * 8 + 1;
    g.fillTriangle(bx, 24, bx + 4, 2, bx + 7, 24);
  }
  // Highlight on spikes
  g.fillStyle(0xDEEAFA);
  for (let i = 0; i < 4; i++) {
    const bx = i * 8 + 2;
    g.fillTriangle(bx, 22, bx + 2, 6, bx + 3, 22);
  }
}

function drawDoor(g: Phaser.GameObjects.Graphics) {
  // Archway/portal (32x64)
  // Stone frame
  g.fillStyle(0x5A5A6E);
  g.fillRect(0, 0, 32, 64);
  // Arch curve (fake it with rects)
  g.fillStyle(0x3A3A50);
  g.fillRect(4, 0, 24, 52);
  // Portal glow (inner)
  g.fillStyle(0x1A0A3A);
  g.fillRect(6, 4, 20, 46);
  // Portal shimmer layers
  g.fillStyle(0x4400AA);
  g.fillRect(7, 5, 18, 44);
  g.fillStyle(0x6620CC);
  g.fillRect(8, 8, 16, 38);
  g.fillStyle(0x8840EE);
  g.fillRect(10, 12, 12, 30);
  // Bright center
  g.fillStyle(0xBB88FF);
  g.fillRect(12, 18, 8, 18);
  g.fillStyle(0xDDCCFF);
  g.fillRect(13, 22, 6, 10);
  // Rune marks on frame
  g.fillStyle(0x8840EE);
  g.fillRect(1, 10, 3, 8);
  g.fillRect(28, 10, 3, 8);
  g.fillRect(1, 36, 3, 8);
  g.fillRect(28, 36, 3, 8);
  // Bottom threshold
  g.fillStyle(0x6E6E82);
  g.fillRect(0, 52, 32, 12);
  g.fillStyle(0x4A4A5E);
  g.fillRect(2, 54, 28, 8);
}

function drawHealthGem(g: Phaser.GameObjects.Graphics) {
  // Dragon egg / health gem (24x24)
  // Egg shape with a golden shimmer
  g.fillStyle(0xAA8800);
  g.fillEllipse(12, 12, 20, 22);
  g.fillStyle(0xFFCC00);
  g.fillEllipse(12, 11, 16, 18);
  g.fillStyle(0xFFEE88);
  g.fillEllipse(9, 8, 8, 8);
  // Shine
  g.fillStyle(0xFFFFCC);
  g.fillRect(7, 6, 4, 3);
}

function drawHPFull(g: Phaser.GameObjects.Graphics) {
  // A scale/claw icon (24x24)
  g.fillStyle(0x22BB44);
  g.fillEllipse(12, 12, 18, 20);
  g.fillStyle(0x44EE66);
  g.fillEllipse(12, 11, 14, 16);
  g.fillStyle(0xAAFFBB);
  g.fillRect(8, 7, 5, 4);
}

function drawHPEmpty(g: Phaser.GameObjects.Graphics) {
  g.fillStyle(0x333344);
  g.fillEllipse(12, 12, 18, 20);
  g.fillStyle(0x222233);
  g.fillEllipse(12, 11, 14, 16);
}

// ───────────────────────────────────────────────────────────

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  create() {
    // Floor tile
    {
      const g = make(this, 32, 32);
      drawFloorTile(g);
      g.generateTexture("tile-floor", 32, 32);
      g.destroy();
    }

    // Background tile
    {
      const g = make(this, 32, 32);
      drawBgTile(g);
      g.generateTexture("tile-bg", 32, 32);
      g.destroy();
    }

    // Spike tile
    {
      const g = make(this, 32, 32);
      drawSpikeTile(g);
      g.generateTexture("spike", 32, 32);
      g.destroy();
    }

    // Door (32x64)
    {
      const g = make(this, 32, 64);
      drawDoor(g);
      g.generateTexture("door", 32, 64);
      g.destroy();
    }

    // Health gem (24x24)
    {
      const g = make(this, 24, 24);
      drawHealthGem(g);
      g.generateTexture("health-gem", 24, 24);
      g.destroy();
    }

    // HP icons
    {
      const g = make(this, 24, 24);
      drawHPFull(g);
      g.generateTexture("hp-full", 24, 24);
      g.destroy();
    }
    {
      const g = make(this, 24, 24);
      drawHPEmpty(g);
      g.generateTexture("hp-empty", 24, 24);
      g.destroy();
    }

    // Player — teal SkyWing dragon
    const P_PRIMARY = 0x2AAAB4;
    const P_DARK    = 0x1A7A82;
    const P_WING    = 0x1E8890;
    const P_EYE     = 0xFFE066;

    {
      const g = make(this, 32, 48);
      drawDragonBody(g, P_PRIMARY, P_DARK, P_WING, P_EYE, true);
      g.generateTexture("player-idle-r", 32, 48);
      g.destroy();
    }
    {
      const g = make(this, 32, 48);
      drawDragonBody(g, P_PRIMARY, P_DARK, P_WING, P_EYE, false);
      g.generateTexture("player-idle-l", 32, 48);
      g.destroy();
    }
    {
      const g = make(this, 32, 48);
      drawAttackFrame(g, P_PRIMARY, P_DARK, P_WING, P_EYE, 0xFF6600, true);
      g.generateTexture("player-attack-r", 32, 48);
      g.destroy();
    }
    {
      const g = make(this, 32, 48);
      drawAttackFrame(g, P_PRIMARY, P_DARK, P_WING, P_EYE, 0xFF6600, false);
      g.generateTexture("player-attack-l", 32, 48);
      g.destroy();
    }
    {
      const g = make(this, 32, 48);
      drawHurtFrame(g, P_PRIMARY, P_DARK, P_WING, P_EYE, true);
      g.generateTexture("player-hurt-r", 32, 48);
      g.destroy();
    }
    {
      const g = make(this, 32, 48);
      drawHurtFrame(g, P_PRIMARY, P_DARK, P_WING, P_EYE, false);
      g.generateTexture("player-hurt-l", 32, 48);
      g.destroy();
    }
    // Player dead (32x20 — lying down)
    {
      const g = make(this, 32, 20);
      drawDeadFrame(g, P_PRIMARY);
      g.generateTexture("player-dead", 32, 20);
      g.destroy();
    }

    // Enemy — dark purple NightWing dragon
    const E_PRIMARY = 0x5A2E8C;
    const E_DARK    = 0x3A1A60;
    const E_WING    = 0x4A2478;
    const E_EYE     = 0xFF3333;

    {
      const g = make(this, 32, 48);
      drawDragonBody(g, E_PRIMARY, E_DARK, E_WING, E_EYE, false);
      g.generateTexture("enemy-idle-l", 32, 48);
      g.destroy();
    }
    {
      const g = make(this, 32, 48);
      drawDragonBody(g, E_PRIMARY, E_DARK, E_WING, E_EYE, true);
      g.generateTexture("enemy-idle-r", 32, 48);
      g.destroy();
    }
    {
      const g = make(this, 32, 48);
      drawAttackFrame(g, E_PRIMARY, E_DARK, E_WING, E_EYE, 0xFF2200, false);
      g.generateTexture("enemy-attack-l", 32, 48);
      g.destroy();
    }
    {
      const g = make(this, 32, 48);
      drawAttackFrame(g, E_PRIMARY, E_DARK, E_WING, E_EYE, 0xFF2200, true);
      g.generateTexture("enemy-attack-r", 32, 48);
      g.destroy();
    }
    {
      const g = make(this, 32, 48);
      drawHurtFrame(g, E_PRIMARY, E_DARK, E_WING, E_EYE, false);
      g.generateTexture("enemy-hurt-l", 32, 48);
      g.destroy();
    }
    {
      const g = make(this, 32, 20);
      drawDeadFrame(g, E_PRIMARY);
      g.generateTexture("enemy-dead", 32, 20);
      g.destroy();
    }

    // Background gradient (800x450)
    {
      const g = make(this, 800, 450);
      // Deep cave background — dark blue/purple gradient
      g.fillStyle(0x0A0A18);
      g.fillRect(0, 0, 800, 450);
      // Subtle cave roof texture
      g.fillStyle(0x0E0E22);
      for (let x = 0; x < 800; x += 40) {
        for (let y = 0; y < 100; y += 20) {
          g.fillRect(x + (y % 40), y, 20, 10);
        }
      }
      g.generateTexture("bg", 800, 450);
      g.destroy();
    }

    // Platform hint (invisible, 1x1 for logic only)
    {
      const g = make(this, 1, 1);
      g.fillStyle(0x000000, 0);
      g.fillRect(0, 0, 1, 1);
      g.generateTexture("blank", 1, 1);
      g.destroy();
    }

    this.scene.start("TitleScene");
  }
}
