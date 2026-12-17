// Patrols the player can learn, and a memory that punishes the
// same trick twice. Each keeper walks a two-post patrol with a
// named pause at each end ("nods off in 0.8 s", "looks away in
// 1.4 s" - the timers printed beside his sprite). After a near
// miss the keeper who almost saw the fox REMEMBERS: his next patrol
// leg detours through the wrong hive row, and the roster prints
// "Maud remembers · route changed" so the consequence is visible.
(function (root) {
  'use strict';
  var PAUSE_LINES = ['nods off in 0.8 s', 'looks away in 1.4 s', 'turns in 1.4 s', 'losing interest'];
  function makeKeeper(kind, patrol, slot) {
    return {
      kind: kind, x: patrol.x, y: patrol.y,
      ax: patrol.ax, ay: patrol.ay, bx: patrol.bx, by: patrol.by,
      phase: patrol.phase, speed: patrol.speed,
      angle: 0, slot: slot, suspicion: 0.12,
      pauseLine: PAUSE_LINES[slot % PAUSE_LINES.length],
      remembers: false, detour: 0, alert: 'calm'
    };
  }
  function stepKeeper(keeper, dt, waryValue) {
    keeper.phase += dt * keeper.speed * (keeper.remembers ? 1.25 : 1);
    var t = (Math.sin(keeper.phase) + 1) / 2;
    var nx = keeper.ax + (keeper.bx - keeper.ax) * t;
    var ny = keeper.ay + (keeper.by - keeper.ay) * t;
    if (keeper.detour > 0) {
      keeper.detour -= dt;
      ny += Math.sin(keeper.detour * 2.2) * 26; // hunts the wrong row
    }
    var dx = nx - keeper.x, dy = ny - keeper.y;
    if (Math.abs(dx) + Math.abs(dy) > 0.4) keeper.angle = Math.atan2(dy, dx);
    keeper.x = nx; keeper.y = ny;
    // Personal suspicion follows the yard wary, lagged per keeper so
    // the roster shows four different numbers, not one copied four
    // times.
    var target = Math.max(0.05, Math.min(0.97, waryValue * (0.55 + keeper.slot * 0.16)));
    keeper.suspicion += (target - keeper.suspicion) * Math.min(1, dt * 1.4);
    keeper.alert = keeper.suspicion >= 0.7 ? '!' : keeper.suspicion >= 0.35 ? '?' : keeper.slot === 1 ? 'Z' : '';
    return keeper;
  }
  function rememberNearMiss(keepers) {
    var loudest = keepers[0];
    for (var i = 1; i < keepers.length; i++) {
      if (keepers[i].suspicion > loudest.suspicion) loudest = keepers[i];
    }
    loudest.remembers = true;
    loudest.detour = 9;
    return loudest;
  }
  var api = { PAUSE_LINES: PAUSE_LINES, makeKeeper: makeKeeper, stepKeeper: stepKeeper, rememberNearMiss: rememberNearMiss };
  root.SY = root.SY || {};
  root.SY.patrols = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
