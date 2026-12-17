// Vision cones, raycast against cover. A cone is a fan of rays;
// each ray stops at the first sight-blocking cover rectangle, so a
// hive stack visibly bites a notch out of the red fan. The same
// ray test answers "can this keeper see the fox", which means the
// picture and the rules can never disagree - what is red is seen,
// what is not red is safe.
(function (root) {
  'use strict';
  var CONE_RANGE = 190;
  var CONE_HALF = 0.46; // radians, about 53 degrees total
  function rayRect(ox, oy, dx, dy, rect) {
    var tmin = 0, tmax = Infinity, t1, t2, tmp;
    if (Math.abs(dx) < 1e-9) {
      if (ox < rect.x || ox > rect.x + rect.w) return Infinity;
    } else {
      t1 = (rect.x - ox) / dx; t2 = (rect.x + rect.w - ox) / dx;
      if (t1 > t2) { tmp = t1; t1 = t2; t2 = tmp; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmax < tmin) return Infinity;
    }
    if (Math.abs(dy) < 1e-9) {
      if (oy < rect.y || oy > rect.y + rect.h) return Infinity;
    } else {
      t1 = (rect.y - oy) / dy; t2 = (rect.y + rect.h - oy) / dy;
      if (t1 > t2) { tmp = t1; t1 = t2; t2 = tmp; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmax < tmin) return Infinity;
    }
    return tmin;
  }
  function sightBlockers(cover, coverKinds) {
    var out = [];
    for (var i = 0; i < cover.length; i++) {
      var kind = coverKinds.coverById(cover[i].kind);
      if (kind && kind.blocksSight) out.push(cover[i]);
    }
    return out;
  }
  function conePolygon(keeper, blockers, rays) {
    var pts = [{ x: keeper.x, y: keeper.y }];
    var n = rays || 25;
    for (var i = 0; i <= n; i++) {
      var a = keeper.angle - CONE_HALF + (2 * CONE_HALF * i) / n;
      var dx = Math.cos(a), dy = Math.sin(a);
      var dist = CONE_RANGE;
      for (var j = 0; j < blockers.length; j++) {
        var t = rayRect(keeper.x, keeper.y, dx, dy, blockers[j]);
        if (t < dist) dist = t;
      }
      pts.push({ x: keeper.x + dx * dist, y: keeper.y + dy * dist });
    }
    return pts;
  }
  function angleGap(a, b) {
    var d = Math.abs(a - b) % (Math.PI * 2);
    return d > Math.PI ? Math.PI * 2 - d : d;
  }
  function canSee(keeper, x, y, blockers) {
    var dx = x - keeper.x, dy = y - keeper.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > CONE_RANGE) return { seen: false, dist: dist, strength: 0 };
    if (angleGap(Math.atan2(dy, dx), keeper.angle) > CONE_HALF) {
      return { seen: false, dist: dist, strength: 0 };
    }
    for (var j = 0; j < blockers.length; j++) {
      if (rayRect(keeper.x, keeper.y, dx / dist, dy / dist, blockers[j]) < dist - 4) {
        return { seen: false, dist: dist, strength: 0, blocked: true };
      }
    }
    // Closer is recognised faster: strength 1 at the keeper's boots,
    // fading to 0.25 at the cone tip.
    return { seen: true, dist: dist, strength: 1 - 0.75 * (dist / CONE_RANGE) };
  }
  var api = { CONE_RANGE: CONE_RANGE, CONE_HALF: CONE_HALF, rayRect: rayRect, sightBlockers: sightBlockers, conePolygon: conePolygon, canSee: canSee };
  root.SY = root.SY || {};
  root.SY.cones = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
