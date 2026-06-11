import Phaser from "phaser";

/* ──────────────────────────────────────────────────────────
   BootScene — generates ALL pixel-art textures programmatically.
   No external assets needed.
────────────────────────────────────────────────────────── */

// ── Drawing helpers ─────────────────────────────────────────────

/** Wraps a Graphics object with mirroring helpers for left/right dragon variants */
function makePen(g: Phaser.GameObjects.Graphics, W: number, facingRight: boolean) {
  /** Mirror a rect x so the drawing flips horizontally */
  const fr = (x: number, w: number) => (facingRight ? x : W - x - w);
  /** Mirror a point x */
  const fp = (x: number) => (facingRight ? x : W - 1 - x);

  return {
    color(c: number, a = 1) { g.fillStyle(c, a); },
    rect(x: number, y: number, w: number, h: number) {
      g.fillRect(fr(x, w), y, w, h);
    },
    tri(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) {
      g.fillTriangle(fp(x1), y1, fp(x2), y2, fp(x3), y3);
    },
  };
}

// ── Dragon sprite (32 × 48) ──────────────────────────────────────
//
//  Layout when facing RIGHT:
//
//     [wing]  [neck][HEAD──snout──jaw]
//     [wing]  [body               ]
//     [tail]  [legs]     [legs]
//
//  Horn:  x=15-20, y=0-3   (back of head)
//  Head:  x=13-28, y=2-13
//  Snout: x=22-31, y=4-10  (upper jaw)
//  LJaw:  x=20-30, y=9-14  (lower jaw, teeth at y=13-16)
//  Eye:   x=22-27, y=4-8
//  Neck:  x=13-21, y=8-20
//  Body:  x=7-23,  y=18-35
//  Wing:  x=0-14,  y=2-34  (large 3-lobe bat wing)
//  FLeg:  x=9-14,  y=34-45
//  BLeg:  x=18-23, y=34-45
//  Tail:  x=0-10,  y=28-46 (behind body, dorsal spines)

function drawDragon(
  g: Phaser.GameObjects.Graphics,
  primary: number,
  dark: number,
  belly: number,
  eyeColor: number,
  facingRight: boolean,
  attacking = false,
  fireColor = 0xFF6600,
  dead = false,
) {
  if (dead) { drawDeadDragon(g, primary, dark); return; }

  const pen = makePen(g, 32, facingRight);

  // ── 1. WING (large 3-lobe bat wing, behind body) ─────────────
  pen.color(dark);
  // Wing webbing — darker outline lobe shapes
  pen.tri(13, 19,  0, 2,   2, 24);   // main lobe outline
  pen.tri(13, 19,  2, 0,   6, 18);   // top lobe outline
  pen.tri(13, 21,  0, 26,  5, 34);   // bottom lobe outline

  pen.color(belly);
  // Wing membrane — slightly lighter inner fill
  pen.tri(13, 20,  1, 4,   3, 23);
  pen.tri(13, 20,  3, 1,   6, 18);
  pen.tri(13, 21,  1, 27,  5, 33);

  // Wing bone "fingers" (dark lines from attachment point)
  pen.color(dark);
  pen.rect(0, 10, 2, 1);    // horizontal vein
  pen.rect(3, 5,  2, 1);    // upper vein
  pen.rect(1, 28, 2, 1);    // lower vein

  // ── 2. BODY ──────────────────────────────────────────────────
  pen.color(primary);
  pen.rect(7, 18, 17, 18);   // main torso

  // Belly stripe (lighter)
  pen.color(belly);
  pen.rect(10, 20, 10, 15);

  // Dorsal spines along back
  pen.color(dark);
  pen.tri(15, 18, 13, 13, 17, 18);  // spine 1
  pen.tri(19, 18, 17, 14, 21, 18);  // spine 2
  pen.tri(22, 18, 20, 15, 24, 18);  // spine 3

  // Scale texture dots
  pen.color(dark);
  pen.rect(9,  22, 2, 2);
  pen.rect(13, 25, 2, 2);
  pen.rect(9,  29, 2, 2);
  pen.rect(17, 22, 2, 2);
  pen.rect(20, 26, 2, 2);

  // ── 3. NECK ──────────────────────────────────────────────────
  pen.color(primary);
  pen.rect(13, 8, 9, 13);    // neck column

  // Neck underside lighter
  pen.color(belly);
  pen.rect(15, 10, 5, 10);

  // ── 4. HEAD ──────────────────────────────────────────────────
  // Upper skull / cranium
  pen.color(primary);
  pen.rect(12, 2, 14, 10);   // main head block

  // HORN (pointing up-back from skull)
  pen.color(dark);
  pen.tri(16, 2,  14, -3, 20, 2);   // main horn
  pen.tri(21, 2,  20, -1, 24, 2);   // small front horn nub

  // Upper jaw / snout (extends forward)
  pen.color(primary);
  pen.rect(22, 4, 10, 5);    // upper jaw

  // Lower jaw — slightly open (creating visible mouth gap)
  pen.color(dark);
  pen.rect(20, 9, 10, 5);    // lower jaw

  // Teeth row (upper)
  pen.color(0xF2F0D8);
  pen.rect(22, 13, 2, 3);    // tooth 1
  pen.rect(25, 13, 2, 3);    // tooth 2
  pen.rect(28, 13, 2, 3);    // tooth 3

  // Teeth row (lower, shorter)
  pen.rect(23, 9, 1, 2);     // lower fang 1
  pen.rect(26, 9, 1, 2);     // lower fang 2

  // Nostril
  pen.color(dark);
  pen.rect(29, 5, 2, 2);

  // Eyebrow ridge / brow
  pen.color(dark);
  pen.rect(22, 3, 6, 2);

  // Eye (large, prominent)
  pen.color(eyeColor);
  pen.rect(22, 4, 6, 5);

  // Pupil (vertical slit)
  pen.color(0x000020);
  pen.rect(24, 4, 2, 5);

  // Eye shine
  pen.color(0xFFFFFF);
  pen.rect(22, 4, 1, 2);

  // ── 5. LEGS ──────────────────────────────────────────────────
  pen.color(primary);
  pen.rect(9,  35, 5, 10);   // front leg
  pen.rect(18, 35, 5, 10);   // back leg

  // Knee bump
  pen.color(dark);
  pen.rect(9,  38, 2, 2);
  pen.rect(22, 38, 2, 2);

  // Front claws (3 toes)
  pen.color(dark);
  pen.rect(7,  44, 3, 4);    // front claw L
  pen.rect(10, 44, 3, 4);    // front claw C
  pen.rect(13, 44, 2, 3);    // front claw R (smaller)
  // Back claws
  pen.rect(17, 44, 2, 3);    // back claw L
  pen.rect(19, 44, 3, 4);    // back claw C
  pen.rect(22, 44, 3, 4);    // back claw R

  // ── 6. TAIL ──────────────────────────────────────────────────
  pen.color(primary);
  pen.rect(4, 28, 8, 5);     // tail base (behind body)
  pen.rect(0, 32, 6, 5);     // tail middle
  pen.tri(0, 37, 0, 46, 5, 39);  // tail tip

  // Tail dorsal spines
  pen.color(dark);
  pen.tri(8,  28, 6,  23, 10, 28);  // tail spine 1
  pen.tri(5,  32, 3,  27,  7, 32);  // tail spine 2
  pen.tri(2,  36, 0,  32,  4, 36);  // tail spine 3

  // Tail underside
  pen.color(belly);
  pen.rect(1, 33, 4, 4);

  // ── 7. ATTACK — fire breath ───────────────────────────────────
  if (attacking) {
    // Outer flame cone
    pen.color(fireColor, 0.95);
    pen.tri(28, 11, 32, 5, 32, 19);

    // Mid flame
    pen.color(0xFF9900, 0.9);
    pen.tri(28, 12, 32, 7, 32, 17);

    // Inner hot core
    pen.color(0xFFFF44, 0.95);
    pen.tri(29, 12, 32, 9, 32, 14);

    // Glow from mouth
    pen.color(fireColor, 0.4);
    pen.rect(25, 9, 7, 5);
  }
}

function drawDeadDragon(g: Phaser.GameObjects.Graphics, primary: number, dark: number) {
  // Dragon collapsed on ground (32 × 20)
  g.fillStyle(primary);
  g.fillRect(1, 8, 26, 8);    // body on ground
  g.fillRect(0, 9, 10, 6);    // head / neck
  g.fillRect(24, 4, 8, 5);    // tail curling up

  // Legs crumpled
  g.fillStyle(dark);
  g.fillRect(8,  15, 4, 4);
  g.fillRect(16, 15, 4, 4);

  // Closed X eyes
  g.fillStyle(0xFF2222);
  g.fillRect(2, 10, 2, 2);
  g.fillRect(4, 10, 2, 2);    // X eye

  g.fillStyle(dark);
  g.fillRect(2, 12, 2, 2);
  g.fillRect(4, 10, 2, 2);
}

// ── Tile drawers ────────────────────────────────────────────────

function drawFloorTile(g: Phaser.GameObjects.Graphics) {
  g.fillStyle(0x565668);
  g.fillRect(0, 0, 32, 32);

  // Grout lines
  g.fillStyle(0x3A3A4E);
  g.fillRect(0,  0, 32,  1);
  g.fillRect(0, 16, 32,  1);
  g.fillRect(0,  0,  1, 32);
  g.fillRect(16, 0,  1, 32);

  // Brick highlight (top-left bevel per brick)
  g.fillStyle(0x72728A);
  g.fillRect(1,  1, 14, 2);
  g.fillRect(1,  1,  2, 14);
  g.fillRect(17, 1, 14, 2);
  g.fillRect(17, 1,  2, 14);
  g.fillRect(1,  17, 14, 2);
  g.fillRect(1,  17,  2, 14);
  g.fillRect(17, 17, 14, 2);
  g.fillRect(17, 17,  2, 14);

  // Moss / detail flecks
  g.fillStyle(0x44664A);
  g.fillRect(5, 6, 2, 2);
  g.fillRect(22, 20, 2, 2);
  g.fillRect(10, 24, 2, 2);
}

function drawSpikeTile(g: Phaser.GameObjects.Graphics) {
  // Base plate
  g.fillStyle(0x4A4A5E);
  g.fillRect(0, 22, 32, 10);
  g.fillStyle(0x333344);
  g.fillRect(0, 30, 32, 2);

  // 4 spikes
  for (let i = 0; i < 4; i++) {
    const bx = i * 8 + 1;
    // Spike body
    g.fillStyle(0x9AAABB);
    g.fillTriangle(bx, 22, bx + 3, 0, bx + 6, 22);
    // Highlight edge
    g.fillStyle(0xCCDDEE);
    g.fillTriangle(bx + 1, 20, bx + 3, 2, bx + 3, 20);
    // Shadow edge
    g.fillStyle(0x667788);
    g.fillTriangle(bx + 3, 2, bx + 6, 22, bx + 3, 20);
  }
}

function drawDoor(g: Phaser.GameObjects.Graphics) {
  // Stone arch frame
  g.fillStyle(0x565668);
  g.fillRect(0, 0, 32, 64);

  // Arch interior (dark) — 5 concentric frames
  g.fillStyle(0x2A1A5E);
  g.fillRect(4, 0, 24, 54);
  g.fillStyle(0x3A1E7E);
  g.fillRect(5, 0, 22, 52);
  g.fillStyle(0x4A22A0);
  g.fillRect(6, 2, 20, 48);
  g.fillStyle(0x6628CC);
  g.fillRect(7, 4, 18, 44);
  g.fillStyle(0x8840EE);
  g.fillRect(9, 8, 14, 36);
  g.fillStyle(0xAA66FF);
  g.fillRect(11, 14, 10, 24);
  // Bright center glow
  g.fillStyle(0xDDBBFF);
  g.fillRect(12, 20, 8, 12);
  g.fillStyle(0xFFEEFF);
  g.fillRect(13, 24, 6, 6);

  // Door threshold
  g.fillStyle(0x72728A);
  g.fillRect(0, 52, 32, 6);
  g.fillRect(2, 54, 28, 4);

  // Rune marks on frame sides
  g.fillStyle(0xAA66FF);
  g.fillRect(1, 12, 3, 6);
  g.fillRect(1, 32, 3, 6);
  g.fillRect(28, 12, 3, 6);
  g.fillRect(28, 32, 3, 6);

  // Arch key-stone top
  g.fillStyle(0x72728A);
  g.fillRect(12, 0, 8, 4);
  g.fillStyle(0xAA66FF);
  g.fillRect(14, 0, 4, 4);
}

function drawHealthGem(g: Phaser.GameObjects.Graphics) {
  // Golden dragon egg (24 × 24)
  g.fillStyle(0x886600);
  g.fillEllipse(12, 13, 18, 21);
  g.fillStyle(0xCCA800);
  g.fillEllipse(12, 13, 16, 19);
  g.fillStyle(0xFFCC00);
  g.fillEllipse(12, 12, 14, 17);
  g.fillStyle(0xFFE666);
  g.fillEllipse(11, 10, 10, 11);
  // Crack pattern
  g.fillStyle(0xCC9900);
  g.fillRect(11, 8, 1, 4);
  g.fillRect(12, 10, 3, 2);
  // Shine
  g.fillStyle(0xFFFBCC);
  g.fillRect(8, 7, 4, 3);
}

function drawHPFull(g: Phaser.GameObjects.Graphics) {
  // Green dragon scale / gem (24 × 24)
  g.fillStyle(0x116622);
  g.fillEllipse(12, 12, 19, 21);
  g.fillStyle(0x228844);
  g.fillEllipse(12, 12, 16, 18);
  g.fillStyle(0x44CC66);
  g.fillEllipse(12, 11, 12, 14);
  g.fillStyle(0x99FFAA);
  g.fillRect(8, 7, 5, 4);
}

function drawHPEmpty(g: Phaser.GameObjects.Graphics) {
  g.fillStyle(0x222232);
  g.fillEllipse(12, 12, 19, 21);
  g.fillStyle(0x2A2A3E);
  g.fillEllipse(12, 12, 16, 18);
  g.fillStyle(0x1A1A2A);
  g.fillEllipse(12, 11, 12, 14);
}

// ── BootScene ────────────────────────────────────────────────────

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  create() {
    const genD = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      draw(g);
      g.generateTexture(key, w, h);
      g.destroy();
    };

    // ── Tiles ──
    genD("tile-floor",  32, 32, drawFloorTile);
    genD("spike",       32, 32, drawSpikeTile);
    genD("door",        32, 64, drawDoor);
    genD("health-gem",  24, 24, drawHealthGem);
    genD("hp-full",     24, 24, drawHPFull);
    genD("hp-empty",    24, 24, drawHPEmpty);

    // ── Background ──
    genD("bg", 800, 450, (g) => {
      g.fillStyle(0x0C0C1E);
      g.fillRect(0, 0, 800, 450);
      // cave ceiling stalactites
      g.fillStyle(0x14142A);
      for (let x = 0; x < 800; x += 44) {
        g.fillTriangle(x, 0, x + 22, 0, x + 11, 28 + ((x * 7) % 18));
      }
      // cave floor bump
      g.fillStyle(0x10101E);
      g.fillRect(0, 380, 800, 70);
      // faint rock textures
      g.fillStyle(0x161628);
      for (let i = 0; i < 20; i++) {
        g.fillRect((i * 97) % 750, 100 + ((i * 53) % 250), 30 + (i * 13) % 40, 8);
      }
    });

    // ── Blank (1×1, used by particle emitter) ──
    genD("blank", 2, 2, (g) => {
      g.fillStyle(0xFFFFFF);
      g.fillRect(0, 0, 2, 2);
    });

    // ── Player — teal SkyWing ──
    const PP = 0x1FAABC;   // primary teal
    const PD = 0x0D6E7A;   // dark teal
    const PB = 0x33CCD8;   // belly / wing membrane (lighter)
    const PE = 0xFFE033;   // eye yellow

    genD("player-idle-r",   32, 48, (g) => drawDragon(g, PP, PD, PB, PE, true,  false));
    genD("player-idle-l",   32, 48, (g) => drawDragon(g, PP, PD, PB, PE, false, false));
    genD("player-attack-r", 32, 48, (g) => drawDragon(g, PP, PD, PB, PE, true,  true,  0xFF6600));
    genD("player-attack-l", 32, 48, (g) => drawDragon(g, PP, PD, PB, PE, false, true,  0xFF6600));
    genD("player-hurt-r",   32, 48, (g) => drawDragon(g, 0xFFFFFF, 0xBBBBBB, 0xDDDDDD, PE, true));
    genD("player-hurt-l",   32, 48, (g) => drawDragon(g, 0xFFFFFF, 0xBBBBBB, 0xDDDDDD, PE, false));
    genD("player-dead",     32, 20, (g) => drawDeadDragon(g, PP, PD));

    // ── Enemy — dark purple NightWing ──
    const EP = 0x4A1E80;   // primary purple
    const ED = 0x280E4A;   // dark purple
    const EB = 0x6A3AAA;   // belly / wing (lighter purple)
    const EE = 0xFF2222;   // eye red

    genD("enemy-idle-l",   32, 48, (g) => drawDragon(g, EP, ED, EB, EE, false, false));
    genD("enemy-idle-r",   32, 48, (g) => drawDragon(g, EP, ED, EB, EE, true,  false));
    genD("enemy-attack-l", 32, 48, (g) => drawDragon(g, EP, ED, EB, EE, false, true,  0xCC1100));
    genD("enemy-attack-r", 32, 48, (g) => drawDragon(g, EP, ED, EB, EE, true,  true,  0xCC1100));
    genD("enemy-hurt-l",   32, 48, (g) => drawDragon(g, 0xFFCCCC, 0xBB8888, 0xFFAAAA, EE, false));
    genD("enemy-dead",     32, 20, (g) => drawDeadDragon(g, EP, ED));

    this.scene.start("TitleScene");
  }
}
