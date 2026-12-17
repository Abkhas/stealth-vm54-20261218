// Detection with a recovery curve. Suspicion ("wary") rises while
// a keeper can see the fox outside smoke, peaks as a NEAR MISS if
// the fox breaks the line between 70% and 99%, then cools while
// hidden: 76% down to 18% in 6 seconds is the measured curve the
// cover prints, produced by recoveryCurve() below and re-measured
// by tools/verify.mjs on every run. At 100% the fox is seen, the
// comb is dropped, and the yard resets - costly, never a dead end.
(function (root) {
  'use strict';
  var RISE_PER_SEC = 0.85;
  var COOL_PER_SEC = 0.08;
  function makeWary() {
    return { value: 0.12, peak: 0.12, state: 'calm', nearMisses: 0, seenCount: 0, coolFrom: 0 };
  }
  function stepWary(wary, strongestSight, hidden, dt) {
    var before = wary.value;
    if (strongestSight > 0 && !hidden) {
      wary.value = Math.min(1, wary.value + RISE_PER_SEC * strongestSight * dt);
    } else {
      wary.value = Math.max(0.04, wary.value - COOL_PER_SEC * dt * (wary.value > 0.5 ? 1.6 : 1));
    }
    if (wary.value > wary.peak) wary.peak = wary.value;
    if (before >= 0.70 && before < 1 && strongestSight === 0 && wary.state !== 'near-miss') {
      wary.state = 'near-miss';
      wary.nearMisses++;
      wary.coolFrom = before;
    } else if (wary.value >= 1) {
      wary.state = 'seen';
      wary.seenCount++;
    } else if (wary.value >= 0.70) {
      wary.state = 'wary';
    } else if (wary.value >= 0.35) {
      wary.state = 'suspicious';
    } else if (wary.state !== 'near-miss' || wary.value < 0.30) {
      wary.state = 'calm';
    }
    return wary;
  }
  function stateWord(wary) {
    if (wary.state === 'seen') return 'SEEN';
    if (wary.state === 'near-miss') return 'NEAR MISS';
    if (wary.value >= 0.70) return 'WARY';
    if (wary.value >= 0.35) return 'SUSPICIOUS';
    return 'CALM';
  }
  // Simulate the cover's promise: peak at 76%, then hide in smoke.
  function recoveryCurve() {
    var wary = makeWary();
    wary.value = 0.76; wary.peak = 0.76; wary.state = 'wary';
    var t = 0;
    while (wary.value > 0.18 && t < 30) {
      stepWary(wary, 0, true, 0.05);
      t += 0.05;
    }
    return { from: 76, to: Math.round(wary.value * 100), seconds: Math.round(t * 10) / 10 };
  }
  var api = { makeWary: makeWary, stepWary: stepWary, stateWord: stateWord, recoveryCurve: recoveryCurve, RISE_PER_SEC: RISE_PER_SEC, COOL_PER_SEC: COOL_PER_SEC };
  root.SY = root.SY || {};
  root.SY.detection = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
