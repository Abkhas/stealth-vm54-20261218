// One level's live state, built from the campaign tables. The
// cover moment is level 164 (yard 21, Cross Smoke) at 38 seconds
// with wary at 76%: makeState(level, coverMoment) reproduces that
// exact frame so the screenshot, the game and the sheet all show
// the same yard. Nothing here is typed twice - comb value, par and
// keeper cast all come from campaign-yards-and-winds.js.
(function (root) {
  'use strict';
  function makeState(SY, levelIndex, coverMoment) {
    var spec = SY.campaign.levelSpec(levelIndex);
    var yard = SY.layouts.buildYard(levelIndex, spec.yard.keepers);
    var keepers = yard.patrols.map(function (patrol, i) {
      var kind = SY.keepers.KEEPER_KINDS[(i + levelIndex) % SY.keepers.KEEPER_KINDS.length];
      // The cover cast is fixed so the sheet can name them: Maud,
      // Otto, Priya, Silas in that order on level 164.
      if (coverMoment && i < 4) kind = SY.keepers.KEEPER_KINDS[i];
      return SY.patrols.makeKeeper(kind, patrol, i);
    });
    var state = {
      spec: spec, yard: yard, keepers: keepers,
      plume: SY.smoke.makePlume(spec.wind),
      wary: SY.detection.makeWary(),
      tools: SY.tools.makeTools(),
      fox: { x: yard.anchors.den.x, y: yard.anchors.den.y, angle: 0, dashing: false },
      combValue: spec.combValue, combTaken: false, combWhole: true,
      tollsPaid: 0, puffsUsed: 0, seconds: 0,
      phase: 'steal', message: '', finished: null
    };
    if (coverMoment) {
      state.seconds = 38;
      state.wary.value = 0.76; state.wary.peak = 0.76; state.wary.state = 'wary';
      state.plume.cx = 392; state.plume.cy = 262; state.plume.turnIn = 3.4;
      state.fox.x = 356; state.fox.y = 318;
      var posts = [[196, 150], [512, 128], [402, 196], [548, 330]];
      keepers.forEach(function (keeper, i) {
        if (posts[i]) { keeper.x = posts[i][0]; keeper.y = posts[i][1]; }
        keeper.suspicion = [0.76, 0.12, 0.34, 0.48][i] || 0.2;
      });
      keepers[0].angle = 2.55; keepers[1].angle = 2.9;
      keepers[2].angle = 1.9; keepers[3].angle = -2.2;
      keepers[0].remembers = true;
    }
    return state;
  }
  var api = { makeState: makeState };
  root.SY = root.SY || {};
  root.SY.state = api;
})(typeof window !== 'undefined' ? window : globalThis);
