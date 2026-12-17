// Actors, drawn large. A keeper is a white bee suit, a veil hat and
// a coloured sash - readable at 384 px, not a dot with a label.
// His cone is saturated red, raycast-clipped by cover, and flares
// orange at the edge when the fox grazes it. The fox is orange
// against green and pale smoke, ringed gold on a near miss, with
// the footfall noise radius drawn around her to scale.
(function (root) {
  'use strict';
  function drawCone(ctx, SY, state, keeper, blockers) {
    var poly = SY.cones.conePolygon(keeper, blockers, 27);
    var hot = keeper.suspicion >= 0.7;
    ctx.save();
    ctx.beginPath();
    ctx.rect(SY.drawYard.OX, SY.drawYard.OY, state.yard.w, state.yard.h);
    ctx.clip();
    ctx.beginPath();
    poly.forEach(function (pt, i) {
      var x = SY.drawYard.OX + pt.x, y = SY.drawYard.OY + pt.y;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = hot ? 'rgba(214,40,32,0.52)' : 'rgba(230,70,40,0.42)';
    ctx.fill();
    ctx.strokeStyle = hot ? 'rgba(160,18,12,0.95)' : 'rgba(190,45,25,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  function drawKeeper(ctx, SY, keeper) {
    var x = SY.drawYard.OX + keeper.x, y = SY.drawYard.OY + keeper.y;
    ctx.save();
    ctx.fillStyle = 'rgba(50,40,20,0.28)';
    ctx.beginPath(); ctx.ellipse(x, y + 26, 24, 8, 0, 0, 7); ctx.fill();
    // White suit body
    ctx.fillStyle = '#f4f1e6';
    ctx.strokeStyle = '#5a5344'; ctx.lineWidth = 2.5;
    SY.drawYard.rr(ctx, x - 17, y - 6, 34, 34, 11); ctx.fill(); ctx.stroke();
    // Sash in the keeper's colour
    ctx.fillStyle = keeper.kind.sash;
    ctx.fillRect(x - 17, y + 8, 34, 8);
    // Arms toward facing
    var fx = Math.cos(keeper.angle), fy = Math.sin(keeper.angle);
    ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 4); ctx.lineTo(x - 12 + fx * 20, y + 10 + fy * 14);
    ctx.moveTo(x + 12, y + 4); ctx.lineTo(x + 12 + fx * 20, y + 10 + fy * 14);
    ctx.stroke();
    // Veil hat: wide brim, mesh, face
    ctx.fillStyle = '#e9d9a8';
    ctx.beginPath(); ctx.ellipse(x, y - 16, 26, 11, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a7440'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f2c99a';
    ctx.beginPath(); ctx.arc(x, y - 12, 12, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(90,80,60,0.35)';
    ctx.beginPath(); ctx.arc(x, y - 12, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#33302a';
    ctx.beginPath(); ctx.arc(x - 4 + fx * 4, y - 13 + fy * 3, 2, 0, 7);
    ctx.arc(x + 4 + fx * 4, y - 13 + fy * 3, 2, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9c98e';
    ctx.beginPath(); ctx.ellipse(x, y - 22, 15, 8, 0, 0, 7); ctx.fill();
    // Alert badge
    if (keeper.alert) {
      ctx.fillStyle = keeper.alert === '!' ? '#c0392b' : keeper.alert === '?' ? '#e67e22' : '#2471a3';
      ctx.beginPath(); ctx.arc(x + 24, y - 30, 12, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(keeper.alert, x + 24, y - 25);
    }
    ctx.restore();
  }
  function drawFox(ctx, SY, state, noiseRadius) {
    var x = SY.drawYard.OX + state.fox.x, y = SY.drawYard.OY + state.fox.y;
    ctx.save();
    // Footfall ring, to scale
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
    ctx.beginPath(); ctx.arc(x, y, noiseRadius, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    if (state.wary.value >= 0.7) {
      ctx.strokeStyle = '#f2b921'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(242,185,33,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(x, y, 45, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = 'rgba(50,40,20,0.3)';
    ctx.beginPath(); ctx.ellipse(x, y + 18, 26, 8, 0, 0, 7); ctx.fill();
    // Tail with white tip
    ctx.strokeStyle = '#d96c26'; ctx.lineWidth = 15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 16, y + 8); ctx.quadraticCurveTo(x - 40, y + 2, x - 44, y - 16); ctx.stroke();
    ctx.strokeStyle = '#fff6ea'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(x - 43, y - 12); ctx.lineTo(x - 44, y - 18); ctx.stroke();
    // Body and head
    ctx.fillStyle = '#e67e2e';
    ctx.beginPath(); ctx.ellipse(x, y + 4, 25, 17, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#9a4d14'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#f08c3a';
    ctx.beginPath(); ctx.arc(x + 20, y - 8, 15, 0, 7); ctx.fill(); ctx.stroke();
    // Ears
    ctx.fillStyle = '#d96c26';
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 18); ctx.lineTo(x + 13, y - 34); ctx.lineTo(x + 21, y - 20);
    ctx.moveTo(x + 24, y - 20); ctx.lineTo(x + 31, y - 33); ctx.lineTo(x + 34, y - 17);
    ctx.closePath(); ctx.fill();
    // White muzzle, eye, nose
    ctx.fillStyle = '#fff6ea';
    ctx.beginPath(); ctx.ellipse(x + 29, y - 3, 9, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#26221c';
    ctx.beginPath(); ctx.arc(x + 36, y - 5, 3, 0, 7); ctx.arc(x + 22, y - 11, 2.6, 0, 7); ctx.fill();
    if (state.combTaken) {
      ctx.fillStyle = '#f2b921';
      ctx.beginPath(); ctx.arc(x + 6, y - 16, 10, 0, 7); ctx.fill();
      ctx.strokeStyle = '#9a6a10'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
  }
  function label(ctx, x, y, text, dark) {
    ctx.save();
    ctx.font = 'bold 14px Arial, sans-serif';
    var w = ctx.measureText(text).width + 18;
    ctx.fillStyle = dark ? 'rgba(38,32,22,0.88)' : 'rgba(255,252,244,0.94)';
    SYrr(ctx, x - w / 2, y - 13, w, 25, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = dark ? '#fff6ea' : '#33291a';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 5);
    ctx.restore();
    return w;
  }
  function SYrr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  var api = { drawCone: drawCone, drawKeeper: drawKeeper, drawFox: drawFox, label: label };
  root.SY = root.SY || {};
  root.SY.drawActors = api;
})(typeof window !== 'undefined' ? window : globalThis);
