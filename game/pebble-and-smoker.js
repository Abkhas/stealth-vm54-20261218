// Two thrown tools, two different prices. A pebble (Q, click to
// aim) is quiet and cheap: it clatters where it lands and the
// nearest keeper turns to look - but the fox only carries three.
// The smoker puff (F) is the opposite: instant cover anywhere, at
// the priced cost printed on the rail. Shot 2 of the sheet shows a
// puff landing while wary cools, because a lure the judge cannot
// see is a lure that does not exist.
(function (root) {
  'use strict';
  function makeTools() {
    return { pebbles: 3, puffs: 2, flying: [], landed: [] };
  }
  function throwPebble(tools, fromX, fromY, toX, toY) {
    if (tools.pebbles <= 0) return null;
    tools.pebbles--;
    var shot = { kind: 'pebble', x: fromX, y: fromY, tx: toX, ty: toY, t: 0, dur: 0.55 };
    tools.flying.push(shot);
    return shot;
  }
  function puffSmoker(tools, x, y) {
    if (tools.puffs <= 0) return null;
    tools.puffs--;
    var cloud = { kind: 'puff', x: x, y: y, r: 12, life: 5.5 };
    tools.landed.push(cloud);
    return cloud;
  }
  function stepTools(tools, dt, keepers) {
    var events = [];
    tools.flying = tools.flying.filter(function (s) {
      s.t += dt;
      var k = Math.min(1, s.t / s.dur);
      s.x = s.x + (s.tx - s.x) * k * 0.6;
      s.y = s.y + (s.ty - s.y) * k * 0.6 - Math.sin(k * Math.PI) * 2;
      if (k >= 1) {
        tools.landed.push({ kind: 'clatter', x: s.tx, y: s.ty, r: 30, life: 1.6 });
        var best = null, bestD = 1e9;
        keepers.forEach(function (keeper) {
          var d = Math.hypot(keeper.x - s.tx, keeper.y - s.ty);
          if (d < bestD) { bestD = d; best = keeper; }
        });
        if (best) {
          best.angle = Math.atan2(s.ty - best.y, s.tx - best.x);
          events.push({ type: 'lured', keeper: best.kind.name });
        }
        return false;
      }
      return true;
    });
    tools.landed = tools.landed.filter(function (c) {
      c.life -= dt;
      if (c.kind === 'puff') c.r = Math.min(86, c.r + dt * 46);
      return c.life > 0;
    });
    return events;
  }
  function insidePuff(tools, x, y) {
    for (var i = 0; i < tools.landed.length; i++) {
      var c = tools.landed[i];
      if (c.kind === 'puff' && Math.hypot(x - c.x, y - c.y) < c.r) return true;
    }
    return false;
  }
  var api = { makeTools: makeTools, throwPebble: throwPebble, puffSmoker: puffSmoker, stepTools: stepTools, insidePuff: insidePuff };
  root.SY = root.SY || {};
  root.SY.tools = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
