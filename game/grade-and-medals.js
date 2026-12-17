// The unseen grade. Three medals per level, each for a different
// virtue: never seen, under par, comb brought home whole (no wait
// tolls, no dropped comb). The grade letter folds wary peak, tolls
// and time into one mark the almanac can print. An S needs a peak
// under 30% - a near miss is dramatic, but it is not an S.
(function (root) {
  'use strict';
  function gradeRun(run) {
    var medals = 0;
    var notes = [];
    if (run.seenCount === 0) { medals++; notes.push('unseen medal'); }
    if (run.seconds <= run.par) { medals++; notes.push('under par medal'); }
    if (run.tollsPaid === 0 && run.combWhole) { medals++; notes.push('comb whole medal'); }
    var score = 100 - run.peakWary * 46 - run.seenCount * 22 - run.tollsPaid * 0.08 - Math.max(0, run.seconds - run.par) * 0.7;
    var letter = score >= 92 ? 'S' : score >= 80 ? 'A' : score >= 64 ? 'B' : score >= 46 ? 'C' : 'D';
    return { medals: medals, notes: notes, score: Math.round(score), letter: letter };
  }
  function medalCeiling(levels) { return levels * 3; }
  var api = { gradeRun: gradeRun, medalCeiling: medalCeiling };
  root.SY = root.SY || {};
  root.SY.grade = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
