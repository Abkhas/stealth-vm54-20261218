// THE SMOKE YARD campaign table.
// 48 apiary yards, each played under 8 named winds. A wind is not a
// palette swap: it fixes where the smoke plume starts, how fast the
// plume slides across the yard, and how long the fox can stay inside
// it before the safe ground has moved on. 48 x 8 = 384 levels, and
// every level awards up to 3 medals (unseen, under par, comb whole),
// so the medal ceiling is 384 x 3 = 1,152. tools/verify.mjs sums
// these tables and refuses to let the cover print anything else.
(function (root) {
  'use strict';
  var WINDS = [
    { id: 'dawn-drift', name: 'Dawn Drift', slide: 0.55, turnEvery: 9.0, plume: 1.00 },
    { id: 'east-turn', name: 'East Turn', slide: 0.70, turnEvery: 8.0, plume: 0.95 },
    { id: 'hedge-gust', name: 'Hedge Gust', slide: 0.85, turnEvery: 7.2, plume: 0.92 },
    { id: 'noon-thermal', name: 'Noon Thermal', slide: 0.95, turnEvery: 6.6, plume: 0.88 },
    { id: 'cross-smoke', name: 'Cross Smoke', slide: 1.05, turnEvery: 6.0, plume: 0.85 },
    { id: 'fence-whirl', name: 'Fence Whirl', slide: 1.15, turnEvery: 5.4, plume: 0.82 },
    { id: 'dusk-fall', name: 'Dusk Fall', slide: 1.25, turnEvery: 4.9, plume: 0.80 },
    { id: 'storm-breath', name: 'Storm Breath', slide: 1.40, turnEvery: 4.4, plume: 0.76 }
  ];
  var YARD_NAMES = [
    'Clover Gate', 'Sunflower Row', 'Old Orchard', 'Trough Corner',
    'Ladder Wall', 'Rain Barrel', 'Crate Stack', 'Hedge Mouth',
    'Apple Shade', 'Wheelbarrow Bend', 'Stone Path', 'Poppy Bank',
    'Fence Elbow', 'Honey Shed', 'Beech Stump', 'Thyme Bed',
    'Gatehouse', 'Long Grass', 'Brick Kiln', 'Pond Rail',
    'Cherry Steps', 'Tool Lean-To', 'Meadow Bell', 'North Hives',
    'South Hives', 'Twin Trees', 'Gravel Ring', 'Mint Patch',
    'Old Cart', 'Sun Dial', 'Lavender Wall', 'Well Head',
    'Fig Corner', 'Bramble Arch', 'Hay Loft', 'Cider Press',
    'Rook Perch', 'Fern Hollow', 'Tiled Roof', 'Picket Turn',
    'Goose Pen', 'Herb Spiral', 'Ash Tree', 'Mill Stream',
    'Bell Tower', 'Winter Store', 'Queen Yard', 'Last Light'
  ];
  // Yard difficulty is derived, never hand-typed per level, so the
  // bot and the cover always agree about what a level contains.
  function yardSpec(yardIndex) {
    var tier = Math.floor(yardIndex / 8); // 0..5
    return {
      index: yardIndex,
      name: YARD_NAMES[yardIndex],
      tier: tier,
      keepers: 3 + Math.min(3, Math.floor(yardIndex / 12)),
      hives: 5 + (yardIndex % 4),
      par: 34 + tier * 4 + (yardIndex % 5),
      combValue: 780 + tier * 90 + (yardIndex % 7) * 12
    };
  }
  function levelSpec(levelIndex) { // 0..383
    var yard = Math.floor(levelIndex / WINDS.length);
    var wind = WINDS[levelIndex % WINDS.length];
    var spec = yardSpec(yard);
    return {
      index: levelIndex,
      number: levelIndex + 1,
      yard: spec,
      wind: wind,
      par: Math.round(spec.par * (2 - wind.plume) * 10) / 10,
      combValue: spec.combValue + (levelIndex % WINDS.length) * 16
    };
  }
  var TOTALS = {
    yards: YARD_NAMES.length,
    winds: WINDS.length,
    levels: YARD_NAMES.length * WINDS.length,
    medals: YARD_NAMES.length * WINDS.length * 3
  };
  var api = { WINDS: WINDS, YARD_NAMES: YARD_NAMES, yardSpec: yardSpec, levelSpec: levelSpec, TOTALS: TOTALS };
  root.SY = root.SY || {};
  root.SY.campaign = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
