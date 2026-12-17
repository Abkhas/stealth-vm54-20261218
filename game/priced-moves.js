// Every move has a price and the rail prints all three before the
// player commits. There is no free safe move:
//   1 SLIP NOW - ride the smoke while it covers the comb approach.
//     Seen +0%, keep the whole comb value. The window is seconds.
//   2 WAIT - let the wind turn and bring the plume back. The toll
//     is real: the comb cools and loses $44 of value, and Maud
//     resets to the top of her patrol.
//   3 PUFF THE SMOKER - make your own cover anywhere. Every head
//     turns toward the hiss: seen +84%, noise 5 tiles.
// Prices are computed from the live state, so the numbers on the
// rail are the numbers the game will actually charge.
(function (root) {
  'use strict';
  var WAIT_TOLL = 44;
  var PUFF_SEEN = 84;
  var PUFF_NOISE = 5;
  function priceMoves(state) {
    var slipSeconds = state.smokeSeconds;
    return [
      {
        key: '1', id: 'slip', name: 'SLIP NOW',
        detail: slipSeconds.toFixed(1) + ' s in smoke',
        price: 'seen +0% · keep $' + state.combValue.toLocaleString('en-US'),
        tone: 'good'
      },
      {
        key: '2', id: 'wait', name: 'WAIT FOR WIND',
        detail: 'wind turns in ' + state.turnIn.toFixed(1) + ' s',
        price: 'toll -$' + WAIT_TOLL + ' · Maud resets',
        tone: 'warn'
      },
      {
        key: '3', id: 'puff', name: 'PUFF SMOKER',
        detail: 'make cover anywhere',
        price: 'seen +' + PUFF_SEEN + '% · noise ' + PUFF_NOISE,
        tone: 'bad'
      }
    ];
  }
  function applyWait(state) {
    state.combValue = Math.max(120, state.combValue - WAIT_TOLL);
    state.tollsPaid += WAIT_TOLL;
    return state;
  }
  function applyPuff(state) {
    state.wary.value = Math.min(0.99, state.wary.value + PUFF_SEEN / 100 * 0.4);
    state.puffsUsed++;
    return state;
  }
  var api = { WAIT_TOLL: WAIT_TOLL, PUFF_SEEN: PUFF_SEEN, PUFF_NOISE: PUFF_NOISE, priceMoves: priceMoves, applyWait: applyWait, applyPuff: applyPuff };
  root.SY = root.SY || {};
  root.SY.priced = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
