export interface LevelData {
  name: string;
  subtitle: string;
  map: string[];
}

// Map key:
//   X = solid floor/wall
//   . = empty (air)
//   S = spike (instant death)
//   P = player start
//   E = enemy
//   D = door (exit) — placed as a 1x2 sprite at this tile's top-left
//   H = health gem (+1 hp)
// Grid: 25 cols x 14 rows  (800 x 448 px at TILE=32)

export const LEVELS: LevelData[] = [
  {
    name: "The Cave of Scales",
    subtitle: "Level 1",
    map: [
      "                         ",
      "                        D",
      "                    XXXXX",
      "                         ",
      "          XXX  SS        ",
      "                         ",
      "    XXXX     H    XXXXXX ",
      "                         ",
      "      SS    XX           ",
      "XXXX         XXXX  XXX   ",
      "      P        E         ",
      "XXXXXXXXXXXXXXXXXXXXXXXXX",
      "XXXXXXXXXXXXXXXXXXXXXXXXX",
      "XXXXXXXXXXXXXXXXXXXXXXXXX",
    ],
  },
  {
    name: "NightWing Stronghold",
    subtitle: "Level 2",
    map: [
      "                         ",
      "D                        ",
      "XXXXX                    ",
      "                  E      ",
      "     SSSS    XXX  XXXXXX ",
      "                         ",
      "    XXXXX  SS       SS   ",
      "                         ",
      " SS     XXX     XXXXX    ",
      "XXXX    E    XXXX        ",
      "        P       H        ",
      "XXXXXXXXXXXXXXXXXXXXXXXXX",
      "XXXXXXXXXXXXXXXXXXXXXXXXX",
      "XXXXXXXXXXXXXXXXXXXXXXXXX",
    ],
  },
  {
    name: "The Dragonet's Trial",
    subtitle: "Level 3 — Final",
    map: [
      "                         ",
      "                        D",
      "                    XXXXX",
      "         E    E          ",
      "     XXXXSSSSXXXX   SS   ",
      "                         ",
      "  XXXSS SSSSS  SXXX      ",
      "                  E      ",
      "XXXSS        XXXXXXXXXXXX",
      "     XXXXXXXXXX          ",
      "P         E        H     ",
      "XXXXXXXXXXXXXXXXXXXXXXXXX",
      "XXXXXXXXXXXXXXXXXXXXXXXXX",
      "XXXXXXXXXXXXXXXXXXXXXXXXX",
    ],
  },
];
