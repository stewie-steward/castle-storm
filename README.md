# Castle Storm

A real-time castle defence game for the browser, built for phones (iPhone home-screen web app too).

**Play:** https://stewie-steward.github.io/castle-storm/

**Theme:** Settings > Video: Future samurai (default, plasma katanas and cyan light), Samurai (a Japanese castle of the Sengoku era), English castle (medieval), 3D medieval, 3D samurai, Retro or Retro samurai.

## How to play
- Your castle stands in the middle of the map: a courtyard with the king in the centre, **6 building slots** inside, **8 small tower slots** on the walls and **4 big slots** in the corner towers. Outside lie a wood (north-west, enemies move 35% slower in it) and grassland.
- Red enemy swarms come **without a break**, **2/3 of them from the front** (the gate side, south) and most of the rest from the **flank of this run** (left, right or behind, different from run to run; the scouts name it at the start): a budget grows every second and is spent on swarms of one enemy type from a random edge. There is no win; you last as long as you can. If the enemies break the gate and kill the king, the game is over.
- Tap an empty slot to build, tap a building or tower to **upgrade** or sell it (50% of everything you put into it comes back), tap the gate to repair or rebuild it. When the gate is under half and the gold is there, a sign with the price stands at the gate: one tap repairs it. **A repair takes time**: 100 HP at once, then 500 HP over 16 seconds, only one at a time. Each repair makes the next one 15 gold dearer (rebuilding: 20 gold); every 25 seconds without a repair the price falls back one step. The game keeps running while you choose.
- The gate blocks enemies until its HP is gone. Your own soldiers pass through it freely. Enemy melee units attack the nearest soldier in reach, otherwise the gate (or the king once the gate is down); enemy archers also shoot at towers. A melee enemy outside a closed gate cannot reach soldiers behind the wall and does not chase them. Enemy archers only shoot once they are on the map (they keep walking in from the edge until then).
- **Crowds**: only as many enemies as fit hit the gate at a time, the others wait their turn behind them, but a waiting enemy still hits the gate with 1% of its normal damage (`TUNE.waitChip` in sim.js), so a big crowd wears it down even from behind the front line. Heavy units (brutes, bosses) shove lighter ones aside and get to the front; a boss cannot be pushed away at all.
- Income: 3 gold per second, +1.2 per farm, plus a bounty for every kill. Start gold 160. Soldiers cost nothing: the building only caps how many it keeps.
- **Storm**: at 2:00 and then every 2:30 a boss rolls in with rain and lightning, randomly a siege tower or a battering ram. The **siege tower** docks at a wall (mostly a flank, sometimes the back) and sends a few raiders over it. Raiders inside the castle go for the king, and everything you have shoots them first. A docked siege tower is also a ladder: up to 8 melee enemies from outside (within 5 tiles of it, not busy at the gate) gather at it and one climbs in every 2.5 s; they go for the king too. Half of your footmen and archers (alternating as they are trained) attack a boss that has docked: footmen attack-move to it (they fight any enemy within 1.6 tiles on their way first), archers shoot it when it is in range; the other half keep shooting the raiders inside first. Destroy the tower to stop the stream (+80 gold, +100 score). The **battering ram** rolls up to the gate and batters it (60 damage every 2.4 s, a little more with every boss). Destroy it before the gate falls (+90 gold, +100 score); a ram that breaks the gate falls apart.

- **Raids**: at 3:15 and then every 2:30, halfway between two bosses, a group with one plan attacks. It is announced 14 seconds ahead, with arrows at the edge it comes from. Which plan and which side is chance, never the same plan twice in a row. Groups grow until the sixth raid.

| Raid | Comes from | Plan | A good answer |
|---|---|---|---|
| Powder carriers | front | run to the gate and blow up | turrets beside the gate, repair |
| Archers | left or right | shoot the turrets on that side | long range on that side |
| Climbers | left, right or behind | 3 seconds on the rope, then over the wall to the king | turrets on that side, footmen |
| Brutes | front | break the gate | heavy bolts, footmen, repair |

  A few powder carriers come with every other raid and with every boss after the first.
- **Rewards**: a beaten boss gives a choice of one of three rewards, drawn from eight: War chest (90 gold, +30 per beaten boss), Masons (the gate whole again and 100 HP stronger for good), Better aim (all turrets +6% damage and HP), Drill (all soldiers +8%), King's guard (4 footmen at once, not replaced when they fall, king +50 HP), Iron bands (the gate takes 12% less damage), Swift masons (repairs take 25% less time), Village tax (+1 gold/s). The game goes on while you choose; behind an open panel a "Reward waiting" button keeps reminding you. A battering ram that breaks the gate falls apart and gives no reward.

## Buildings (inside the castle)
| Building | Cost | Effect | Each upgrade |
|---|---|---|---|
| Barracks | 90 | Trains footmen for free (6 s each, up to 5). They hold the ground outside the gate and fight. | +1 footman |
| Archery | 110 | Trains archers for free (7 s each, up to 4). They stand on the wall walk, the first ones next to the gate, more and more round the back (never on a tower place); when a front archer falls, the rearmost one takes his post. Range 4.4. Melee enemies cannot reach them, enemy archers can. | +1 archer |
| Farm | 80 | +1.2 gold/s | +0.5 gold/s |
| Tavern | 90 | Footmen and archers get +20% damage and HP (also those already trained) | +10% |
| Armory | 130 | All towers get +20% damage and HP (also those already built) | +10% |
| Healing hut | 100 | Heals every soldier (5 HP/s), tower (4), the gate (10) and the king (5), wherever they are. No radius. | +25% healing |

Taverns, armories, huts and farms stack. Fallen soldiers are replaced automatically as long as the building is below its cap.

## Towers (on the walls)
| Tower | Slot | Cost | HP | Damage | Rate | Range |
|---|---|---|---|---|---|---|
| Archer tower | small (8) | 60 | 160 | 8 | 0.8 s | 4.6 |
| Oil cauldron | small (8) | 80 | 200 | 14 to everything within 1.0 of the target | 1.5 s | 2.8 |
| Crossbow | big (4 corners) | 160 | 320 | 75 (shoots the enemy farthest away) | 2.2 s | 6.5 |
| Catapult | big (4 corners) | 240 | 300 | 32 to everything within 1.3 (aims at the biggest group) | 3.4 s | 7.5 |

Every upgrade gives +20% damage and HP. A destroyed tower leaves an empty slot. The oil cauldron has a short range: put it where enemies stand, at the gate flanks (slots next to the gate) or by a wall where a siege tower docks.

## Upgrades
Buildings and towers have 9 levels (the gold badge shows the level). An upgrade from level n costs this share of the base price (rounded to 5):

| From level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Price | 60% | 90% | 130% | 180% | 240% | 310% | 400% | 500% |

An archer tower (60) therefore costs 35, 55, 80, 110, 145, 185, 240 and 300. Selling returns half of everything you put in. Level 9: 13 footmen, 12 archers, towers at 2.6x damage and HP.

## Enemies
| Enemy | HP | Damage | Speed | Range | Bounty | Appears |
|---|---|---|---|---|---|---|
| Grunt | 40 | 6 / 1.0 s | 1.25 | melee | 3 | from the start |
| Runner | 22 | 4 / 0.7 s | 2.3 | melee | 3 | after 0:45 |
| Archer | 28 | 5 / 1.3 s | 1.0 | 4 | 5 | after 1:20 |
| Brute | 260 | 22 / 1.5 s (x2 vs the gate) | 0.75 | melee | 14 | after 1:50 |
| Powder carrier | 70 | 60 to the gate once, 18 to footmen beside it (half against the king) | 2.0 | melee | 6, nothing when it gets through | after 2:50 |
| Climber | 50 | 7 / 0.9 s | 1.35 | melee | 7 | only in raids |
| Raider | 70 | 10 / 1.0 s | 1.5 | melee | 6 | only from a siege tower |
| Siege tower | 800 (+30% per boss) | none | 0.5 | docks at a wall | 80 | boss, from 2:00, then every 2:30 |
| Battering ram | 700 (+30% per boss) | 60 to the gate / 2.4 s | 0.6 | docks at the gate | 90 | boss, random like the siege tower |

A powder carrier that is cut down within 1.2 tiles of footmen blows up among them (20 damage): shoot him before he reaches them. Powder carriers have an orange mark over their heads, brutes a white one; in a big crowd the common enemies are drawn smaller and without the bright edge.

Enemy HP grows by 1/400 per second survived. The swarm budget is (0.4 + 0.009 per second survived) per second, times the difficulty. **Late game** (`LATE` in sim.js): after 10:00 every enemy also gets extra HP (+0.8 x u^2) and extra damage (+0.5 x u^2), u = minutes after 10:00 divided by 10, so the swarms keep outgrowing a castle that is already maxed out (no special event, just the curve; chart in `docs/enemy-curve.svg`). 2/3 of all swarms spawn in the south (front), 70% of the rest on the flank of this run, the others on the two remaining sides. Gate 1000 HP (repair +500 over 13 s for 50 gold, rebuild to 400 HP for 150 gold, dearer with every repair), king 400 HP (he fights back: 10 damage, range 1.3).

## Settings
- **Game**: leaderboard **name** (letters and digits) and **difficulty** (Easy / Normal / Hard = swarm budget x0.75 / x1 / x1.3, applies to the next game).
- **Replay**: paste a replay code, check it and watch the game.
- **Video**: **Theme** Future samurai (default), Samurai, English castle, 3D medieval, 3D samurai, Retro or Retro samurai (flat drawings). The three painted styles each have their own painted castle, buildings, soldiers, weather and page colours; in Samurai and Future samurai the build panel uses matching names (for example Dojo, Shrine, Gun turret and Cannon, or Railgun and Plasma mortar) for the same buildings with the same rules. Remembered on the device.
The menu, the leaderboard and the end screen pause the game, and so does a hidden tab.

## Main menu
The game opens on the main menu: **Play** (new singleplayer game), **Continue** (the running game, also after a reload or when the phone has closed the page), **Join** and **Host** (multiplayer, greyed out for now), **Leaderboard**, **Settings** and **Quit** (back to the hub when played from there; otherwise it closes the tab where the browser allows it and shows a goodbye screen when not). The menu button in the game opens it again and pauses the game. Settings has five tabs (Game, Replay, General, Audio, Video); changes are applied with **Save**, **Reset** restores the defaults, the back arrow discards. Audio has mute, volume and effects, shared by all games of the family. Video has **Show FPS**, **Fewer effects** (no flashes; also follows the reduced motion setting of the device) and **Battery saver** (draws at most 30 frames per second and at lower pixel density; the game rules are not affected). Settings > General: **Restart game** reloads the app, **Device info** helps with bug reports, **Delete save data** removes this game's data from the device after a confirmation.

## Score and leaderboard
Score = 10 per second survived + 5 per kill + 100 per boss destroyed, and the sum times the factor of the level (easy 0.8, normal 1, hard 1.3; shown on the end screen). Scores from before the factor stay as they were. Every finished game goes on the leaderboard (main menu, best 20, kept in `localStorage` on the device; Safari and the home-screen app each have their own board). Ranks: 1st Emperor, 2nd and 3rd Duke, the rest Knight.

## Replays
Every game is reproducible from its **replay code** (`SC8.<seed>.<name>.<end tick>.<difficulty>.<moves>`) shown on the end screen and in the leaderboard (copy button, play button). The replay player has 1x / 2x / 4x and pause. Codes only work with the same rules version: codes of rules 7 (`SC7`) still play, by their own rules, and a running game of rules 7 goes on by them; codes of older rules (`SC6` and before) are named as old and do not play; leaderboard rows from older rules keep their score without the play button. The theme is not part of the code (replays show in your current theme).

## Multiplayer
Two players can defend one castle together. It works when the game is opened from the play hub: host or join a room there, the host picks the difficulty.

- One castle, one purse: the gold is shared, and so are the gate, the king, the score and the end.
- The left half belongs to one player, the right half to the other: 5 building places and 6 tower places each (two building places more per side than you have alone). Only the owner builds, upgrades and sells there.
- Both may repair the gate. After a boss both see the three rewards, the first tap decides.
- The swarms grow faster than in a game for one.
- There is no pause. If your partner loses the connection for 20 seconds you can look after their side until they are back. Whoever leaves through the menu hands both sides to the partner for good.

## Run and test locally
Plain files, no build step: serve the folder (`python3 -m http.server`) and open `index.html`.
- `node test/rules.js`: rule checks (gate, walls, towers, oil, buildings, upgrades, bosses, crowds, replay determinism, score).
- `node test/coop.js`: rule checks of the coop game for two.
- `node test/balance-coop.js`: bots, coop against single player with the same plan.
- `node test/balance.js`: bot games per strategy and difficulty (`SEEDS=6 DIFF=normal node test/balance.js`).
- `node test/endgame.js`: a bot with a fully maxed castle (everything level 9 from the first tick) must be overrun by 30:00; slow (minutes per game).
- `node test/curve.js`: redraws `docs/enemy-curve.svg`.
- `?demo`: asset sheet (every unit, building, effect and picture, per theme). `?demo=scene&theme=<id>`: one still scene, the same on every load (theme ids: `future`, `samurai`, `painted`, `models`, `models-samurai`, `classic`, `classic-samurai`). Both save nothing.

## Development

This repository is a mirror: the game is developed elsewhere and published here as full source, so changes made directly here are not kept.

No build step: serve the folder and open it (`python3 -m http.server`). Tests run with Node:

```sh
node test/rules.js
```
