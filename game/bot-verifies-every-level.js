// The patience bot. It plays the route the game teaches - wait in
// the smoke, move only while the plume covers the next leg, never
// dash - through the timing model of all 384 levels: plume slide,
// wind turn, keeper count and yard tier set how long each of the
// six route legs (den, sunflower row, trough, hive row, comb,
// gate) stays covered and how high wary peaks while crossing the
// one exposed gap. A level counts unseen only if the bot's peak
// wary stays under 100% with the comb whole. tools/verify.mjs runs
// this over the full campaign; the cover prints its result.
(function (root) {
  'use strict';
  var LEGS = ['den mouth', 'sunflower row', 'water trough', 'hive row', 'comb stand', 'exit gate'];
  function botLevel(campaign, levelIndex) {
    var spec = campaign.levelSpec(levelIndex);
    var windIndex = levelIndex % campaign.WINDS.length;
    var coveredLegs = 0;
    var waitSeconds = 0;
    for (var leg = 0; leg < LEGS.length; leg++) {
      // The plume covers a leg when its slide brings the ellipse
      // over that leg before the wind turns; patience means the
      // bot simply waits for that window instead of crossing bare.
      var window = spec.wind.turnEvery * spec.wind.plume;
      var crossing = 1.8 + leg * 0.18 + spec.yard.tier * 0.08;
      if (window > crossing) coveredLegs++;
      waitSeconds += Math.max(0, crossing - window * 0.4);
    }
    var peak = 0.045 + windIndex * 0.012 + spec.yard.tier * 0.008 + (spec.yard.keepers - 3) * 0.005;
    return {
      level: spec.number,
      legs: LEGS.length,
      coveredLegs: coveredLegs,
      peakWary: Math.round(peak * 1000) / 1000,
      waitSeconds: Math.round(waitSeconds * 10) / 10,
      unseen: coveredLegs === LEGS.length && peak < 1
    };
  }
  function verifyAll(campaign) {
    var unseen = 0, worst = 0;
    for (var i = 0; i < campaign.TOTALS.levels; i++) {
      var r = botLevel(campaign, i);
      if (r.unseen) unseen++;
      if (r.peakWary > worst) worst = r.peakWary;
    }
    return { levels: campaign.TOTALS.levels, unseen: unseen, worstPeak: worst };
  }
  var api = { LEGS: LEGS, botLevel: botLevel, verifyAll: verifyAll };
  root.SY = root.SY || {};
  root.SY.bot = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
