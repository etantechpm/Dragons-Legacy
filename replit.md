# Wings of Fire: Prince of Persia Tribute

A pixel-art browser game inspired by Prince of Persia, themed around the Wings of Fire dragon world. Play as a teal SkyWing dragon escaping a NightWing stronghold through 3 levels of platforming, combat, and spike-dodging.

## Run & Operate

- `pnpm --filter @workspace/wings-of-fire-game run dev` — run the game (port varies)
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Game: Phaser 4 (Canvas, Arcade Physics)
- Frontend: React 19 + Vite

## Where things live

- `artifacts/wings-of-fire-game/src/game/` — all game logic
  - `scenes/BootScene.ts` — procedurally draws all pixel-art textures
  - `scenes/TitleScene.ts` — title/start screen
  - `scenes/GameScene.ts` — main gameplay (player, enemies, physics, combat)
  - `scenes/DeathScene.ts` — death screen with retry
  - `scenes/WinScene.ts` — victory screen
  - `constants.ts` — TILE size, speeds, HP, cooldowns
  - `levels.ts` — 3 levels as string-encoded tile maps
- `artifacts/wings-of-fire-game/src/App.tsx` — React wrapper mounting Phaser

## Game Controls

| Key | Action |
|-----|--------|
| ← → | Move left / right |
| ↑ or SPACE | Jump |
| Z or SHIFT | Fire breath attack |
| Spikes | Instant death — avoid! |

## Architecture decisions

- All graphics generated procedurally in BootScene using Phaser Graphics.generateTexture — no external assets needed
- Levels are 25×14 tile grids stored as string arrays; special chars (P, E, D, S, H, X) parsed at scene create time
- Enemy AI: patrol → detect-player (150px range) → combat; attacks on cooldown
- Player invincibility frames prevent rapid double-hits
- No camera scrolling needed — 800×448 canvas fits all levels exactly

## Product

A playable pixel-art Prince of Persia tribute with Wings of Fire dragon theme. 3 levels of increasing difficulty with running, jumping, fire-breath combat, spike traps, health gems, and a death/win screen.

## User preferences

_Populate as you build._

## Gotchas

- Phaser 4.x is installed (not 3.x) — some Phaser 3 API names differ (e.g. no `strokeStyle()` on Graphics; use `lineStyle()`)
- `pnpm run dev` at workspace root does nothing — use `restart_workflow` or the workflow panel
