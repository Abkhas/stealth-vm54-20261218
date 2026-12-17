// The sheet layout, cloned from the winning grammar: a header with
// title, level, two objective pills, wary meter and clock; the
// yard large on the left; a right rail with NEXT MOVE priced cards,
// THE YARD WATCH roster and TRICKS; a near-miss strip under the
// yard; controls; and a dark counts footer. Every number printed
// here is read from live state or the campaign tables.
(function (root) {
  'use strict';
  function pill(ctx, SY, x, y, w, h, text, fill, ink, font) {
    ctx.fillStyle = fill;
    SY.drawYard.rr(ctx, x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = ink; ctx.font = font || 'bold 14px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(text, x + w / 2, y + h / 2 + 5);
  }
  function drawHeader(ctx, SY, state) {
    ctx.fillStyle = '#3a2c1a';
    ctx.fillRect(0, 0, 1024, 54);
    ctx.fillStyle = '#f7ead2'; ctx.textAlign = 'left';
    ctx.font = 'bold 25px Georgia, serif';
    ctx.fillText('THE SMOKE YARD', 14, 27);
    ctx.font = 'bold 12px Arial, sans-serif'; ctx.fillStyle = '#e8cf9f';
    ctx.fillText('LEVEL ' + state.spec.number + ' OF ' + SY.campaign.TOTALS.levels + ' · ' + state.spec.yard.name + ' · ' + state.spec.wind.name, 14, 46);
    pill(ctx, SY, 292, 10, 196, 34, '1  Steal the golden comb', '#f7ead2', '#3a2c1a');
    pill(ctx, SY, 498, 10, 196, 34, '2  Out the gate unseen', '#f7ead2', '#3a2c1a');
    // Wary meter
    ctx.fillStyle = '#f7ead2'; ctx.font = 'bold 12px Arial, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(SY.detection.stateWord(state.wary), 716, 22);
    ctx.fillStyle = '#241a0e'; SY.drawYard.rr(ctx, 716, 28, 150, 13, 6); ctx.fill();
    ctx.fillStyle = state.wary.value >= 0.7 ? '#e0392b' : state.wary.value >= 0.35 ? '#e67e22' : '#7fb069';
    SY.drawYard.rr(ctx, 716, 28, 150 * Math.min(1, state.wary.value), 13, 6); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText(Math.round(state.wary.value * 100) + '%', 742, 39);
    var mm = Math.floor(state.seconds / 60), ss = Math.floor(state.seconds % 60);
    var pm = Math.floor(state.spec.par / 60), ps = Math.round(state.spec.par % 60);
    ctx.fillStyle = '#f7ead2'; ctx.textAlign = 'right';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText(mm + ':' + (ss < 10 ? '0' : '') + ss, 1010, 27);
    ctx.font = 'bold 12px Arial, sans-serif'; ctx.fillStyle = '#e8cf9f';
    ctx.fillText('par ' + pm + ':' + (ps < 10 ? '0' : '') + ps, 1010, 46);
  }
  function drawRail(ctx, SY, state, moves) {
    var x = 728, w = 284;
    ctx.fillStyle = '#fbf4e2';
    SY.drawYard.rr(ctx, x, 60, w, 460, 10); ctx.fill();
    ctx.strokeStyle = '#c9b078'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#3a2c1a'; ctx.textAlign = 'left';
    ctx.font = 'bold 19px Arial, sans-serif';
    ctx.fillText('NEXT MOVE', x + 14, 88);
    ctx.font = '13px Arial, sans-serif'; ctx.fillStyle = '#6b5a3e';
    ctx.fillText('The comb is beyond the smoke.', x + 14, 107);
    var tones = { good: '#dff0e2', warn: '#fdf0d8', bad: '#fbe3e0' };
    moves.forEach(function (move, i) {
      var y = 118 + i * 62;
      ctx.fillStyle = tones[move.tone];
      SY.drawYard.rr(ctx, x + 12, y, w - 24, 54, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(120,95,55,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#3a2c1a'; ctx.font = 'bold 15px Arial, sans-serif';
      ctx.fillText(move.key + '  ' + move.name + ' · ' + move.detail, x + 22, y + 22);
      ctx.font = 'bold 13px Arial, sans-serif';
      ctx.fillStyle = move.tone === 'bad' ? '#b03a2e' : move.tone === 'warn' ? '#9a6a10' : '#2e7d4f';
      ctx.fillText(move.price, x + 22, y + 42);
    });
    var ry = 312;
    ctx.fillStyle = '#3a2c1a'; ctx.font = 'bold 17px Arial, sans-serif';
    ctx.fillText('THE YARD WATCH', x + 14, ry);
    state.keepers.slice(0, 4).forEach(function (keeper, i) {
      var y = ry + 16 + i * 38;
      ctx.fillStyle = keeper.kind.sash;
      ctx.beginPath(); ctx.arc(x + 24, y + 8, 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a2c1a'; ctx.font = 'bold 14px Arial, sans-serif';
      ctx.fillText(keeper.kind.name, x + 42, y + 6);
      ctx.font = '12px Arial, sans-serif'; ctx.fillStyle = '#6b5a3e';
      var line = keeper.remembers ? 'remembers · route changed' : keeper.pauseLine;
      ctx.fillText(line, x + 42, y + 22);
      ctx.textAlign = 'right'; ctx.font = 'bold 14px Arial, sans-serif';
      ctx.fillStyle = keeper.suspicion >= 0.7 ? '#b03a2e' : '#3a2c1a';
      ctx.fillText(Math.round(keeper.suspicion * 100) + '%', x + w - 16, y + 6);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#e3d5b8'; SY.drawYard.rr(ctx, x + 150, y + 12, 92, 7, 3); ctx.fill();
      ctx.fillStyle = keeper.suspicion >= 0.7 ? '#e0392b' : '#e67e22';
      SY.drawYard.rr(ctx, x + 150, y + 12, 92 * keeper.suspicion, 7, 3); ctx.fill();
    });
    ctx.fillStyle = '#3a2c1a'; ctx.font = 'bold 15px Arial, sans-serif';
    ctx.fillText('TRICKS', x + 14, 492);
    ctx.font = '13px Arial, sans-serif'; ctx.fillStyle = '#6b5a3e';
    ctx.fillText('E steal comb · Q pebble ×' + state.tools.pebbles + ' · F puff ×' + state.tools.puffs, x + 14, 512);
  }
  function drawFooter(ctx, SY, state, headline) {
    // Near-miss strip under the yard
    ctx.fillStyle = '#fff8ea';
    SY.drawYard.rr(ctx, 12, 528, 704, 34, 8); ctx.fill();
    ctx.strokeStyle = '#c9b078'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#3a2c1a'; ctx.font = 'bold 16px Arial, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(headline, 26, 550);
    ctx.fillStyle = '#fbf4e2';
    SY.drawYard.rr(ctx, 728, 528, 284, 34, 8); ctx.fill();
    ctx.strokeStyle = '#c9b078'; ctx.stroke();
    ctx.fillStyle = '#6b5a3e'; ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText('wind turns in ' + state.plume.turnIn.toFixed(1) + ' s →', 744, 550);
    ctx.fillStyle = '#3a2c1a'; ctx.font = '13px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WASD move · Shift dash (loud) · Space wait · E steal · Q pebble · F puff smoker · R retry · N next', 512, 584);
    ctx.fillStyle = '#3a2c1a';
    ctx.fillRect(0, 596, 1024, 44);
    ctx.fillStyle = '#f7ead2'; ctx.font = 'bold 16px Arial, sans-serif';
    var t = SY.campaign.TOTALS;
    ctx.fillText(t.yards + ' YARDS × ' + t.winds + ' WINDS = ' + t.levels + ' LEVELS · ' +
      SY.cover.count + ' KINDS OF COVER · ' + t.medals.toLocaleString('en-US') +
      ' MEDALS · EVERY LEVEL PROVEN BEATABLE UNSEEN', 512, 624);
  }
  var api = { pill: pill, drawHeader: drawHeader, drawRail: drawRail, drawFooter: drawFooter };
  root.SY = root.SY || {};
  root.SY.drawChrome = api;
})(typeof window !== 'undefined' ? window : globalThis);
