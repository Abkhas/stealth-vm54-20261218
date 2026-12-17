// Sixteen keeper kinds. A keeper is readable before he is dangerous:
// sash colour, hat shape and the tool in his hand say how he behaves.
// One keeper hears keys, one dozes, one looks away on a timer, one
// turns fast but forgets fast. The roster on the right rail prints
// the live state of the four keepers in the yard; this table is the
// full cast the campaign rotates through.
(function (root) {
  'use strict';
  var KEEPER_KINDS = [
    { id: 'maud', name: 'Maud Hart', sash: '#c0392b', hat: 'veil', tool: 'keys', trait: 'keys jingle - heard, not seen', hear: 1.5, forget: 0.7 },
    { id: 'otto', name: 'Otto Bell', sash: '#2471a3', hat: 'flat', tool: 'smoker', trait: 'dozes, wakes in 0.8 s', hear: 0.8, forget: 1.2 },
    { id: 'priya', name: 'Priya Vale', sash: '#b7950b', hat: 'scarf', tool: 'cards', trait: 'looks away in 1.4 s', hear: 1.0, forget: 1.0 },
    { id: 'silas', name: 'Silas Crane', sash: '#6c3483', hat: 'cap', tool: 'bell', trait: 'turns in 1.4 s, forgets fast', hear: 1.1, forget: 1.6 },
    { id: 'rosa', name: 'Rosa Finch', sash: '#ca6f1e', hat: 'veil', tool: 'brush', trait: 'sweeps bees, slow turn', hear: 0.9, forget: 0.9 },
    { id: 'tomas', name: 'Tomas Reed', sash: '#117864', hat: 'flat', tool: 'bucket', trait: 'carries water, wide cone', hear: 1.0, forget: 0.8 },
    { id: 'ines', name: 'Ines Marr', sash: '#922b21', hat: 'scarf', tool: 'ledger', trait: 'counts hives aloud', hear: 1.3, forget: 0.7 },
    { id: 'bram', name: 'Bram Holt', sash: '#1a5276', hat: 'cap', tool: 'ladder', trait: 'climbs, sees over hedges', hear: 0.9, forget: 1.0 },
    { id: 'wren', name: 'Wren Solace', sash: '#7d6608', hat: 'veil', tool: 'feather', trait: 'gentle, suspicion cools fast', hear: 0.8, forget: 1.8 },
    { id: 'cato', name: 'Cato Venn', sash: '#4d5656', hat: 'flat', tool: 'mallet', trait: 'taps frames, hears footfall', hear: 1.6, forget: 0.8 },
    { id: 'lise', name: 'Lise Arden', sash: '#a93226', hat: 'scarf', tool: 'jar', trait: 'tastes honey, looks down', hear: 0.9, forget: 1.1 },
    { id: 'oskar', name: 'Oskar Lind', sash: '#21618c', hat: 'cap', tool: 'rope', trait: 'ties gates, blocks exits', hear: 1.0, forget: 0.9 },
    { id: 'mira', name: 'Mira Sol', sash: '#935116', hat: 'veil', tool: 'mirror', trait: 'checks the queen, bright cone', hear: 1.1, forget: 0.8 },
    { id: 'hugo', name: 'Hugo Brandt', sash: '#145a32', hat: 'flat', tool: 'axe', trait: 'splits logs, loud, half-deaf', hear: 0.5, forget: 1.0 },
    { id: 'ana', name: 'Ana Ruiz', sash: '#7b241c', hat: 'scarf', tool: 'basket', trait: 'gathers windfalls, wanders', hear: 1.0, forget: 1.3 },
    { id: 'fenn', name: 'Fenn Oakes', sash: '#5b2c6f', hat: 'cap', tool: 'lantern', trait: 'dusk keeper, long cone', hear: 1.2, forget: 0.7 }
  ];
  function keeperById(id) {
    for (var i = 0; i < KEEPER_KINDS.length; i++) {
      if (KEEPER_KINDS[i].id === id) return KEEPER_KINDS[i];
    }
    return KEEPER_KINDS[0];
  }
  var api = { KEEPER_KINDS: KEEPER_KINDS, keeperById: keeperById, count: KEEPER_KINDS.length };
  root.SY = root.SY || {};
  root.SY.keepers = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
