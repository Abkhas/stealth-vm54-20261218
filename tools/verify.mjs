// Cover numbers are measured, not claimed. This sums the campaign
// tables, runs the patience bot over all 384 levels, re-measures
// the near-miss recovery curve and the priced-move constants, and
// prints the only totals the cover is allowed to print.
// Run: node tools/verify.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const campaign = require('../game/campaign-yards-and-winds.js');
const cover = require('../game/cover-kinds.js');
const keepers = require('../game/keeper-kinds.js');
const detection = require('../game/detection-and-wary.js');
const priced = require('../game/priced-moves.js');
const bot = require('../game/bot-verifies-every-level.js');

const report = {
  ...campaign.TOTALS,
  coverKinds: cover.count,
  keeperKinds: keepers.count,
  bot: bot.verifyAll(campaign),
  recovery: detection.recoveryCurve(),
  waitToll: priced.WAIT_TOLL,
  puffSeen: priced.PUFF_SEEN,
  coverLevel: campaign.levelSpec(163),
};
console.log(JSON.stringify(report, null, 2));

if (report.bot.unseen !== report.bot.levels) {
  console.error(`bot failed: ${report.bot.unseen}/${report.bot.levels} unseen`);
  process.exit(1);
}
if (report.levels !== 384 || report.medals !== 1152 || report.coverKinds !== 20) {
  console.error('campaign totals drifted from the cover');
  process.exit(1);
}
if (report.coverLevel.combValue !== 1080) {
  console.error('cover comb value drifted from $1,080');
  process.exit(1);
}
