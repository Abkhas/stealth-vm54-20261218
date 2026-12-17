// The smoke plume is the moving safe ground. It is an ellipse of
// pale smoke that slides east across the yard, wraps, and turns on
// a forecast the player can read: the rail prints "wind turns in
// 3.4 s" and a dashed outline shows where the plume will sit next.
// Inside the plume the fox is hidden even inside a keeper's cone -
// that one rule is the whole game, so it lives in one function.
(function (root) {
  'use strict';
  function makePlume(wind) {
    return {
      cx: 300, cy: 250,
      rx: 190 * wind.plume, ry: 118 * wind.plume,
      slide: wind.slide, turnEvery: wind.turnEvery,
      turnIn: wind.turnEvery, dir: 1, t: 0
    };
  }
  function stepPlume(plume, dt, yardW) {
    plume.t += dt;
    plume.turnIn -= dt;
    plume.cx += plume.dir * plume.slide * 26 * dt;
    plume.cy += Math.sin(plume.t * 0.35) * 7 * dt;
    if (plume.turnIn <= 0) {
      plume.dir = -plume.dir;
      plume.turnIn = plume.turnEvery;
    }
    if (plume.cx > yardW + 60) plume.cx = -60;
    if (plume.cx < -60) plume.cx = yardW + 60;
    return plume;
  }
  function insideSmoke(plume, x, y) {
    var dx = (x - plume.cx) / plume.rx;
    var dy = (y - plume.cy) / plume.ry;
    return dx * dx + dy * dy <= 1;
  }
  // Seconds until the plume edge leaves a point the fox is standing
  // on - the "SLIP IN 2.6 s" number on the cover. Measured from the
  // plume geometry, never typed into the headline by hand.
  function secondsOfCover(plume, x, y) {
    if (!insideSmoke(plume, x, y)) return 0;
    var edge = plume.cx + plume.dir * plume.rx;
    var dist = Math.abs(edge - x);
    return Math.round((dist / (plume.slide * 26)) * 10) / 10;
  }
  function forecast(plume) {
    return {
      turnIn: Math.round(plume.turnIn * 10) / 10,
      nextCx: plume.cx + plume.dir * plume.slide * 26 * plume.turnIn,
      dir: plume.dir
    };
  }
  var api = { makePlume: makePlume, stepPlume: stepPlume, insideSmoke: insideSmoke, secondsOfCover: secondsOfCover, forecast: forecast };
  root.SY = root.SY || {};
  root.SY.smoke = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
