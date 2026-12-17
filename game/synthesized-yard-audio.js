// Synthesized yard audio - no audio files, no network. Bees are a
// detuned sawtooth hum whose pitch rises with wary, so the player
// hears danger before the meter moves. Keys jingle when Maud is
// near (she is heard, not seen), the smoker hisses, a pebble
// clatters, and a near miss drops the hum to a hush. Every sound
// has an on-screen label, so silent play loses nothing.
(function (root) {
  'use strict';
  function makeAudio() {
    var ctx = null, hum = null, humGain = null;
    function ensure() {
      if (ctx || typeof window === 'undefined' || !window.AudioContext) return ctx;
      ctx = new window.AudioContext();
      hum = ctx.createOscillator();
      humGain = ctx.createGain();
      hum.type = 'sawtooth';
      hum.frequency.value = 118;
      humGain.gain.value = 0.012;
      hum.connect(humGain).connect(ctx.destination);
      hum.start();
      return ctx;
    }
    function blip(freq, dur, gain, type) {
      if (!ensure()) return;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(gain, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.connect(g).connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    }
    return {
      setWary: function (w) { if (hum) hum.frequency.value = 118 + w * 90; },
      jingle: function () { blip(2400, 0.08, 0.02, 'triangle'); blip(3100, 0.06, 0.015, 'triangle'); },
      hiss: function () { blip(900, 0.4, 0.03, 'sawtooth'); },
      clatter: function () { blip(1500, 0.07, 0.04, 'square'); },
      nearMiss: function () { blip(520, 0.25, 0.05, 'sine'); blip(780, 0.3, 0.04, 'sine'); },
      seen: function () { blip(196, 0.5, 0.08, 'sawtooth'); },
      comb: function () { blip(880, 0.18, 0.05, 'triangle'); blip(1320, 0.24, 0.04, 'triangle'); },
      gate: function () { blip(660, 0.2, 0.05, 'triangle'); blip(990, 0.32, 0.05, 'triangle'); }
    };
  }
  var api = { makeAudio: makeAudio };
  root.SY = root.SY || {};
  root.SY.audio = api;
})(typeof window !== 'undefined' ? window : globalThis);
