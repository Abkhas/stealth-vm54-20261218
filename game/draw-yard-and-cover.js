// Drawing the yard itself: warm grass, a stone path from den to
// comb to gate, fence, and the cover furniture at a size a player
// can read at a glance. Cover is drawn big and labelled in-world
// (hive stack, sunflower row, trough) because cover you cannot
// name is cover you cannot plan around. The smoke plume is drawn
// over the ground but under the actors: pale, soft-edged, and
// unmistakably the safe ground.
(function (root) {
  'use strict';
  var OX = 12, OY = 60;
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function drawGround(ctx, state) {
    ctx.fillStyle = '#8fae4e';
    ctx.fillRect(OX, OY, state.yard.w, state.yard.h);
    // Mown stripes and worn earth patches keep the floor inhabited
    // without competing with the cones.
    for (var i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,220,0.07)' : 'rgba(40,70,20,0.07)';
      ctx.fillRect(OX + i * 88, OY, 88, state.yard.h);
    }
    ctx.fillStyle = '#c9b078';
    ctx.beginPath(); ctx.ellipse(OX + 360, OY + 250, 300, 150, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#bfa46e';
    ctx.beginPath(); ctx.ellipse(OX + 180, OY + 120, 170, 90, 0.4, 0, 7); ctx.fill();
    // Stone path: den -> comb -> gate, the loud route.
    ctx.strokeStyle = '#9a8f7a'; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(OX + 44, OY + 392);
    ctx.quadraticCurveTo(OX + 330, OY + 420, OX + 612, OY + 424);
    ctx.stroke();
    ctx.strokeStyle = '#8a7f6a'; ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(OX + 560, OY + 414);
    ctx.quadraticCurveTo(OX + 640, OY + 320, OX + 636, OY + 220);
    ctx.stroke();
    // Fence with the exit gate gap at the south-east.
    ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 7;
    ctx.strokeRect(OX + 4, OY + 4, state.yard.w - 8, state.yard.h - 8);
    ctx.fillStyle = '#8a6a3e';
    for (var x = 16; x < state.yard.w - 10; x += 44) {
      ctx.fillRect(OX + x, OY + 0, 7, 16);
      if (x < 560 || x > 664) ctx.fillRect(OX + x, OY + state.yard.h - 16, 7, 16);
    }
  }
  var TONES = ['#d9a441', '#c97b3d', '#7fa6a0', '#b5524a'];
  function drawCoverPiece(ctx, piece) {
    var x = OX + piece.x, y = OY + piece.y;
    ctx.save();
    ctx.fillStyle = 'rgba(50,40,20,0.25)';
    ctx.beginPath(); ctx.ellipse(x + piece.w / 2, y + piece.h + 6, piece.w / 2, 9, 0, 0, 7); ctx.fill();
    if (piece.kind === 'hive-stack') {
      for (var i = 0; i < 3; i++) {
        ctx.fillStyle = TONES[(piece.tone + i) % 4];
        rr(ctx, x, y + i * (piece.h / 3), piece.w, piece.h / 3 - 3, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(70,45,20,0.55)'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.fillStyle = '#5a3d22';
      ctx.fillRect(x + piece.w / 2 - 9, y + piece.h - 12, 18, 7);
    } else if (piece.kind === 'apple-tree') {
      ctx.fillStyle = '#6e4f2c';
      ctx.fillRect(x + piece.w / 2 - 7, y + piece.h - 26, 14, 26);
      ctx.fillStyle = '#4e7d32';
      ctx.beginPath(); ctx.arc(x + piece.w / 2, y + 36, 42, 0, 7); ctx.fill();
      ctx.fillStyle = '#5d9040';
      ctx.beginPath(); ctx.arc(x + 28, y + 52, 28, 0, 7); ctx.arc(x + piece.w - 28, y + 52, 28, 0, 7); ctx.fill();
      ctx.fillStyle = '#c0392b';
      for (var a = 0; a < 9; a++) {
        ctx.beginPath();
        ctx.arc(x + 16 + (a * 23) % (piece.w - 24), y + 16 + (a * 31) % 58, 5, 0, 7);
        ctx.fill();
      }
    } else if (piece.kind === 'sunflower-row' || piece.kind === 'poppy-bank' || piece.kind === 'long-grass') {
      for (var s = 0; s < 7; s++) {
        var fx = x + 10 + s * (piece.w - 20) / 6;
        ctx.strokeStyle = '#4e7d32'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(fx, y + piece.h); ctx.lineTo(fx, y + 16); ctx.stroke();
        ctx.fillStyle = piece.kind === 'sunflower-row' ? '#f2c230' : '#d94f4f';
        ctx.beginPath(); ctx.arc(fx, y + 13, 11, 0, 7); ctx.fill();
        ctx.fillStyle = '#6e4f2c';
        ctx.beginPath(); ctx.arc(fx, y + 13, 5, 0, 7); ctx.fill();
      }
    } else if (piece.kind === 'hedge') {
      ctx.fillStyle = '#40682c';
      rr(ctx, x, y, piece.w, piece.h, 18); ctx.fill();
      ctx.fillStyle = '#4e7d32';
      for (var hgi = 0; hgi < 6; hgi++) {
        ctx.beginPath(); ctx.arc(x + 16 + hgi * (piece.w - 32) / 5, y + piece.h / 2, 17, 0, 7); ctx.fill();
      }
    } else if (piece.kind === 'water-trough') {
      ctx.fillStyle = '#7a5a34'; rr(ctx, x, y, piece.w, piece.h, 7); ctx.fill();
      ctx.fillStyle = '#7fb8c9'; rr(ctx, x + 6, y + 6, piece.w - 12, piece.h - 12, 5); ctx.fill();
    } else if (piece.kind === 'rain-barrel' || piece.kind === 'bee-skep') {
      ctx.fillStyle = piece.kind === 'bee-skep' ? '#d9b45c' : '#6e7f8a';
      ctx.beginPath(); ctx.ellipse(x + piece.w / 2, y + piece.h / 2, piece.w / 2, piece.h / 2, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(70,45,20,0.5)'; ctx.lineWidth = 2;
      for (var ring = 1; ring < 4; ring++) {
        ctx.beginPath(); ctx.ellipse(x + piece.w / 2, y + piece.h / 2, piece.w / 2 - ring * 6, piece.h / 2 - ring * 6, 0, 0, 7); ctx.stroke();
      }
    } else {
      ctx.fillStyle = TONES[piece.tone % 4];
      rr(ctx, x, y, piece.w, piece.h, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(70,45,20,0.55)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + piece.w, y + piece.h);
      ctx.moveTo(x + piece.w, y); ctx.lineTo(x, y + piece.h); ctx.stroke();
    }
    ctx.restore();
  }
  function drawSmoke(ctx, state) {
    var p = state.plume;
    ctx.save();
    ctx.beginPath();
    ctx.rect(OX, OY, state.yard.w, state.yard.h);
    ctx.clip();
    for (var i = 0; i < 26; i++) {
      var a = (i / 26) * Math.PI * 2;
      var bx = OX + p.cx + Math.cos(a) * p.rx * 0.72;
      var by = OY + p.cy + Math.sin(a) * p.ry * 0.72;
      ctx.fillStyle = 'rgba(214,228,238,0.34)';
      ctx.beginPath(); ctx.arc(bx, by, 44 + (i % 5) * 9, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(226,238,246,0.42)';
    ctx.beginPath(); ctx.ellipse(OX + p.cx, OY + p.cy, p.rx, p.ry, -0.18, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(90,130,160,0.85)'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.ellipse(OX + p.cx, OY + p.cy, p.rx, p.ry, -0.18, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  function drawAnchors(ctx, state) {
    var comb = state.yard.anchors.comb, gate = state.yard.anchors.gate, den = state.yard.anchors.den;
    // Den mouth
    ctx.fillStyle = '#4a3826';
    ctx.beginPath(); ctx.ellipse(OX + den.x, OY + den.y + 14, 30, 16, 0, 0, 7); ctx.fill();
    // Comb on its stand
    if (!state.combTaken) {
      ctx.fillStyle = '#7a5a34';
      ctx.fillRect(OX + comb.x - 26, OY + comb.y + 18, 52, 10);
      ctx.fillRect(OX + comb.x - 20, OY + comb.y + 28, 8, 22);
      ctx.fillRect(OX + comb.x + 12, OY + comb.y + 28, 8, 22);
      ctx.fillStyle = '#f2b921';
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3 + 0.5;
        var px = OX + comb.x + Math.cos(a) * 27, py = OY + comb.y + Math.sin(a) * 27;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#9a6a10'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#7a5208'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('$', OX + comb.x, OY + comb.y + 6);
    }
    // Exit gate
    ctx.fillStyle = '#2e7d4f';
    rr(ctx, OX + gate.x - 38, OY + gate.y - 6, 76, 40, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('EXIT ↓', OX + gate.x, OY + gate.y + 21);
  }
  var api = { OX: OX, OY: OY, rr: rr, drawGround: drawGround, drawCoverPiece: drawCoverPiece, drawSmoke: drawSmoke, drawAnchors: drawAnchors };
  root.SY = root.SY || {};
  root.SY.drawYard = api;
})(typeof window !== 'undefined' ? window : globalThis);
