// Deterministic yard layouts. The same level number always builds
// the same yard on every machine, so a route a player learns on
// Tuesday still works on Friday and the patience bot in
// bot-verifies.js is checking the exact yards a human would play.
// Coordinates are in scene pixels: the yard is 704 x 460, drawn at
// x=12, y=60 on the 1024 x 640 canvas (the sheet layout).
(function (root) {
  'use strict';
  var W = 704, H = 460;
  function rng(seed) {
    var s = (seed * 2654435761) >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  // Fixed anchor furniture every yard shares: the comb hive on its
  // stand at the east wall, the exit gate in the south fence, the
  // fox den mouth at the west hedge. Learning these three points is
  // learning the game; everything between them rotates by level.
  var ANCHORS = {
    den: { x: 44, y: 392 },
    comb: { x: 636, y: 196 },
    gate: { x: 612, y: 424 }
  };
  var FURNITURE = [
    { kind: 'hive-stack', w: 74, h: 58 }, { kind: 'hive-stack', w: 74, h: 58 },
    { kind: 'apple-tree', w: 92, h: 92 }, { kind: 'crate-stack', w: 66, h: 52 },
    { kind: 'hedge', w: 118, h: 40 }, { kind: 'sunflower-row', w: 96, h: 44 },
    { kind: 'water-trough', w: 84, h: 36 }, { kind: 'rain-barrel', w: 40, h: 40 },
    { kind: 'wheelbarrow', w: 70, h: 38 }, { kind: 'bee-skep', w: 52, h: 52 },
    { kind: 'hay-bale', w: 64, h: 48 }, { kind: 'stone-wall', w: 110, h: 34 }
  ];
  function buildYard(levelIndex, keeperCount) {
    var rand = rng(levelIndex + 17);
    var cover = [];
    var slots = [
      [120, 70], [300, 56], [486, 72], [150, 196], [330, 178],
      [96, 300], [268, 308], [452, 292], [560, 330], [210, 392]
    ];
    for (var i = 0; i < slots.length; i++) {
      var f = FURNITURE[(i + levelIndex) % FURNITURE.length];
      cover.push({
        kind: f.kind,
        x: slots[i][0] + Math.floor(rand() * 24) - 12,
        y: slots[i][1] + Math.floor(rand() * 18) - 9,
        w: f.w, h: f.h,
        tone: Math.floor(rand() * 4)
      });
    }
    var patrols = [];
    var posts = [[210, 130], [520, 120], [380, 250], [170, 350], [540, 360], [330, 90]];
    for (var k = 0; k < keeperCount; k++) {
      var p = posts[(k + levelIndex) % posts.length];
      patrols.push({
        x: p[0], y: p[1],
        ax: p[0] - 70 - rand() * 40, ay: p[1] + (rand() * 60 - 30),
        bx: p[0] + 70 + rand() * 40, by: p[1] + (rand() * 60 - 30),
        phase: rand() * Math.PI * 2,
        speed: 0.16 + rand() * 0.08
      });
    }
    return { w: W, h: H, cover: cover, patrols: patrols, anchors: ANCHORS };
  }
  var api = { W: W, H: H, ANCHORS: ANCHORS, buildYard: buildYard };
  root.SY = root.SY || {};
  root.SY.layouts = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
