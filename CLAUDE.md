# Glimwake

Original pixel-art monster-taming RPG: Phaser 3 + Vite + TypeScript, offline, 480x270.

- `BRIEF.md`: the user's original request, including quality rules and build order.
- `CONTRIBUTING.md`: branch, commit and code rules. Follow them; they are loaded below.
- `DESIGN.md`: the living design (what is built and what is planned). Keep it updated.
- Where the user's later feedback differs from the brief, the feedback wins (listed below).

## Status (2027-01-01)

- **Milestone 1 is done**, plus a feedback round.
- **Milestone 2 is done** and tested by the user: day/night, Vault, shops and Bag,
  journal and quests, settings.
- **Milestone 3 is done** and accepted by the user. Its branches, in order: `feat/m3-new-evolutions` (merged),
  `-cindermouth-town` (merged), `-cinder-depths` (merged), `-embers-and-brannoc` (merged), `-drowned-market-town` (merged),
  `-sunken-streets` (merged), `-map-and-waylamps` (merged, added by the user),
  `-low-tide-and-ysolde` (merged), `balance/m3-final-pass` (merged).
- **Before Milestone 4** (asked for by the user): `feat/rebattle` (merged), then `feat/level-cap`
  (merged), then `feat/battle-swap-list` (merged).
- **Milestone 4 is built and merged.** Branches, in order: `feat/m4-new-evolutions` (merged), then
  `-galehook-village` (merged), `-galehook-cliffs` (merged), `-wind-and-kestra` (merged), `-palefrost-town` (merged), `-snowfields` (merged),
  `-echo-rooms` (merged), `-snow-and-edda` (merged), `-battle-info` (merged, asked for by the user), and `balance/m4-final-pass` (merged).
- **Before Milestone 5** (agreed with the user), in order: `chore/faster-checks` (merged), `balance/late-trainers` (merged),
  `feat/lead-glim-follows` (merged), `fix/following-glim-overlap` (merged).
- **The Vigil comes next, before Milestone 5** (the user's decision; `DESIGN.md` section 16). Branches, in order:
  `feat/vigil-prototype` (merged; real time chosen, info pages added), `feat/vigil-nights` (merged),
  `feat/vigil-prep-and-forge` (merged), `feat/first-vigil-quest` (merged: the story leads there, and the ferry ticket comes after
  the third night), `feat/vigil-long-watch` (merged: nights 4 and 5, 12 Glims, the endless Long Watch), `balance/vigil` (merged: final numbers, and Brannoc's extra
  starting light after two losses in a row).
- **Milestone 5 is built and merged**, and passed the full playtest at normal speed (2027-01-01).
  The user's feedback on it comes next, before Milestone 6. Branches, in order, each with its own short plan: `feat/m5-causeway` (merged: The Light begins, the
  frozen sea and the lighthouse island), `-lighthouse-floors` (merged: three memory floors, up to Rowan on the stairs), `-warden-rowan` (merged: Tamsin comes up, the Echo thief battle, the shut hatch), `-orlo-and-phaross` (merged: the lamp room, Orlo's story and the last battle),
  `-endings` (merged: the choice, both epilogues, the echo at the crown, the changed world), `-post-game` (merged: Phaross, Mournwell and the Low Well,
  Tamsin's last battle, stronger wild Glims),
  and `balance/m5-final-pass` (merged: Orlo as the hardest battle, easier bonds, faster leveling after the story).
- **Later:** gamepad support. The user has no controller to test with right now, so do not start it until they ask.
- **After Milestone 5:** Milestone 6 is balance and polish. The user wants frame rate work (a 120 fps cap, smoother movement) left alone for now.
- Agreed for M5: a wild causeway, then a tower with three memory floors and the crown. The last battle is Orlo in doubles, with one Glim
  of the player's and Phaross, who acts by itself; a loss is tried again at the crown. The ending lasts, and an echo at the crown can show
  the other one without changing anything. Phaross can be bonded with afterwards.
- Agreed for M4: 38 Glims (the 2 legendaries are Milestone 5); a town map and a wild map per
  area; required wind puzzles use steady wind and levers, timed gusts only guard secrets and
  shortcuts; Rowan talks and leaves without a battle.
- Agreed for the endings: short scenes in towns the player knows, then a last card, then free play in Wickham. Afterwards the light and the
  main people change (Orlo, Rowan, Tamsin, Bree, the Wardens); ordinary villagers keep their lines. No level cap after the story.
- Agreed for after the story: wild Glims on the Sea Road, and in the Sunken Streets at night, grow to about 45 to 55 and give twice the XP; rebattles stay without XP.
  Phaross and Mournwell are battled and bonded with a lantern, can always be tried again, and cannot be released.
  A Silver Lantern works about 30% of the time on a weak, sleeping one, a Starglass one about half the time (raised by the user).
- Agreed for M3: 27 Glims in total; a town map and a wild map per area; Wardens won about
  70% of the time on Normal by a careful player (Story over 90%, Hard about 45%).
- Work goes one branch at a time; the user merges each before the next starts.
- Agreed for M2: Glims can be released, but never the last one or the starter. Resting
  to change the time of day is free.
- Each milestone: finish, test, show the user, then wait for feedback.

## User decisions after the brief

- Difficulty feels right; the user had only seen the first area so far.
- X or Shift runs. Options > Always run (off by default) flips it: hold to walk.
- Enter, M and Esc open the menu while walking around; Z and Space interact there.
  Enter still confirms in menus and dialogue.
- Tin Lanterns are endless on Normal. Claude chose Story too; Hard counts them.
- Glim menu has Stats and Learn moves (free, always there, all difficulties).
- Rebattles are safe practice: no XP, money or items, team healed first, nothing changes after.
  Trainers scale to the party's average level; a Warden's Glims are never more than 2 levels
  below the player's strongest.
- Level cap (approved by the user): Story none. Normal / Hard: 15 / 13 until
  Chapter 1 is done, 25 / 23 until Chapter 2, 30 / 28 until Chapter 3, 33 / 32 until Chapter 4,
  38 / 37 until Chapter 5, then 45 / 44 (Normal's 33 and 38 were 34 and 39 until the M4 final pass, Hard's 44 was 43 until the M5 one). Glims at the cap gain no XP but can
  still evolve; nobody ever loses a level.
- From Act 3 on, a careful player on Normal beats ordinary trainers 85 to 90% of the time.
- The first healthy Glim walks behind the player (an option, on by default). It never blocks the way, stays away in wind,
  on ice and in scenes, and talking to it does not raise friendship.
- Every Warden battle is a double battle, Rowan's too.
- Orlo is the hardest battle of the game: a careful player wins 60 to 65% on Normal, 35 to 40% on Hard, and Story stays above 90%.
- Orlo puts out a lamp every second turn, and the player's side hits weaker for each dark one; Echo reactions light them again.
  Phaross fights beside the player half asleep, and wakes once Orlo is down to three Glims. If it falls, the player sends another Glim in its place
  until it gets up again: never two against one while somebody is on the bench. After a loss the team is healed on the spot.
- Main menu entries have number keys, 1 to 9 then 0, only while the menu is open.
- In battle, types, multipliers and turns left are always shown, and I opens the info pages.
- The Vigil: only the first one is required, after beating Brannoc. Only caught Glims can fight (copies are caught
  duplicates). Light pays during a night, Cinders for permanent upgrades, never money. Contact moves fight up close,
  others from a distance. It runs in real time with a pause (chosen over 3-second steps). Every choice explains itself
  before it is paid for. After a won night the player wakes up the next morning in the smithy; without a win, nothing moves.
  Nights 4 and 5 and the Long Watch are optional. From night 4 on 12 Glims can come: the last five have the keys Q, E, R, T, F.
  The three story nights are kind (a careless player on Normal wins about 90, 75 and 50%), nights 4 and 5 are hard (careful: 90 and 75% on
  Normal, 70 and 50% on Hard). Brannoc's extra light after two losses costs nothing: stars, Cinders and XP count as usual.
  The Long Watch gives Cinders by score, but no XP and no new Glims; one giant reminded is enough for the next morning.
- Icons mark physical, magic and support moves in move lists and in battle.

## Working here

- `npm run dev` (port 5173, usually the user's own server: do not stop it; use
  `npx vite --port 5199` for tests, with `GLIMWAKE_URL=http://localhost:5199/`).
- `npm run check`: typecheck, tests and simulator side by side, in seconds. Each also runs alone:
  `npm run typecheck`, `npm test`, `npm run simulate` (balance).
- `npm run simulate:vigil`: win rates of the Vigil, also part of `npm run check`. The nights are at `/?vigil`
  and play with a copy of a save in hidden slot 0; saves 1 to 3 are never written there.
- `npm run playtest:all -- --fast 28-33,40`: these playtest parts (all if none are named), a few at a time, at 3x speed, on
  a server of its own (port 5199). While building, run the affected parts with `--fast`.
  Before the user merges, run all parts with `--fast`. If timing changed (movement, wind, ice, races, animations), also run
  the affected parts without it. Run all parts without it once, at the end of each milestone (agreed with the user).
- `npm run playtest -- <shots folder> [1 to 74]` (real browser; 2 needs the save from 1, 3
  the one from 2, 4 to 48 start from `tests/fixtures/` and can run side by side; 49 to 56 hold Vigils,
  57 to 60 play the Sea Road, 61 to 65 the lighthouse, 66 to 68 the lamp room, 69 to 71 the endings,
  72 to 74 what comes after the story).
- Do not edit `src/` or `public/` during a playtest: a part would get half-changed code.
- Art is generated: edit `scripts/art/`, then `npm run art`. Do not edit PNGs in `public/assets/`.
- Existing saves must keep loading. Content lives in `src/data/`, not in the engine.
- Look at screenshots of any changed screen before calling it done.

## Git rules (from the user, always apply)

- Never commit and never push. The user does both.
- Never create, switch, merge or delete branches unless asked. Before starting work, check
  the current branch; if it is `main`, suggest a branch name and give the user the command.
- Only stage files (`git add`) and draft commit messages for the user to use, in the
  `CONTRIBUTING.md` format. If the work holds several logical changes, say how to split it.
- Never put Claude's name in a commit message: no "Co-Authored-By", no "Generated with" line.

@CONTRIBUTING.md
