// Level layouts are plain data. Coordinates use metres; the dog travels toward negative Z.
export const levels = [
  {
    id: 1, name: "Wiesenweg", place: "Der alte Hundepark", season: "Morning", sky: 0x9ac4ce, fog: 0x9ac4ce,
    ground: 0x78935c, floor: 0x879a68, accent: 0xe9c87a, hungerDrain: 0.42,
    start: { x: 0, y: 0.03, z: 2.8 }, goal: { x: 0, y: 0, z: -37 },
    platforms: [
      { id: "start", x: 0, top: 0, z: 1, sx: 11, sz: 13, kind: "grass" },
      { id: "safe1", x: -3.2, top: 0.8, z: -8.5, sx: 3.2, sz: 3.3, kind: "stone" },
      { id: "safe2", x: -3.2, top: 1.5, z: -14.1, sx: 3, sz: 3.1, kind: "stone" },
      { id: "safe3", x: -2.2, top: 2.1, z: -19.2, sx: 3.6, sz: 3.4, kind: "stone" },
      { id: "bridge", x: 0.2, top: 2.1, z: -24.2, sx: 8.5, sz: 5.2, kind: "wood" },
      { id: "finish", x: 0, top: 0, z: -34.3, sx: 11, sz: 12, kind: "grass" },
      { id: "risk1", x: 3.1, top: 2.1, z: -8, sx: 2.3, sz: 2.3, kind: "wood" },
      { id: "risk2", x: 5.5, top: 3.6, z: -12.9, sx: 2.2, sz: 2.2, kind: "crate" },
      { id: "risk3", x: 5, top: 3.3, z: -18.2, sx: 2.5, sz: 2.3, kind: "wood" },
      { id: "risk4", x: 2.8, top: 2.2, z: -22.5, sx: 2.3, sz: 2.4, kind: "stone" },
      { id: "ramp", x: -1.6, z: -11.2, width: 2.1, depth: 8, low: 0, high: 1.5, kind: "ramp" },
      { id: "moving", x: 1.1, top: 3.6, z: -29.8, sx: 2.5, sz: 2.5, kind: "moving", move: { axis: "x", distance: 1.7, period: 3.8 } }
    ],
    solids: [
      { kind: "fence", x: -6.1, y: 0.75, z: -13.8, sx: .25, sy: 1.5, sz: 7 },
      { kind: "fence", x: 6.1, y: 0.75, z: -13.8, sx: .25, sy: 1.5, sz: 7 },
      { kind: "hurdle", x: -1.3, y: .45, z: -6.8, sx: 1.8, sy: .9, sz: .28 },
      { kind: "crate", x: 2.7, y: .7, z: -31.4, sx: 1.2, sy: 1.4, sz: 1.1 }
    ],
    sausages: [
      { x: -3.2, y: 1.35, z: -8.5, kind: "normal" }, { x: 5.5, y: 4.35, z: -12.9, kind: "gold" },
      { x: -2.2, y: 2.8, z: -19.2, kind: "normal" }, { x: 1.1, y: 4.35, z: -29.8, kind: "boost" }
    ],
    checkpoints: [{ x: -2.2, y: 2.1, z: -19.2, name: "Gartenbrücke" }],
    trainer: { x: 1.5, y: 0, z: -4, route: [[1.5, -4], [4, -10], [0, -16], [3, -23], [0, -31]] },
    dogs: [{ x: -3.4, y: 0, z: -4.5, route: [[-3.4, -4.5], [-5, -8], [-3, -13], [-5, -16]] }],
    goalName: "Der Futternapf"
  },
  {
    id: 2, name: "Dachpfoten", place: "Die Garagenzeile", season: "Golden", sky: 0x919fb8, fog: 0x919fb8,
    ground: 0x586371, floor: 0x747c82, accent: 0xf0b66e, hungerDrain: 0.54,
    start: { x: 0, y: 0.03, z: 2.6 }, goal: { x: 1, y: 0, z: -42 },
    platforms: [
      { id: "start", x: 0, top: 0, z: 1, sx: 12, sz: 12, kind: "grass" },
      { id: "stairs1", x: -3.4, top: .7, z: -7, sx: 3.2, sz: 3, kind: "crate" },
      { id: "stairs2", x: -3.4, top: 1.4, z: -11, sx: 3, sz: 3, kind: "crate" },
      { id: "roof1", x: -3.4, top: 2.2, z: -16.3, sx: 5.4, sz: 8, kind: "roof" },
      { id: "pipe", x: 1.2, top: 2.8, z: -20, sx: 1.25, sz: 9, kind: "pipe" },
      { id: "truck", x: 4.2, top: 3.5, z: -26, sx: 3.5, sz: 7, kind: "container" },
      { id: "roof2", x: 0.7, top: 3.2, z: -34, sx: 6.5, sz: 7, kind: "roof" },
      { id: "finish", x: 1, top: 0, z: -42, sx: 12, sz: 13, kind: "grass" },
      { id: "risk", x: 4, top: 5, z: -18, sx: 2, sz: 2.2, kind: "wood" },
      { id: "ramp", x: -1, z: -29, width: 2.5, depth: 7, low: 3.2, high: 1.4, kind: "ramp" },
      { id: "lift", x: -3, top: 4.8, z: -31, sx: 2, sz: 2, kind: "moving", move: { axis: "z", distance: 2.3, period: 3.1 } }
    ],
    solids: [
      { kind: "wall", x: 0, y: 1.2, z: -14, sx: 5, sy: 2.4, sz: .4 },
      { kind: "fence", x: 5.8, y: 1, z: -13, sx: .25, sy: 2, sz: 14 },
      { kind: "pipe", x: -3.4, y: 2.7, z: -22, sx: 5, sy: .36, sz: .36 },
      { kind: "crate", x: -2, y: .8, z: -38, sx: 1.7, sy: 1.6, sz: 1.6 }
    ],
    sausages: [
      { x: -3.4, y: 2.9, z: -16, kind: "normal" }, { x: 4, y: 6.1, z: -18, kind: "gold" },
      { x: -3.4, y: 3.3, z: -22, kind: "normal" }, { x: -3, y: 5.4, z: -31, kind: "boost" }
    ],
    checkpoints: [{ x: -3.4, y: 2.2, z: -16, name: "Garagendach" }, { x: .7, y: 3.2, z: -34, name: "Containerdach" }],
    trainer: { x: 1, y: 0, z: -3, route: [[1, -3], [5, -10], [1, -17], [-2, -25], [2, -36]] },
    dogs: [{ x: -4, y: 0, z: -4, route: [[-4, -4], [-5, -10], [-3, -15], [-5, -21]] }, { x: 4, y: 0, z: -35, route: [[4, -35], [5, -40], [0, -42]] }],
    goalName: "Das rote Auto"
  },
  {
    id: 3, name: "Mondschein-Mix", place: "Die Hinterhofdächer", season: "Night", sky: 0x293950, fog: 0x293950,
    ground: 0x3c5044, floor: 0x526557, accent: 0xc2dc95, hungerDrain: 0.66,
    start: { x: 0, y: .03, z: 2.5 }, goal: { x: -1, y: 0, z: -47 },
    platforms: [
      { id: "start", x: 0, top: 0, z: 1, sx: 12, sz: 13, kind: "grass" },
      { id: "wall1", x: 0, top: 1.1, z: -8, sx: 2.2, sz: 2.4, kind: "wall" },
      { id: "wall2", x: 2.8, top: 2.3, z: -13, sx: 2.2, sz: 2.2, kind: "wall" },
      { id: "roof", x: 2.8, top: 2.3, z: -20, sx: 5.5, sz: 9, kind: "roof" },
      { id: "beam", x: -1.2, top: 3, z: -27, sx: .9, sz: 8.5, kind: "beam" },
      { id: "pipe", x: -4.3, top: 3.8, z: -33, sx: 1.1, sz: 8, kind: "pipe" },
      { id: "finish", x: -1, top: 0, z: -45, sx: 13, sz: 14, kind: "grass" },
      { id: "moving1", x: 0, top: 3.5, z: -34, sx: 2.4, sz: 2.4, kind: "moving", move: { axis: "x", distance: 2, period: 2.8 } },
      { id: "moving2", x: 0, top: 3.2, z: -39, sx: 2.4, sz: 2.4, kind: "moving", move: { axis: "y", distance: 1, period: 3.5 } }
    ],
    solids: [
      { kind: "wall", x: -3.8, y: 1.1, z: -11, sx: 2.8, sy: 2.2, sz: .45 },
      { kind: "crate", x: 4.1, y: 1.2, z: -24, sx: 1.8, sy: 2.4, sz: 1.6 },
      { kind: "fence", x: 3.6, y: 1.4, z: -30, sx: .2, sy: 2.8, sz: 7 },
      { kind: "pipe", x: -1.2, y: 3.6, z: -26.8, sx: 4.7, sy: .35, sz: .35 }
    ],
    sausages: [
      { x: 2.8, y: 3.2, z: -18, kind: "normal" }, { x: 1.5, y: 4.1, z: -26, kind: "gold" },
      { x: -4.3, y: 4.6, z: -33, kind: "normal" }, { x: 0, y: 4.5, z: -39, kind: "boost" }
    ],
    checkpoints: [{ x: 2.8, y: 2.3, z: -20, name: "Hinterhofdach" }, { x: -4.3, y: 3.8, z: -33, name: "Schornstein" }],
    trainer: { x: 2, y: 0, z: -5, route: [[2, -5], [-3, -12], [4, -20], [1, -32], [-1, -42]] },
    dogs: [{ x: -4, y: 0, z: -5, route: [[-4, -5], [4, -14], [4, -24], [-3, -32]] }],
    goalName: "Die Haustür"
  }
];
