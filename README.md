# THE SMOKE YARD

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm54-20261218/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm54-20261218/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Smoke hides you. The wind is moving it.**
An orange fox steals the $1,080 golden comb from an apiary yard
where one drifting plume of beekeeper smoke is safe ground — for
2.6 more seconds. SLIP NOW through the smoke (seen +0%, keep
$1,080), WAIT for the wind to turn (toll −$44, Maud resets to the
top of her patrol), or PUFF THE SMOKER and make cover anywhere
(seen +84%, noise 5, every head turns). No free safe move, and
the prices are printed on the rail before you commit.

Four keepers in white veils, each one sash, hat and tool: Maud
Hart (red sash, keys jingle — heard, not seen — wary 76% and
losing interest), Otto Bell (blue, dozes, wakes in 0.8 s), Priya
Vale (gold, looks away in 1.4 s), Silas Crane (purple, turns in
1.4 s). Their red vision cones are raycast-clipped by hive stacks,
hedges and the apple tree, so what is red is seen and what is not
red is safe. Peaking at 70–99% is a near miss: the watch goes
WARY, a gold ring marks the fox, Maud remembers and hunts the
wrong hive row, and hiding in the smoke cools wary 76% to 18% in
6 s. Footfall is measured too — grass masks steps, gravel
crunches, the stone path rings, and the noise ring around the fox
is drawn to scale. A thrown pebble clatters a keeper around; the
smoker puff is instant cover at a printed price.

**384 levels (48 yards × 8 winds), 1,152 medals, 20 kinds of
cover, 16 keeper kinds** — every count summed from the campaign
data by `tools/verify.mjs`, which also runs a patience bot (wait
in the smoke, move only while the plume covers the next leg,
never dash) through **all 384 levels unseen**, worst wary peak
18.4%.

Play: WASD/arrows move, Shift dash (loud), Space WAIT (toll
−$44), E lift the comb, Q/click throw a pebble, F puff the
smoker, R retry, N next level after a grade. Serve the folder
and open `game/index.html` in a desktop browser; no network, no
build. Verify with `node tools/verify.mjs`; re-render the judge
screenshots with `python3 tools/render-screenshots.py`. Sound
(bee hum rising with wary, key jingle, smoker hiss, pebble
clatter, near-miss hush) is synthesized, with on-screen labels
for silent play.
