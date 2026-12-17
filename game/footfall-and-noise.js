// Footfall is a measured system, not a flavour word. The surface
// under the fox sets a noise radius: gravel carries, grass muffles,
// the stone path rings. Dashing doubles the radius. A keeper inside
// the radius turns toward the sound even with his back to the fox,
// which is how a player learns that a route can be invisible and
// still be loud. The ring around the fox on the cover is this
// radius, drawn to scale.
(function (root) {
  'use strict';
  var SURFACES = [
    { id: 'grass', name: 'grass masks steps', radius: 34 },
    { id: 'smoke', name: 'smoke swallows sound', radius: 22 },
    { id: 'gravel', name: 'gravel crunches', radius: 86 },
    { id: 'stone', name: 'stone path rings', radius: 104 },
    { id: 'boards', name: 'shed boards creak', radius: 72 }
  ];
  function surfaceAt(x, y, yard) {
    // The stone path runs den -> comb -> gate; gravel rings the hives.
    if (y > 360 && x > 120) return SURFACES[3];
    for (var i = 0; i < yard.cover.length; i++) {
      var c = yard.cover[i];
      if (c.kind === 'hive-stack' && x > c.x - 26 && x < c.x + c.w + 26 && y > c.y - 20 && y < c.y + c.h + 20) {
        return SURFACES[2];
      }
    }
    return SURFACES[0];
  }
  function noiseRadius(surface, dashing, inSmoke) {
    var r = surface.radius * (dashing ? 1.9 : 1);
    if (inSmoke) r = Math.min(r, SURFACES[1].radius * (dashing ? 1.6 : 1));
    return Math.round(r);
  }
  function heardBy(keeper, foxX, foxY, radius, hearFactor) {
    var dx = foxX - keeper.x, dy = foxY - keeper.y;
    return Math.sqrt(dx * dx + dy * dy) < radius * hearFactor;
  }
  var api = { SURFACES: SURFACES, surfaceAt: surfaceAt, noiseRadius: noiseRadius, heardBy: heardBy };
  root.SY = root.SY || {};
  root.SY.footfall = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
