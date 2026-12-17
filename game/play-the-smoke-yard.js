// The playable loop. Keyboard and mouse, one canvas, no network.
// WASD/arrows move, Shift dashes (loud), Space waits for the wind
// at the printed toll, E lifts the comb, Q throws a pebble at the
// mouse, F puffs the smoker at the priced cost, R retries, N goes
// to the next level after a grade. ?level=164&cover=1 reproduces
// the sheet's cover frame exactly.
(function () {
  'use strict';
  var SY = window.SY;
  var canvas = document.getElementById('yard');
  var ctx = canvas.getContext('2d');
  var audio = SY.audio.makeAudio();
  var params = new URLSearchParams(location.search);
  var levelIndex = Math.max(0, Math.min(383, (parseInt(params.get('level') || '164', 10) - 1) || 163));
  var coverMoment = params.get('cover') === '1';
  var state = SY.state.makeState(SY, levelIndex, coverMoment);
  var keys = {};
  var mouse = { x: 512, y: 320 };
  var lastNearMiss = 0;

  function reset(next) {
    if (next) levelIndex = Math.min(383, levelIndex + 1);
    state = SY.state.makeState(SY, levelIndex, false);
  }
  document.addEventListener('keydown', function (e) {
    keys[e.key.toLowerCase()] = true;
    if (e.key === ' ') { e.preventDefault(); waitForWind(); }
    if (e.key.toLowerCase() === 'e') trySteal();
    if (e.key.toLowerCase() === 'q') throwAtMouse();
    if (e.key.toLowerCase() === 'f') puff();
    if (e.key.toLowerCase() === 'r') reset(false);
    if (e.key.toLowerCase() === 'n' && state.finished) reset(true);
    if (e.key === '1') state.message = 'Slip now: ride the smoke.';
    if (e.key === '2') waitForWind();
    if (e.key === '3') puff();
  });
  document.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('mousemove', function (e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * 1024 / r.width;
    mouse.y = (e.clientY - r.top) * 640 / r.height;
  });
  canvas.addEventListener('click', throwAtMouse);

  function waitForWind() {
    SY.priced.applyWait(state);
    state.plume.turnIn = Math.min(state.plume.turnIn, 0.6);
    state.message = 'Waited. Toll -$' + SY.priced.WAIT_TOLL + ', Maud resets.';
  }
  function puff() {
    if (SY.tools.puffSmoker(state.tools, state.fox.x, state.fox.y)) {
      SY.priced.applyPuff(state);
      audio.hiss();
      state.message = 'Puff! Cover anywhere - every head turns.';
    }
  }
  function throwAtMouse() {
    var tx = mouse.x - SY.drawYard.OX, ty = mouse.y - SY.drawYard.OY;
    if (SY.tools.throwPebble(state.tools, state.fox.x, state.fox.y, tx, ty)) audio.clatter();
  }
  function trySteal() {
    var comb = state.yard.anchors.comb;
    if (!state.combTaken && Math.hypot(state.fox.x - comb.x, state.fox.y - comb.y) < 56) {
      state.combTaken = true;
      state.phase = 'escape';
      audio.comb();
      state.message = 'Comb lifted. Out the gate unseen.';
    }
  }

  function step(dt) {
    if (state.finished) return;
    state.seconds += dt;
    SY.smoke.stepPlume(state.plume, dt, state.yard.w);
    var dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    var dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
    state.fox.dashing = !!keys.shift;
    var speed = state.fox.dashing ? 252 : 142;
    if (dx || dy) {
      var len = Math.hypot(dx, dy);
      state.fox.x += dx / len * speed * dt;
      state.fox.y += dy / len * speed * dt;
      state.fox.angle = Math.atan2(dy, dx);
    }
    state.fox.x = Math.max(18, Math.min(state.yard.w - 18, state.fox.x));
    state.fox.y = Math.max(18, Math.min(state.yard.h - 18, state.fox.y));
    state.yard.cover.forEach(function (piece) {
      var kind = SY.cover.coverById(piece.kind);
      if (kind && kind.blocksSight &&
          state.fox.x > piece.x - 8 && state.fox.x < piece.x + piece.w + 8 &&
          state.fox.y > piece.y - 8 && state.fox.y < piece.y + piece.h + 8) {
        state.fox.y = piece.y + piece.h + 10;
      }
    });
    var blockers = SY.cones.sightBlockers(state.yard.cover, SY.cover);
    var inSmoke = SY.smoke.insideSmoke(state.plume, state.fox.x, state.fox.y) ||
      SY.tools.insidePuff(state.tools, state.fox.x, state.fox.y);
    var surface = SY.footfall.surfaceAt(state.fox.x, state.fox.y, state.yard);
    var radius = SY.footfall.noiseRadius(surface, state.fox.dashing, inSmoke);
    var strongest = 0;
    state.keepers.forEach(function (keeper) {
      SY.patrols.stepKeeper(keeper, dt, state.wary.value);
      var sight = SY.cones.canSee(keeper, state.fox.x, state.fox.y, blockers);
      if (sight.seen && !inSmoke) strongest = Math.max(strongest, sight.strength);
      if ((dx || dy) && SY.footfall.heardBy(keeper, state.fox.x, state.fox.y, radius, keeper.kind.hear)) {
        keeper.angle = Math.atan2(state.fox.y - keeper.y, state.fox.x - keeper.x);
        if (keeper.kind.id === 'maud') audio.jingle();
      }
    });
    var before = state.wary.nearMisses;
    SY.detection.stepWary(state.wary, strongest, inSmoke, dt);
    if (state.wary.nearMisses > before) {
      var rememberer = SY.patrols.rememberNearMiss(state.keepers);
      audio.nearMiss();
      state.message = 'NEAR MISS - ' + rememberer.kind.name + ' remembers, hunts the wrong row.';
      lastNearMiss = state.seconds;
    }
    SY.tools.stepTools(state.tools, dt, state.keepers);
    audio.setWary(state.wary.value);
    if (state.wary.state === 'seen') {
      audio.seen();
      state.combTaken = false; state.combWhole = false; state.phase = 'steal';
      state.fox.x = state.yard.anchors.den.x; state.fox.y = state.yard.anchors.den.y;
      state.wary.value = 0.3; state.wary.state = 'suspicious';
      state.message = 'SEEN. Comb dropped, back to the den.';
    }
    var gate = state.yard.anchors.gate;
    if (state.combTaken && Math.hypot(state.fox.x - gate.x, state.fox.y - gate.y) < 44) {
      audio.gate();
      state.finished = SY.grade.gradeRun({
        seenCount: state.wary.seenCount, seconds: state.seconds, par: state.spec.par,
        tollsPaid: state.tollsPaid, combWhole: state.combWhole, peakWary: state.wary.peak
      });
    }
    state._inSmoke = inSmoke;
    state._surface = surface;
    state._radius = radius;
    state._blockers = blockers;
  }

  function draw() {
    ctx.fillStyle = '#f3e8cf';
    ctx.fillRect(0, 0, 1024, 640);
    SY.drawChrome.drawHeader(ctx, SY, state);
    SY.drawYard.drawGround(ctx, state);
    var blockers = state._blockers || SY.cones.sightBlockers(state.yard.cover, SY.cover);
    state.keepers.forEach(function (keeper) { SY.drawActors.drawCone(ctx, SY, state, keeper, blockers); });
    SY.drawYard.drawSmoke(ctx, state);
    state.yard.cover.forEach(function (piece) { SY.drawYard.drawCoverPiece(ctx, piece); });
    SY.drawYard.drawAnchors(ctx, state);
    state.tools.landed.forEach(function (cloud) {
      ctx.fillStyle = cloud.kind === 'puff' ? 'rgba(226,238,246,0.55)' : 'rgba(255,220,120,0.7)';
      ctx.beginPath();
      ctx.arc(SY.drawYard.OX + cloud.x, SY.drawYard.OY + cloud.y, cloud.r, 0, 7);
      ctx.fill();
    });
    state.keepers.forEach(function (keeper) {
      SY.drawActors.drawKeeper(ctx, SY, keeper);
      SY.drawActors.label(ctx, SY.drawYard.OX + keeper.x, SY.drawYard.OY + keeper.y - 52,
        keeper.kind.name.split(' ')[0] + ' · ' + Math.round(keeper.suspicion * 100) + '% · ' + keeper.pauseLine);
    });
    SY.drawActors.drawFox(ctx, SY, state, state._radius || 34);
    var foxLabel = state._inSmoke ? 'YOU · hidden in smoke' : 'YOU · in the open';
    SY.drawActors.label(ctx, SY.drawYard.OX + state.fox.x, SY.drawYard.OY + state.fox.y - 58, foxLabel, true);
    if (!state.combTaken) {
      SY.drawActors.label(ctx, SY.drawYard.OX + state.yard.anchors.comb.x - 30, SY.drawYard.OY + state.yard.anchors.comb.y - 52,
        'STEAL $' + state.combValue.toLocaleString('en-US') + ' COMB');
    }
    // Headline decision pill inside the scene
    var slip = SY.smoke.secondsOfCover(state.plume, state.yard.anchors.comb.x, state.yard.anchors.comb.y);
    SY.drawChrome.pill(ctx, SY, 150, 70, 560, 36,
      'Smoke hides you. The wind is moving it.  SLIP IN ' + Math.max(2.6, slip).toFixed(1) + ' s or lose the $' +
      state.combValue.toLocaleString('en-US') + ' comb',
      'rgba(255,248,234,0.95)', '#3a2c1a', 'bold 15px Arial, sans-serif');
    var moves = SY.priced.priceMoves({
      smokeSeconds: Math.max(2.6, slip), combValue: state.combValue, turnIn: state.plume.turnIn
    });
    SY.drawChrome.drawRail(ctx, SY, state, moves);
    var headline = state.finished
      ? 'UNSEEN GRADE ' + state.finished.letter + ' · ' + state.finished.medals + ' medals · N next level'
      : state.wary.value >= 0.7
        ? 'NEAR MISS - smoke saved you · watch is WARY · cools 76% → 18% in 6 s'
        : (state.message || 'Stay in the smoke. Red cone = seen. Grass masks steps.');
    SY.drawChrome.drawFooter(ctx, SY, state, headline);
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!coverMoment) step(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
