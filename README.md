# 🐉 Dragon Legacy

### *Wings of Fire × Prince of Persia* — a pixel-art platformer you can play in the browser

[![Play Now](https://img.shields.io/badge/▶_Play_Now-Live_Demo-2ea043?style=for-the-badge)](https://dragons-legacy--elisectan.replit.app/)
&nbsp;
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![Phaser](https://img.shields.io/badge/Phaser-4-8a2be2?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)
![Built with Replit](https://img.shields.io/badge/Built_with-Replit-f26207?style=for-the-badge&logo=replit&logoColor=white)

> Play as a teal **SkyWing dragon** breaking out of a **NightWing stronghold** — run, leap, breathe fire, and dodge spike traps across three levels of increasing difficulty.

---

## 🎬 Gameplay

<video src="https://github.com/etantechpm/Dragons-Legacy/raw/main/docs/demo.mp4" controls muted loop playsinline width="100%"></video>

> **Video not playing?** [▶ Watch the demo clip](https://github.com/etantechpm/Dragons-Legacy/raw/main/docs/demo.mp4) · or [play the live build →](https://dragons-legacy--elisectan.replit.app/)

---

## ✨ What it is

**Dragon Legacy** is a fully playable, retro pixel-art browser game — a love letter to the cinematic platforming of *Prince of Persia*, re-skinned into the *Wings of Fire* dragon universe.

You guide a young SkyWing through an enemy fortress across **three handcrafted levels**, combining precise jumps, timing, and ranged fire-breath combat to survive. Every pixel of art is **drawn in code** — there are no image files anywhere in the project.

It was designed, built, and shipped end-to-end as a personal study in **building real software with AI tooling**.

---

## 🎮 How to play

| Key | Action |
| :-- | :-- |
| **← →** | Move left / right |
| **↑** or **Space** | Jump |
| **Z** or **Shift** | Fire-breath attack |
| ⚠️ **Spikes** | Instant death — avoid them! |

**Goal:** reach the exit of each level. Defeat or evade patrolling NightWings, grab health gems to recover, and clear all three stages to win.

---

## 🧩 Core mechanics

- **Three escalating levels** — each a tight, single-screen puzzle of platforms, enemies, and hazards.
- **Fire-breath combat** — a ranged attack on a cooldown timer; time it against patrolling enemies.
- **Smart enemy AI** — guards **patrol** until you enter a ~150px detection range, then switch to **pursue & attack**.
- **Fair-play damage** — player *invincibility frames* after each hit prevent cheap rapid-fire deaths.
- **Instant-death spikes** — one touch ends the run, with a quick retry screen to jump back in.
- **Health gems** — collectibles that restore HP mid-level.

---

## 🛠️ Tech stack

| Layer | Choice |
| :-- | :-- |
| **Language** | TypeScript 5.9 |
| **Game engine** | Phaser 4 — Canvas renderer, Arcade Physics |
| **App shell** | React 19 + Vite |
| **Runtime** | Node.js 24 |
| **Monorepo** | pnpm workspaces |
| **Built on** | Replit |

---

## 🏛️ How it's built

A few engineering decisions worth calling out:

- **100% procedural art.** Every texture — the dragon, enemies, tiles, spikes, gems — is generated at boot with Phaser's `Graphics.generateTexture()`. The repo ships **zero image assets**, which keeps it tiny and fully self-contained.
- **Levels as text maps.** Each stage is a `25×14` tile grid stored as a string array. Special characters (`P` player, `E` enemy, `D` door, `S` spike, `H` health, `X` wall) are parsed into live game objects when the scene loads — so new levels are just new strings.
- **Fixed 800×448 canvas.** Each level is designed to fit the viewport exactly, so there's no camera scrolling to manage — clean, arcade-style screens.
- **Scene-driven flow.** Boot → Title → Game → Death/Win, each a self-contained Phaser scene mounted inside a React wrapper.

---

## 📁 Project structure

```
artifacts/wings-of-fire-game/
├── src/
│   ├── App.tsx                  # React wrapper that mounts the Phaser game
│   └── game/
│       ├── scenes/
│       │   ├── BootScene.ts     # procedurally draws all pixel-art textures
│       │   ├── TitleScene.ts    # start screen
│       │   ├── GameScene.ts     # main loop: player, enemies, physics, combat
│       │   ├── DeathScene.ts    # death screen + retry
│       │   └── WinScene.ts      # victory screen
│       ├── constants.ts         # tile size, speeds, HP, cooldowns
│       └── levels.ts            # the 3 levels as string-encoded tile maps
lib/ · scripts/                  # shared workspace utilities
```

---

## 🚀 Run it locally

**Prerequisites:** Node.js 24 and [pnpm](https://pnpm.io/).

```bash
# install dependencies
pnpm install

# start the game (Vite dev server)
pnpm --filter @workspace/wings-of-fire-game run dev

# type-check the whole workspace
pnpm run typecheck
```

Then open the printed local URL in your browser.

---

## 💡 Why I built it

I lead product, and I believe the best product leaders stay close to the craft. **Dragon Legacy** was my way to learn this generation of AI-assisted build tools the only way that really teaches you anything — by shipping something real, end to end.

It's also a project I could build *with* my kid: an excellent, tangible way to show, firsthand, what AI makes possible today.

---

<div align="center">

**[▶ Play Dragon Legacy](https://dragons-legacy--elisectan.replit.app/)** · Built by [Elise Tan](https://www.linkedin.com/in/elisetan) · Made with Replit

</div>
