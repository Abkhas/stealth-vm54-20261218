// Twenty kinds of cover. Cover does two different jobs in this yard
// and the game keeps them separate on purpose:
//   blocksSight - a keeper cone stops at this object (raycast clip)
//   hidesFox    - the fox standing in/behind it cannot be recognised
// Smoke is the only cover that moves; everything else is geography
// the player learns yard by yard. The cover count printed on the
// sheet is this list's length, summed by tools/verify.mjs.
(function (root) {
  'use strict';
  var COVER_KINDS = [
    { id: 'smoke-plume', name: 'drifting smoke', blocksSight: true, hidesFox: true, moving: true },
    { id: 'hive-stack', name: 'hive stack', blocksSight: true, hidesFox: true },
    { id: 'apple-tree', name: 'apple tree', blocksSight: true, hidesFox: true },
    { id: 'sunflower-row', name: 'sunflower row', blocksSight: false, hidesFox: true },
    { id: 'hedge', name: 'clipped hedge', blocksSight: true, hidesFox: true },
    { id: 'crate-stack', name: 'crate stack', blocksSight: true, hidesFox: true },
    { id: 'rain-barrel', name: 'rain barrel', blocksSight: true, hidesFox: false },
    { id: 'water-trough', name: 'water trough', blocksSight: false, hidesFox: true },
    { id: 'wheelbarrow', name: 'wheelbarrow', blocksSight: false, hidesFox: true },
    { id: 'ladder', name: 'leaning ladder', blocksSight: false, hidesFox: false },
    { id: 'honey-shed', name: 'honey shed wall', blocksSight: true, hidesFox: true },
    { id: 'stone-wall', name: 'low stone wall', blocksSight: true, hidesFox: true },
    { id: 'poppy-bank', name: 'poppy bank', blocksSight: false, hidesFox: true },
    { id: 'long-grass', name: 'long grass', blocksSight: false, hidesFox: true },
    { id: 'bee-skep', name: 'straw skep', blocksSight: true, hidesFox: true },
    { id: 'tool-cart', name: 'tool cart', blocksSight: true, hidesFox: true },
    { id: 'fence-shadow', name: 'fence shadow', blocksSight: false, hidesFox: true },
    { id: 'hay-bale', name: 'hay bale', blocksSight: true, hidesFox: true },
    { id: 'fern-hollow', name: 'fern hollow', blocksSight: false, hidesFox: true },
    { id: 'smoker-puff', name: 'smoker puff', blocksSight: true, hidesFox: true, moving: true }
  ];
  function coverById(id) {
    for (var i = 0; i < COVER_KINDS.length; i++) {
      if (COVER_KINDS[i].id === id) return COVER_KINDS[i];
    }
    return null;
  }
  var api = { COVER_KINDS: COVER_KINDS, coverById: coverById, count: COVER_KINDS.length };
  root.SY = root.SY || {};
  root.SY.cover = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
