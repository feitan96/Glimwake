# Glimwake — Design Document

> Working title. Original monster-taming RPG. Genre references only; every name,
> creature, map, line of dialogue, sprite and note of music is original.

Status legend: ✅ built · 🟡 partly built · ⬜ planned (milestone in brackets)

---

## 1. Pitch

The **Sundrel Isles** ring a colossal lighthouse that went dark one hundred years
ago. Without its light, memories settle into places and wake up as **Glims** —
creatures shaped by what a place remembers. An old forge dreams fiery Glims; a
shipwreck dreams ghostly ones.

You are a new **Lamplighter**: someone whose lantern lets them *bond* with Glims.
A strange group called **the Hush** is erasing painful memories to end grief — and
every erased memory makes Glims fade. They sincerely believe they are helping.

Tone: warm, funny, a little melancholy. Dialogue is short: at most 3 text boxes
before the player gets control back (enforced by an automated test).

---

## 2. Core pillars

1. **Everything is visible.** No random encounters. Every wild Glim walks the map
   with a personality, and *how* you approach it matters (sneak from behind!).
2. **Echo.** Every damaging move leaves its type hanging in the air for one turn.
   The next move can react with it. Partners set up reactions for each other;
   enemies can steal them.
3. **Singles and doubles from the start**, in the same engine.
4. **Never grind.** XP is shared with the whole team with catch-up scaling.
5. **Data-driven.** Glims, moves, abilities, items, maps, trainers, dialogue,
   spawns, quests and songs live in `src/data/`. The engine never names a species.

---

## 3. Controls

| Action | Keys |
|---|---|
| Move | Arrows / WASD |
| Confirm / interact | Z / Space (Enter confirms in menus and dialogue) |
| Cancel / back | X / Esc |
| Run (louder!) | hold X or Shift while walking around |
| Menu | Enter / M / Esc while walking around |
| Main menu entry | the number beside it: 1 to 9, then 0 (only while the menu is open) |
| Battle info | I, while choosing an action, a move or a target |

Menu numbers follow the order of the list, so a new entry gets one by itself. An 11th entry
would have none: Close is last, and X closes the menu anyway.

**Always run** (Options, off by default) flips this: you run, and holding the
button walks.

Options > Controls lists these keys in the game, from the title screen too.

**Sneaking** has no button of its own. Walking is silent; running is heard from
any side. Glims only see ahead, so walk around behind one and bump into its back:
your side gets ×2 Speed on turn 1. A sleeping Glim can be surprised from any
side. A tip explains this near the first wild Glim, and Journal > Sneaking keeps it.

---

## 4. World map & connections

```
                    ┌──────────────────┐
                    │  6 PALEFROST     │
                    └───────┬──────────┘
            mountain pass   │        ice causeway (night)
 ┌────────────────┐         │       ┌──────────────────────┐
 │ 5 GALEHOOK     ├─────────┘       │ 7 THE UNLIT          │
 │   CLIFFS       │                 │   LIGHTHOUSE (centre)│
 └──────┬─────────┘                 └──────────▲───────────┘
   sky-lift                                    │ (from Palefrost)
 ┌──────┴─────────┐   ferry   ┌───────────────┐
 │ 4 DROWNED      │◄──────────┤ 1 WICKHAM     │
 │   MARKET       │  (ticket  │  harbour      │
 └────────────────┘  from 3)  └──────┬────────┘
                                     │ north road
                              ┌──────┴────────┐
                              │ 2 MOSSBACK    │
                              │   TRAIL       │
                              └──────┬────────┘
                                     │ Cinder Road (after Chapter 1)
                              ┌──────┴────────┐
                              │ 3 CINDERMOUTH │
                              └───────────────┘
```

| # | Area | Palette | Music | Levels | Warden |
|---|---|---|---|---|---|
| 1 | Wickham ✅ | warm sand, teal sea, brick-red roofs | "Kettle on the Sill" (6/8 shanty-lullaby) | 2–5 | — |
| 2 | Mossback Trail ✅ | deep greens, moss teal, mushroom pink | "Under the Fernlight" (modal, woodsy) | 4–10 | — |
| 3 | Cindermouth ✅ | ember red, basalt grey, brass | "Anvil Heartbeat" (driving 4/4) | 10–17 | Brannoc |
| 4 | Drowned Market and Sunken Streets ✅ | blue-green, rust, lantern gold | "Coins Under Water" (swung) | 16–23 | Ysolde |
| 5 | Galehook and its cliffs ✅ | pale sky, slate, straw yellow | "Kites at the Edge" (bright, fast) | 26–32 | Kestra |
| 6 | Palefrost (town ✅, snowfields ✅, echo-rooms ✅) | white, ice blue, lavender shade | "What Was Her Name" (sparse waltz) | 31–37 | Edda |
| 7 | The Sea Road ✅ and the Unlit Lighthouse ✅ | ink blue, gold light | "The Long Way Over", then "Hundred-Year Dark", then "Goodnight, Little Goose" | 37–48 | Rowan |

### Area details

**1. Wickham** — cozy starter harbour village.
- Buildings: Aunt Bree's cottage (player home), the Lamp House (Keeper Orlo,
  healing Hearth, starter choice), Fisher Dunn's shack, decorative cottages.
- Habitats: beach sand, docks & crates, shoreline, cottage gardens.
- Secret: a loose plank on the east pier hides a Tonic; a gap behind the
  Lamp House leads to a lookout with a view of the dark lighthouse, whose beam passes over the town at night once it is lit.
- After dark: Tobin sneaks to the lookout (a hint at the hedge gap), Mara waits
  under a street lamp, Old Gil sits at the end of the pier, Wenna goes home and
  Fisher Dunn is in his shack. Nell keeps her shop open.
- Side quest, after dark: **The Midnight Paper**. Old Gil lost a page of his
  grandfather's last newspaper. It shines only at night, by the lamp near the
  Mossback road (Mara gives the hint). Read together at the pier, it mentions the
  keeper's little girl, an early hint at Lise. Reward: 3 Big Salves.
- Side quest: **The Lucky Float** — Fisher Dunn lost his lucky float in the
  forest. Find it in Mossback's hidden glade. Reward: Brass Lantern.

**2. Mossback Trail** — forest route from Wickham's north road.
- Ferns (tall cover), forest floor, a stream with stepping stones, a rest camp
  (healing tent), the Mossback Shrine at the far end.
- Hob, a traveling trader, sells from a pack at the rest camp day and night.
- After dark: Forager Ivo moves to the campfire. Quests work at any hour.
- Hidden paths: thin hedges you can walk through (look for the lighter leaves),
  leading to the hidden glade.
- Trainers: Cadet Pip (single), Forager-in-training Lyle (single),
  the Pell Twins (doubles specialists — wait politely if you only have one Glim).
- Side quest: **Fernlight Survey** — Forager Ivo wants to see a bonded Puffkin.
  Reward: 3 Stamina Tonics.
- Story: Hush agents drain the shrine's memory → tag battle beside Tamsin.

**3. Cindermouth** — forge town built inside a sleeping volcano, up the Cinder Road
from Mossback. Boulders block the road until Chapter 1 is done.
- Town ✅: the Great Anvil on the plaza, a lava lake and a lava river, the Warm Boot Inn
  (healing, beds and a desk to Orlo's Vault), the Forge Guild, Marl's Supplies (sells
  the Forge Tonic, 12 Stamina), Grandma Ash's house. Nothing wild roams in town.
- After dark: Warden Brannoc leaves the smithy to check the Great Anvil, Flint and Old
  Bram go home, Courier Cole smells the stew outside the inn, Grandma Ash sits by her
  hearth. Lava lights the lanes. The inn and the shop stay open.
- Secret ✅: a gap in the hedge near the south gate.
- **The Cinder Depths** ✅ (wild map, through the east gate): Foreman Odda's rest camp,
  ember reeds, a lava cavern with one bridge, vent gardens, a cooled lava tube and the
  forgotten foundry. Music: "Slow Fire". Wild levels 11-17.
- Trainers: Dell, Torv, Vera, Isolde, and the Haul Crew (doubles, Tide then Stone).
- Secrets: a nook behind the northern hedge, and a hedge by the camp that is a
  shortcut into the lava tube.
- Side quest: **Bellows for Grandma Ash** — bring her husband's old bellows from the
  foundry. Reward: a Hearth Coal. Marl sells more afterwards.
- Side quest: **The Unfinished Bell** — for Flint. Find the clapper in the lava tube and
  hang it in the foundry bell, "for everyone the mountain took". It is the first hint
  that the town avoids talking about the Cinderfall. Reward: 3 Big Salves, a Rekindle.

**4. The Drowned Market** [M3] — half-flooded city reached by ferry from Wickham.
- Ferry ✅: Skipper Juno waits on Wickham's west pier. It is free both ways with Brannoc's
  ticket; without one they refuse. The way back never asks for the ticket, so nobody is stuck.
- Town ✅: boardwalks and canals around the top of a stopped clock tower, four market stalls,
  the Top Shelf Inn (healing, beds, a desk to Orlo's Vault), Bibi's Stall (supplies), Lenna's
  Lanterns (the Silver Lantern), the Counting House (Warden Ysolde) and Net-mender Ama's
  house. Nothing wild roams in town. Stone stairs lead down into the water at Lantern Street.
- After dark: Ysolde walks the square, Diver Corvin dries off at the inn, Lark plays outside
  it, Maren leaves the jetty for the promenade, Nim goes home. Shops and inn stay open.
  Music: "Lamps on the Tide".
- Secrets ✅: a roof garden over stepping stones behind the red house (Nim gives the hint),
  and a loose plank on the east jetty.
- **The Sunken Streets** ✅ (wild map, down the stairs at Lantern Street): flooded streets
  you can wade through, Tove's camp in the old gardens (free healing and rest), the market
  hall, a lagoon and the wreck of the Patient Marguerite. Five trainer battles, levels 22-26;
  the Lamp Patrol on the wreck is a doubles pair. Music: "Below the Bells".
- **Low tide** ✅: Low Street and two garden walls can only be reached at night, over streets
  that are deep water by day. The sea comes back at dawn, but waits while that would cut the
  player off from an exit, also after loading a save. The rule is in `src/engine/tide.ts`.
- Side quest: **The Lost Ledger** — for Ysolde, from her old shop on Low Street. Reward: an
  Old Compass. Lenna sells more afterwards.
- Side quest: **Haggling Lessons** — for Bibi. Swap a kettle with Ama, then a net with Corvin,
  and never take the first offer (a yes only means trying again). Reward: a Song Shell. Bibi
  sells more afterwards.

**5. Galehook** [M4] — a village on cliff tops above the clouds, tied together with rope.
- **The sky-lift** ✅ leaves from behind the Counting House in the Drowned Market. Liftkeeper Wim
  refuses until Chapter 3 is done, then it is free both ways. Riding back never needs anything.
- **Galehook village** ✅ (safe town, Waylamp in the square): the Anchored Inn (healing, beds, a desk
  to Orlo's Vault), Fenna's Kites (supplies and the Summit Salve, which heals 140), Osric's house and
  windmill, and the Weather House of Warden Kestra, who is "up top". Nothing wild roams in town.
- The north gate is shut at first: the summit bell that calms the wind has gone silent. Gatekeeper
  Hale opens it when asked, because Osric has the old wind vanes turning again. That is enough for
  the cliffs, not for the pass beyond.
- After dark: Linnet waits in the square, Osric is at home, Tuck goes to bed. Inn, shop and lift stay
  open. Music: "Kites at the Edge", and "The Wind Goes Round" at night.
- Secrets ✅: a ledge behind the hedge by Fenna's shop (Tuck gives the hint), and something between
  the planks of the lift platform.
- **Galehook Cliffs** ✅ (wild map): four high meadows and some small islands with open sky between.
  A camp in the south meadow heals and rests. Five trainer battles, levels 29-32; Otis and Faye fight
  as a doubles pair. The bell and the pass stand at the summit (see Act 4). Music: "Above the Weather".
- **Wind** ✅: a lane of steady wind carries the player to its end, over the sky too. Brass vanes turn
  a lane around: one for the way between terrace and ridge, one for the gully below the summit. The
  way down always blows. Timed gusts only guard two nooks with items, and the grass stirs before each
  one. Wild Glims stay out of the lanes, and a save never remembers a place in the sky. Rules:
  `src/engine/wind.ts`; `tests/wind.test.ts` tries every tile with every setting of the vanes and
  fails if anyone could get stranded.
- Side quest: **The Kite Race** — from Marshal Rudi on the ridge to the camp in nine seconds, with free
  retries. Running wins it, walking does not. Reward: 3 Summit Salves.
- Side quest: **Feathers for the Weathervane** — three storm feathers for Osric, from the two small
  islands and the summit. Reward: 3 Silver Lanterns.

**6. Palefrost** [M4] — a snowed-in town where people are losing their memories (Hush
experiments), so everything and everybody wears a paper name tag.
- **The pass** ✅ leads there from the summit of the Galehook Cliffs. After Chapter 4 the snow in it
  is one knock from giving way: Hale digs through from the other side and keeps it open.
- **Palefrost town** ✅ (safe, Waylamp in the square): the Second Blanket (healing, beds, a desk to
  Orlo's Vault), Mikkel's (supplies and Hot Cocoa, which heals fully and cures any status), the Post
  Office full of letters to nobody, Anders' house, and the Almanac House of Warden Edda, who has
  "gone for a walk" until the end of Act 5. Snow falls over the town (`src/game/snowfall.ts`). Nothing wild roams here.
- Pia (nine) gives the player a **Name Tag**, a key item. Anders builds the same snowman every
  morning, the only thing in town without a tag. Greta was given a little grey lantern by somebody
  with a soft voice, and no longer knows why she used to cry.
- The road north is roped off until the player says hello to Birk, by day or night: his guide ropes
  are up, and he has counted the posts twice.
- **The Snowfields** ✅ (wild, falling snow, music "Nobody's Footprints"): a camp with a fire to rest at, the frozen lake, and
  the north field with an old bench and a stone doorway frozen shut. Somebody hums behind it: the way
  into the echo-rooms, which come later. One tag on the guide rope is Edda's note to herself.
- **Slick ice** ✅: whoever steps on it slides on until a stone or the shore stops them. The lake takes
  five slides north and three back, with two islets to reach. A secret way round it runs through the
  woods to the west. Rules: `src/engine/ice.ts`; `tests/ice.test.ts` tries every tile anyone can stop
  on and checks that nobody is stranded. Darker than the pond in town, which is safe to walk on.
- Five battles: Henrik (dressed as a bush), Nils and Maja (doubles; they forgot the way home), Ivar,
  Saga, and Astrid with an Aurorabbit. Wild levels 30-35, with different Glims at each time of day.
- **Name the Snowman** ✅: Anders cannot cross the ice any more. Read the names on the bench, then pick
  the right one of three (a wrong one can be tried again). The snowman gets its tag. 3 Hot Cocoa.
- **The Last Letter** ✅: Signe asks for a letter lost on the lake years ago. It is from Greta's
  brother. She cries, is glad of it, and gives up her grey lantern. 3 Rekindles. Both quests begin the
  second time the player talks to Anders or Signe once the ropes are open.
- After dark: Birk walks the square, Anders sits at a table set for two, Pia and Greta go to bed. Inn,
  shop and Post Office stay open. Music: "What Was Her Name", a waltz that keeps losing the end of
  its line, and "A Little Lighter" at night.
- Secrets ✅: an alley behind Mikkel's shop (Pia gives the hint), an islet in the frozen pond, and
  something in a stack of firewood.
- **The Echo-Rooms** ✅ (no wild Glims or trainers; music "Three Notes and a Pause") lie behind the humming door. Quest
  **The Fourth Note**: the door wants the end of its tune, and Runa at the inn hums it all day. Inside,
  the cold has kept three echoes, each held by one of the Hush's grey lanterns. An echo plays when the
  player walks in, and again when its lantern is touched. What it shows is how to free it:
  - a young Edda teaches a small Kestra the order of the landing lamps (red, white, blue);
  - a woman in a purple hat (Solveig) skates the way over an ice floor, with a young Anders behind;
  - a small Emil hides the last biscuit from Greta, but not in the first place she would look.
  None of them is named, so the two side quests are not given away. Reward: 3 Silver Lanterns.
- Behind the last door a young man hums a child to sleep, holding a very small lantern. That ice stays
  shut until Warden Edda opens it in Act 5. `tests/echoRooms.test.ts` checks that every echo shows a way that works.
- **The Last Echo** ✅ and the **Almanac House** ✅ belong to Act 5 (section 5).

**7. The Sea Road** ✅ — a frozen sea south-east of Palefrost, and the lighthouse island at its far end.
- The sea freezes at night and is water again by day. It is the low tide rule with `frozenSea`: the ice waits at
  dawn, also after saving and loading, for as long as breaking up would strand the player. By day the island can
  still be left on foot, because the ice stays until the player is ashore.
- Three stretches: plain ice, a band of smooth ice (five slides from shore to shore, `tests/ice.test.ts`), plain ice again.
  Four snowy islets keep their trainers and finds above water.
- The island: the tower, the keeper's garden with a swing that is much too low, a row of keepers' stones with the last
  name rubbed out, and a camp that heals.
- Wild Glims (level 37 to 41, all known families) change with the hour; Figurehaunt is the rare one, at night.
- Trainers: Sten, Liv, Marit & Jonas (doubles), Olaug and Frode.
- Side quest: **The Way Lights**. Jonas asks for three old marker lamps on the ice to be lit. Reward: 5 Hot Cocoa.
- Secrets: a gap in the bushes north-east of the tower, one in the south-west, and something in the snow of the north beach.
- Music: "The Long Way Over", and "Hard as a Plate" at night.

**The Unlit Lighthouse** — final dungeon, climbing floors of memory: each floor is a remembered room of Orlo's life.
Three floors ✅ (`src/data/maps/lighthouse.ts`) and the lamp room above them ✅ (`src/data/maps/theCrown.ts`). No wild Glims live here.
- Every floor works the same way: a puzzle, then a Hush battle beside a grey lantern, then a memory, and the mist on the
  stairs clears. A stove on every floor heals. One Starglass Lantern lies on each; there are only these three.
- **The Summer Kitchen** ✅: the floor is the sea, and some rugs are crocodiles. Lise's echo shows the way over them, and shows it
  again at the chalk footprints. A wrong rug puts the player back on the shore.
- **The Long Winter** ✅: eight mirrors carry the winter sun to the glass star by Lise's bed. Each mirror leans one way or the
  other. The beam is worked out in `src/engine/beam.ts`; it can take one way only, and two mirrors are not needed.
- **The Last Night** ✅: young Orlo puts out five lamps. They only come back in the opposite order, and a mistake puts them all
  out. The keeper's log shows the memory again.
- `tests/lighthouse.test.ts` proves that every puzzle can be solved, from any mess.
- **The Lamp Room** ✅, the crown: tall windows on the night, five small lamps, and the great lamp with Phaross asleep in it. Once
  it has climbed out, Phaross heals the team whenever the player talks to it.
- Music: "Hundred-Year Dark"; in the lamp room "Goodnight, Little Goose", which is Lise's lullaby lower and slower; in the last
  battle "Five Lamps", the same tune at a run; in the epilogues "The Big Light, Going Round", the tune at last in a major key.
- After the story ✅ Phaross turns in the great lamp, and a pale echo of Lise sits by the window. She shows either epilogue as often as
  the player likes. Nothing changes by watching. At night two beams sweep over the island and Wickham.

---

### Travel map and Waylamps ✅

- **Map** in the main menu: a drawn map with a marker for every place found, the player, and
  where the followed quest leads. Places not found yet are under clouds.
- **Waylamps:** one in every town (Wickham, Cindermouth, the Drowned Market, Galehook and
  Palefrost). A lamp is dark until it is touched, then lit for good. Touching a lit one opens
  the map.
- **Travelling** to a lit Waylamp is free, takes no in-game time and works from any outdoor
  place. Not from indoors, battles or story scenes. Wild areas have a marker but no lamp.
- A town has to be reached on foot, by ferry or by lift first, so travelling never skips the story.
- Saves from before the map are filled in once, from what they show the player has reached;
  the towns among those start lit. Rules: `src/engine/travel.ts`, places: `src/data/places.ts`.
  A new outdoor map needs a place there, and each quest step names its place (`at`).

### Walking together ✅

- The first Glim in the team that can fight walks one step behind the player, outdoors and indoors.
  If it faints, or the order changes, the next one takes its place.
- Whoever stands further south is drawn in front, so walking north the Glim overlaps the player.
- It takes up no room. The player walks through it and they change places; anybody else who needs its
  tile gets it, and it comes back at the next step. It waits out wind lanes, slick ice, open sky and
  scenes that move people about.
- Turn to it (a quick tap) and press Z: it answers in one line that fits its map behavior and how much it
  trusts the player, or says it is worn out below 30% HP. This never raises friendship, so there is
  nothing to grind. Wild Glims and trainers take no notice of it.
- Options > Glim walks with you turns it off.
- Lines: `src/data/companion.ts`. Rules: `src/engine/companion.ts`. On the map: `src/game/companion.ts`.

### Rebattles ✅

- **Rebattle** in the main menu lists every trainer and Warden beaten so far, by area, with the
  Glims and levels they would bring now. It works from anywhere, indoors too. Story battles that
  go on after a loss are listed once the story has passed them.
- It is **practice**: no XP, money, friendship or items. The team starts healed, and afterwards
  everything is as it was. Losing costs nothing, and **Give up** replaces Run.
- **Levels:** a trainer's team averages the party's average level, keeping its own small gaps.
  A Warden's strongest matches the player's strongest, and none is more than 2 levels below it.
- Their Glims take the form that fits the new level (level evolutions only). Wardens keep their
  moves; other trainers switch to newer ones once they are 5 levels above their first battle.
- Teams of up to four show big pictures; larger ones show map sprites in rows of three.
- List: `src/data/rematches.ts` (a test checks that no trainer is missing). Rules:
  `src/engine/rematch.ts`.

## 5. Story beats

Main cast:
- **The Player** — new Lamplighter. Chooses a name and one of 4 appearances.
- **Tamsin** — rival. Funny, loud, competitive, secretly scared. Searching for her
  missing older brother **Rowan**. Always picks the starter strong against yours.
- **Keeper Orlo** — mentor. Warm, old, makes terrible tea, avoids questions about
  the past. *Twist: he founded the Hush after losing his daughter Lise, and he put
  out the lighthouse himself.*
- **The Hush** — grey-hooded memory-erasers. Gentle voices. Sincere.
- **Aunt Bree** — the player's aunt. Baker. Teases you.

### Act 1 — The New Lamplighter ✅ (Milestone 1)
1. Intro: the lighthouse, the dark, the Glims (3 boxes).
2. Wake at Aunt Bree's. "Orlo's been pacing since dawn."
3. Lamp House: Orlo gives you a Tin Lantern and three Glims to choose from.
4. Tamsin crashes in, picks the starter strong against yours. **Rival battle 1.**
5. Orlo asks you to check on the Mossback Shrine; its wick has been flickering.
6. Mossback Trail: trainers, wild Glims, the Pell Twins, the hidden glade.
7. At the shrine: two Hush agents are draining it. Tamsin arrives.
   **Tag battle** (you + Tamsin vs 2 Hush agents, 2v2, Tamsin AI-controlled).
8. The Hush leave: "We're only helping it forget." The shrine relights.
   Tamsin mentions Rowan. Glims nearby brighten.
9. Back in Wickham, Orlo goes quiet at the word "Hush". He suggests Cindermouth.
   *Chapter 1 complete.*

### Act 2 — Embers ✅ (Milestone 3)
Cindermouth's forge burns on remembering, and it is cooling because the town stopped
talking about the Cinderfall (an old eruption that took eleven people).
1. The quest starts by itself once Chapter 1 is done (`after` in `quests.ts`), so older
   saves get it too. Brannoc sends you to the old foundry.
2. Two **Hush** agents stand at the unfinished bell. **Battle.** "Ask your Warden who
   invited us. Rowan is waiting." Tamsin overhears.
3. **Tamsin battle 2** at the Great Anvil (her starter has evolved). Win or lose, it goes on.
4. Brannoc admits he asked the Hush to come: his father was one of the eleven. **Warden
   battle**, in doubles. Losing sends you to your last healing spot.
5. He strikes the anvil once for every name and the forge wakes. He mentions that Orlo
   once asked him for "a lamp that makes things go quiet". *Chapter 2 complete.*
6. The fire draws **Dims**, and the quest **First Vigil** begins: three nights by the Great Anvil (section 16). After the
   third, Brannoc hands over the ferry ticket.

Afterwards the townspeople have new lines, and Hollowstag appears in Mossback's glade at
dusk, and Orlo and Brannoc point the way to the ferry.

### Act 3 — Low Tide ✅ (Milestone 3)
The Drowned Market. Warden **Ysolde** runs it like a shop, and rented the Hush a hall
without asking what for.
1. The quest starts by itself once the first Vigil is done, or for anyone who already has the ferry ticket (`orWith` in
   `quests.ts`), as older saves do. Ysolde asks who is talking to the
   sailors' families in the old market hall.
2. The hall, in the Sunken Streets: two **Hush** agents offer to make Maren stop waiting for
   her lost brother. **Battle.** She does not sign.
3. On the wreck: a striped scarf that Tamsin knitted for Rowan, with a note in his own hand:
   "Do not come back for this. You will only remember." Tamsin keeps it.
4. Ysolde trades what she knows for a **Warden battle** (doubles). Rowan sailed north, one
   way, and had to look up his own name. The fare was paid from Wickham, in old silver with
   a keeper's lamp on it (that is Orlo). *Chapter 3 complete.*

Afterwards Maren teaches Lark the words of an old song, and Orlo does not like being asked
about silver.

### Act 4 — The Wind ✅ (Milestone 4)
Rowan went north, and the only way is over Galehook. Warden **Kestra** has not flown since a
bad fall three weeks ago, and sits by the silent summit bell every day.
1. The quest starts by itself once Act 3 is done. Linnet, the bell-ringer, sends you up the
   cliffs. (Climbing there first also works.)
2. At the bell two **Hush** agents offer to take Kestra's memory of the fall. **Doubles battle.**
   A kind letter sent them, with "a little lamp pressed into the wax" (that is Orlo).
3. Unhook the Hush's grey lantern from the bell and ring it. The wild wind in the pass lies down;
   the small winds in the lanes keep blowing. Tamsin hears it and jumps into the wind.
4. **Tamsin battle 3** (her starter has its last form). Win or lose, it goes on.
5. **Warden battle** (doubles). Losing sends you to your last healing spot. Kestra tells how Rowan
   lied to the other agents so they would let her be, then jumps, and flies. *Chapter 4 complete.*

Afterwards Kestra is by the kite pole (at her door after dark), the village and Orlo have new
lines, and three weeks of snow fill the pass until the player knocks and Hale digs through.

### Act 5 — The Snow ✅ (Milestone 4)
In Palefrost everything has a name tag, because people forget. Warden **Edda** is forgetting too,
and has written to the Hush.
1. The quest starts by itself once Act 4 is done. Tamsin is asking around by the Almanac House,
   which is open. Edda's book says she has gone to meet "the quiet people" at the last door.
2. Edda waits there, in the Echo-Rooms. The three echoes must be free first, so **The Fourth Note**
   becomes part of the way. (Going there without reading the book also works.)
3. Two **Hush** agents make their offer, and Tamsin slides in over the ice. **Tag battle** with her;
   win or lose, it goes on. **Rowan** stops his own agents: "That is not a yes." He does not know
   his sister, but he hums the next line of the goose song, and leaves. No battle with him.
4. Edda wants to hear how the tune ends, and opens the door. In **the Last Echo** a young keeper
   sings a child to sleep and leaves a very small lantern burning. Its tag says "Lise", like the one
   in the Lamp House. He is not named, and only the player can connect the two.
5. **Warden battle** (doubles) by the statue in Palefrost. Losing sends you to your last healing spot.
   Afterwards Edda remembers the first person who asked to forget: a lighthouse keeper with a very
   small lantern. *Chapter 5 complete.*

Afterwards Edda is by the statue (at home after dark), Tamsin practises by the fire at the inn, and
Birk and Orlo have new lines. Orlo's full confession waits for Act 6. Script: `src/data/maps/theSnow.ts`.

### Act 6 — The Light ✅ (Milestone 5)
In order (`src/data/maps/theLight.ts`):
1. ✅ Quest **The Light** starts by itself once Act 5 is done, in older saves too. The Lamp House is empty. The hearth
   burns, Lise's photo stands upright, and a letter says Orlo has gone back to put something right. Healing and the
   Vault work without him, and Aunt Bree worries.
2. ✅ Birk let an old man with a very small lantern over the sea road. He takes the rope down for the player.
3. ✅ Over the ice at night to the lighthouse door. Rowan keeps it for Orlo, politely, and bars it from the inside. He
   hums three lines of the goose song; the fourth does not come.

4. ✅ Tamsin, at the inn in Palefrost, knows all four lines and goes ahead. She sings the song at the door, flat on "spoon".
   Rowan finishes it from inside, forgets the bar, and wanders back up. She stays at the door, so that nobody leaves
   without a hug. Saves from before the tower was built go on from here.
5. ✅ Three floors of memory: Orlo and Lise, Lise's illness, and the night Orlo put out the light so no one would have
   to miss her. The Hush agents came to him by their own choice, and each says what they wanted to forget.
6. ✅ Rowan sits on the stairs under the lamp room. The last line hurts, and he would like to keep it. He needs more time.
7. ✅ He still will not move: he promised Orlo, and it is the only promise he remembers making. Tamsin comes up from the door,
   past the three rooms. He does not know what to say to her, but he knows how to battle (`src/data/maps/theStairs.ts`).
8. ✅ **Warden battle** (doubles). Losing sends you to your last healing spot, and the talk before it is not repeated. Afterwards he
   remembers the dropped stitch, and Tamsin has a year of Sundays to shout about. They sit by the stove. Bree, Kestra,
   Ysolde and Edda hear of it.
9. ✅ The hatch above the stairs is held shut. The player knocks, and Orlo opens it himself: he was never any good at keeping people out.
10. ✅ He tells it all: Phaross is the light, and the lamp is only where it sleeps. It shone in at Lise's window every night, and went on
    shining on an empty bed, so he put it out. "I only wanted it to stop hurting." By morning it will go out for good. Phaross climbs
    out of the lamp and stands beside the player.
11. ✅ **The last battle** (section 15). After a loss the team is healed on the spot and Orlo says that they can stop; talking to him
    again skips the story. After a win he puts his lantern down. The light can be lit again, but first he wants to tell Lise goodnight.

12. ✅ **The ending.** Orlo explains both ways to light the lamp, and that neither is wrong. "Not yet" is always possible, and the
    choice is asked once more. It lasts, and is saved before the epilogue, so closing the game halfway loses nothing.
13. ✅ The view travels through five short scenes in places the player knows, then a last card with the player's team. *Chapter 6 complete.*
    Free play begins the next morning in Wickham, and the level cap is gone.

**Ending choice** ✅ (`src/data/maps/theEnding.ts`):
- **Relight fully** — every memory returns, painful ones too. Epilogue: the town
  grieves together at the harbor; Orlo tells everyone about Lise; Glims return
  in bright swarms; Tamsin and Rowan argue happily on a dock.
- **Let people choose** — the light becomes a lantern of chosen memories; people
  may set some down. Epilogue: a quieter, gentler world; some Glims become
  guardian lights; Orlo chooses to keep Lise; Rowan keeps his too, and that is
  the point.

**Afterwards** ✅ Orlo is home in the Lamp House, and Rowan and Tamsin are on the Wickham dock. They, Aunt Bree and the other four Wardens
have lines for each ending; other villagers keep theirs. Small lanterns hang in Palefrost if people may choose. The title screen
shows the lit lighthouse once any save has finished the story. Orlo can be battled again from the Rebattle list.

The epilogues are lists of commands that only show things (a test checks it). `watch` plays one with the player, the clock display and wild
Glims hidden, and puts the clock and every flag back afterwards.

### After the story ✅ (Milestone 5)

Everything here is optional and opens once the story has ended, in either way.
- **Phaross** (`theCrown.ts`): touch the great lamp and ask it to come along. It battles at level 50, and is bonded with like any wild Glim.
  A flame stays in the lamp, so the lighthouse stays lit.
- **The Deepest Tide** (`lowWell.ts`), a quest that starts by itself. Diver Corvin hears crying under Low Street. At low tide a stair there
  leads to the Low Well, the oldest square of the drowned city. Three things people lost lie there (a key, a school bell, a pie tin). Laid
  on the rim, in any order found, they call Mournwell, level 52. Corvin and Ysolde have a line about it afterwards.
- Both always come back: after a win, a loss or an escape they can be asked again at once, and a loss heals the team on the spot. The
  `legend` command does this. There is only one of each, so they cannot be released.
- **Tamsin's last battle**, on the Wickham dock: one against one, six Glims at 45 with her starter at 48. A loss costs nothing. The first
  win pays 8000, then she is on the Rebattle list.
- **Stronger wild Glims:** level 46 to 55 on the Sea Road (`later` on a spawn rule), and 45 to 55 in the Sunken Streets at night, never more
  than one above the player's best. They give twice the XP (`GROWN_XP`, also in the Low Well). In the streets,
  evolved ones come up. The journal pages stay as they were. Riggle stays small there, because it only lives by night.
- Songs: "There Is Only One" for both legendary battles, "What the Water Kept" in the Low Well.

---

## 6. The five Wardens

Every Warden battle is a double battle (the user's decision). With one Glim that can fight, the
Warden asks you to come back with two.

| Warden | Area | Personality | Story role | Strategy (beyond one type) |
|---|---|---|---|---|
| **Brannoc** | Cindermouth | gruff smith, proud, soft spot for apprentices | knew Orlo; first hint about the Hush's founder | **Doubles.** ✅ *Fire and bellows*, four Glims: Samovarr leaves Ember Echoes and heals both with High Tea, Bellowtoad answers with Bellows Blast for *Firewhirl*. Buzzbat's Volt moves keep Tide teams honest; Cocoil, last, rings Bell Toll over both foes. |
| **Ysolde** | Drowned Market | charming merchant queen, haggles mid-battle | funds the ferry; trades info about Rowan | **Doubles.** Tide setter + Volt reactor for repeated *Surge*; Beckon to protect her reactor. |
| **Kestra** | Galehook | daredevil, laughs into storms | lost her nerve after a fall; regains it | **Doubles.** ✅ Opens with Gust Lane (Gustrel, and later Bellwether, renew it). Bellowtoad and Samovarr leave Ember Echoes that the Gale moves turn into *Firewhirl* on both foes. Scarfox pins one foe down with Pincer, Hollowstag heals its partner. Six Glims, all from her cliffs. |
| **Edda** | Palefrost | elderly, kind, forgetting | sympathises with the Hush; gives the twist clue | **Doubles.** ✅ *Lockdown*, six Glims: Sleep (Spore Puff, Snowed In) and Daze, Frost and Shade in turn for *Hollow* to drain Stamina, then Yarnulf's Cold Snap on whoever rests. Globe Shake and Long Lament hit both foes, and Cargolem holds off Ember teams. |
| **Rowan** | Lighthouse | Tamsin's brother; tired, earnest | Hush lieutenant; redeemed | **Doubles.** Echo stealing ✅: reacts to the Echoes your side leaves, goes after whoever leaves them, and sings over the ones you could use with Echo Call. He says so once each. |

---

## 7. Types & Echo

Strong hits ×1.5, resisted ×0.67. A type resists itself and the types it is strong
against. Plain is neutral to everything and is not strong against anything.

| Attacker | Strong vs |
|---|---|
| Ember | Grove, Frost |
| Tide | Ember, Stone |
| Grove | Tide, Stone |
| Stone | Volt, Ember |
| Volt | Tide, Gale |
| Gale | Grove, Shade |
| Frost | Gale, Shade |
| Shade | Volt, Frost |

Dual types multiply. STAB (same-type) ×1.25.

**Frost vs Shade:** the brief lists each as strong against the other. Taken
literally with the resist rule they would cancel out, so strength wins: Frost and
Shade hit each other for ×1.5 (a mutual weakness — the cold and the dark fear
each other).

### Echo
- A damaging move of any type except Plain leaves an **Echo** of its type on the
  field. It lasts until the end of the *next* turn.
- If the next damaging move's type forms a **reaction** with the Echo, the
  reaction fires and the Echo is consumed. Otherwise the new move's type
  overwrites the Echo.
- Echo is shared by the whole field. In doubles your partner can set you up, and
  the enemy can steal a reaction you planned.
- The battle HUD shows the active Echo, which always ends with the turn being chosen; the move menu previews
  any reaction, including from moves your partner has already queued earlier in
  the turn order.

### The 10 reactions (order-independent pairs)

| Pair | Reaction | Effect |
|---|---|---|
| Tide + Volt | **Surge** | ×1.5 power; in doubles, 25% splash to the other foe |
| Ember + Frost | **Steam Mist** | Mist on the target's side for 3 turns: their accuracy ×0.75 |
| Ember + Gale | **Firewhirl** | Move hits every foe at full power (+30% in singles) |
| Ember + Grove | **Kindle** | ×1.2 power and 60% Burn |
| Tide + Frost | **Rime** | Target is Chilled |
| Grove + Tide | **Bloom** | Reactor and its ally heal 12% max HP |
| Stone + Gale | **Sandblast** | ×1.2 power, target Defense −1 |
| Shade + Volt | **Blackout** | Target is Dazed |
| Stone + Tide | **Mudslide** | All foes Speed −1 |
| Frost + Shade | **Hollow** | Target loses 4 Stamina and Spirit −1 |

---

## 8. Battle rules

- Formats: single (1v1) and double (2v2); team of up to 6.
- Actions: **Fight** (4 moves + Rest), **Swap**, **Item**, **Bond**, **Run**.
- Stats: HP, Attack, Defense, Magic, Spirit, Speed. Physical moves use Atk/Def,
  magic moves use Mag/Spi. Max HP ends in `+ level + 14` (a high floor, so level
  5 battles last about six turns instead of three). Icons mark each move as
  physical (red burst), magic (purple swirl) or support (grey shield). A Glim's
  Stats page explains every stat and shows its Talent (0–15, set at birth).
- **Stamina**: each move costs 1–5 Stamina. **Rest** restores 50% of max
  Stamina (always available, so you can never get stuck). Stamina refills after
  battle. Max Stamina = 8 + level/4.
- Turn order: Run → Swaps → Items/Bond → moves by priority → Speed (ties random).
- Damage: `((2L/5+2) · Power · A/D / 50 + 2) · STAB · type · random(0.9–1) · crit(1.5, 1/24) · spread(0.75) · reaction · burn(0.75 phys)`.
- Multi-target moves deal 75% to each target.
- If a single target faints before a move lands, the move redirects to the other foe.
- Doubles: choose both actions first, then resolve. Go back to change the first.
- Bonding only when exactly one wild Glim remains.
- Statuses (none locks a Glim out for more than 2 turns):

| Status | Effect | Duration |
|---|---|---|
| Burn | 1/16 HP per turn, physical damage ×0.75 | 4 turns |
| Poison | 1/10 HP per turn | 4 turns |
| Chill | Speed ×0.5, moves cost +1 Stamina | 3 turns |
| Daze | 33% chance to stumble (lose the turn, 1/12 HP) | 2 turns |
| Sleep | Cannot act; wakes after 1–2 turns, then immune to Sleep for 2 turns | ≤2 turns |

A Glim has one status at a time. Ember Glims cannot be Burned and Frost Glims cannot be Chilled.
The numbers and the words shown in the game share one table, `src/data/statuses.ts`.

All statuses clear at the end of battle, so Clear Tea can only be used in battle.

**Resting is a risk ✅:** *Cold Snap* (Frost, power 60) hits ×1.75 while its target has rested
and not acted since. A slower attacker catches the rest in the same turn, a faster
one at the start of the next.

### What the battle screen tells you ✅
- **HUD boxes**: name, level, HP, Stamina, types, stat changes and status. While you choose, the
  status, mist and tailwind also show their turns left (not Sleep: its length is a surprise).
- **Moves**: the exact multiplier against each foe, in the order they stand (×2.25 to ×0.45). A
  reaction takes that place in gold and the numbers move to the panel on the right. Moves and
  reactions that surely cause a status say in short what it does.
- **I** opens four pages, then returns to the same choice: the field (weaknesses, statuses, stat
  changes as multipliers, Echo, mist and tailwind), status effects, the type chart and Echo
  reactions. The last three are the journal's own pages (`src/game/infoPages.ts`). "Team" opens
  the field page too.

### Choosing a Glim
Swapping and using an item in battle, and Glims > Move to..., share one list (`src/game/glimList.ts`): each Glim's
map sprite, types, level and HP, with its status in battle and who is fighting or fainted.

### Learning moves
Team > a Glim > **Learn moves**, always available, free, on every difficulty. It lists
everything the Glim (or a form it evolved from) can learn; moves at or below its
level can be learned or relearned any time outside battle, later ones show their level.

### Bonding
`chance = (1 − ⅔·hp/maxHp) · rate/255 · lantern · status · timing · difficulty`,
clamped to 1–100%. Status: Sleep ×2, others ×1.5. Timing input: a shrinking ring;
press Z when it meets the lantern. Perfect ×1.25, Good ×1.1, Miss ×1.0.
Lanterns: Tin ×1.0, Brass ×1.5, Silver ×2.0 (Lenna, 1000), Starglass ×3.5 (three, in the lighthouse).
Tin Lanterns are endless on Story and Normal (shown as ∞) and counted on Hard.

### Enemy AI
- **Wild**: loose — 60% random usable move, 40% best guess.
- **Trainer**: scores moves by expected damage with type matchups, KO chances,
  reactions; focus-fires in doubles; never uses "everyone" moves that would hurt
  its ally more than they help; protects a low-HP partner (Shelter / Beckon /
  heals).
- **Warden**: everything above, plus switches out of bad matchups and sets up
  Echo reactions deliberately (setter acts first, reactor second).
  In doubles a Warden also leaves an Echo for a faster partner to use next turn, uses Beckon
  to cover a hurt partner that is about to react, and never calls one bench Glim twice.

### Doubles-designed content (✅)
Moves (14): Shelter, Beckon, Pincer, Cheer, Spur, Hearth Glow, Mend Pulse,
Gust Lane, Echo Call, Shield Wall, Tidal Ring, Quake, Ember Spray, Pollen Burst.
Abilities (6): Bulwark, Kindred, Chorus, Decoy, Warmhearth, Rally.

---

## 9. Experience & progression curve

- XP to reach level `n`: `0.8 · n³`.
- XP per defeat: `baseXp · L / 5` (×1.5 for trainers).
- **Shared XP**: participants get 100%, the rest of the team 70%.
- **Catch-up**: ×(1 + 0.2 per level below the foe), max ×2.5. Over-levelled by
  5+: ×0.5.
- Difficulty: Story (enemy damage ×0.7, bonding ×1.25), Normal, Hard (enemy damage
  ×1.15, Tin Lanterns are counted).

### Level cap ✅
Normal and Hard limit how far Glims can grow before a chapter is finished, so a Warden can never
be outlevelled by much. Story has no cap.

| Until | Warden's strongest | Normal | Hard |
|---|---|---|---|
| Chapter 1 is done | none | 15 | 13 |
| Chapter 2 is done | Brannoc, 23 | 25 | 23 |
| Chapter 3 is done | Ysolde, 28 | 30 | 28 |
| Chapter 4 is done | Kestra, 32 | 33 | 32 |
| Chapter 5 is done | Edda, 37 | 38 | 37 |
| Chapter 6 is done | Rowan, 44 | 45 | 44 |

- Normal's 2 spare levels became 1 from Chapter 4 on (agreed in `balance/m4-final-pass`). By then
  whole teams arrive at the cap, and with 2 no line-up for Kestra or Edda met both the Normal and
  the Hard target.
- A Glim at the cap gains no XP, and none is saved up. The rest of the team still gets its
  share, so weaker Glims catch up.
- A Glim at the cap can still evolve: it is checked after every won battle it fought in. If the
  player stops the change, it is not asked again until the journey is loaded.
- After Chapter 6, the end of the story, there is no cap: only level 60 counts.
- Nobody loses a level: Glims above the cap (older saves, or a switch from Story) wait for it.
- Shown in the main menu, on the Glim pages, in battle when reached, and after a chapter ends.
- Steps: `src/data/levelCaps.ts`. A test ties them to the Wardens' levels, so changing a Warden
  means changing the cap. It is worked out from chapter flags; nothing is stored in the save.

| Point | Expected team level |
|---|---|
| Starter | 5 |
| Tamsin 1 | 5 (her Glim 5) |
| Mossback mid | 7–8 |
| Pell Twins | 8–9 (their Glims 8, 9) |
| Hush tag battle | 11–12 (agents 8–9; Tamsin L11 fights beside you) |
| Tamsin 2 | 19-20 (hers 17, 17, 19) |
| Brannoc | 21-22 (his 19, 19, 19, 23) |
| Ysolde | 27-29 (hers 26, 25, 27, 28) |
| Tamsin 3 | 31-33 (hers 31, 31, 31, 32) |
| Kestra | 32-33 (hers 30 to 32) |
| Edda | 37-38 (hers 35 to 37) |
| Rowan / Orlo | 44 / 48 |
| Tamsin 4 | 50 (hers 45, and 48) |
| Post-game | 45–60 |

Starters evolve at 12 and 32, so the first starter evolution lands around
the end of Act 1. Filamite → Cocoil at 9 comes earlier.

---

## 10. Overworld encounters

- No random or invisible encounters. All wild Glims are visible; battles start on
  contact only.
- Each map has spawn tables by **habitat** (fern, forest floor, sand, dock,
  shore, garden, shallows, rock), **time of day** and **story flag**.
- **Day and night:** morning 05–09, day 09–17, evening 17–20, night 20–05. One real
  second is one minute, only while walking around, and time starts with the first
  Glim. The map shows a sun or moon and the time. A spawn rule can name any of the
  four times. Morning brings Snailor pairs and Puffkin, evening Scarfox and Rivetoad,
  night Filamite (Wickham) and Buzzbat (Mossback).
- **Shallows** are walkable water, where ripples may be Riggle or Lampret. After Chapter 1,
  Riggle also visit the shallows on Wickham's beach at night, as a visitor.
- **Resting** at Aunt Bree's bed or the Mossback campfire is free: sleep until 06:00
  or 21:00, heal the team and save.
- Villagers with night plans only change places while out of view.
- 4–8 Glims are kept active near the player. They spawn off-screen, never on the
  player, in doorways, near warps, or on narrow corridor tiles.
- Behaviours (per species): **Curious** (approaches slowly), **Timid** (flees
  when it notices you), **Aggressive** (alert "!" then chases), **Sleepy** (stays
  still until touched), **Hidden** (disguised as a crate/bush, or a shadow/ripple).
- Noticing: sight cone in the facing direction + noise radius. Standing 1 tile,
  walking 3 tiles, running 6 tiles. Sneaking matters.
- Touching a Glim from behind: your side gets ×2 Speed on turn 1. Getting caught
  from behind: the wild side gets it. Sleepy Glims are always "from behind".
- 1 in 500 wild Glims has a rare alternate palette, visible on the map with a
  sparkle and chime.
- After a battle: 2 seconds of safety (player blinks). If you run away, that Glim
  stops chasing. Defeated / bonded Glims vanish; new ones spawn off-screen.
- Wild levels are a roll in the area's range, capped at your strongest Glim +1,
  or −1 while you have only one Glim, so first encounters are fair.
- Glims 6+ levels below your strongest Glim become timid and avoid you.
- **Visitors** (`visitor` on a spawn rule) roam an area without counting toward its journal
  page, so new Glims never reopen a page that was already full. Toadstoic visits
  Mossback at night once the shrine is lit.
- Wild pairs travel together and start a double battle — or a single battle
  against the leader if you only have one usable Glim.

---

## 11. Glim roster (40)

Columns: # · name · type · concept · stage/evolution · habitat & map behaviour.
BST = base stat total. Built so far: 38. Milestone 4 added the last forms of six families, then Gustrel and
Bellwether on the Galehook Cliffs, and the Globbit family in the Snowfields.

### Starter lines (9)
| # | Name | Type | Concept | Evolution | Behaviour |
|---|---|---|---|---|---|
| 1 | **Cindle** ✅ | Ember | wax pup with a lit wick on its head; memory of a birthday candle | → Wickhound at 12 | starter |
| 2 | **Wickhound** ✅ | Ember | lanky hound whose ribcage is a lantern cage; loyal guard | → Hearthorn at 32 | — |
| 3 | **Hearthorn** ✅ | Ember/Stone | great elk with a fireplace-mantel crown of antlers; solemn | final | — |
| 4 | **Corkle** ✅ | Tide | round seal pup with a cork on its head; memory of a message in a bottle | → Dispatter at 12 | starter |
| 5 | **Dispatter** ✅ | Tide | upright otter courier with a kelp satchel; chatty | → Moorwhal at 32 | — |
| 6 | **Moorwhal** ✅ | Tide/Stone | whale carrying a moored jetty on its back; memory of homecoming | final | — |
| 7 | **Pressprig** ✅ | Grove | hedgehog with pressed-leaf quills and a ribbon-bookmark tail; memory of flowers kept in a diary | → Thornquill at 12 | starter |
| 8 | **Thornquill** ✅ | Grove | wiry porcupine-fox with quill-pen thorns; prickly scholar | → Verdantome at 32 | — |
| 9 | **Verdantome** ✅ | Grove/Gale | owl-like tree spirit with open-book leaf wings; wise | final | — |

### Three-stage lines (12)
| # | Name | Type | Concept | Evolution | Habitat · behaviour |
|---|---|---|---|---|---|
| 10 | **Filamite** ✅ | Volt | caterpillar with a glowing bulb filament; porch-light memory | → Cocoil at 9 | Mossback ferns, Wickham lawns at night · Curious |
| 11 | **Cocoil** ✅ | Volt/Stone | copper-coil cocoon that hums; stubborn | → Porchmoth at 22 | Mossback ferns (rare) · Sleepy |
| 12 | **Porchmoth** ✅ | Volt/Gale | great moth carrying a lamp in its legs; dreamy | final | Galehook night · Curious |
| 13 | **Rivetoad** ✅ | Stone | toad studded with rivets, strayed from the forge | → Bellowtoad at 16 | Mossback stream rocks · Aggressive |
| 14 | **Bellowtoad** ✅ | Stone/Ember | toad whose throat is a forge bellows; boastful | → Foundrake at 30 | Cinder Depths, evening and night · Aggressive |
| 15 | **Foundrake** ✅ | Stone/Ember | squat dragon of cooling slag; proud | final | — |
| 16 | **Riggle** ✅ | Shade | ghost jellyfish tangled in ship rope | → Shroudsail at 18 | Wickham/Market water night · Hidden (ripple) |
| 17 | **Shroudsail** ✅ | Shade/Tide | hooded ghost of barnacled sailcloth | → Figurehaunt with Old Compass | Drowned Market wreck · Timid |
| 18 | **Figurehaunt** ✅ | Shade/Tide | ship's figurehead come to mournful life | final | — |
| 19 | **Globbit** ✅ | Frost | rabbit with a snow-globe dome head | → Driftlop at 26 | Palefrost · Curious |
| 20 | **Driftlop** ✅ | Frost/Gale | lop-eared hare that rides snowdrifts | → Aurorabbit when levelled in Palefrost (34+) | Palefrost · Timid |
| 21 | **Aurorabbit** ✅ | Frost/Gale | tall elegant hare with aurora ribbons for ears | final (location) | — |

### Two-stage lines (14)
| # | Name | Type | Concept | Evolution | Habitat · behaviour |
|---|---|---|---|---|---|
| 22 | **Puffkin** ✅ | Grove | tiny mushroom with a puffball cap; memory of a fairy ring | → Toadstoic at 13 | Mossback forest floor · Sleepy |
| 23 | **Toadstoic** ✅ | Grove/Shade | stoic toadstool hermit with a lantern-gill hat | final | Mossback night |
| 24 | **Kitefinch** ✅ | Gale | finch with a ribboned kite tail; memory of a kite-flying day | → Gustrel when levelled at Galehook (18+) | Wickham beach, Mossback clearings, by day · Timid |
| 25 | **Gustrel** ✅ | Gale/Volt | storm kestrel with a kite for a tail | final (location) | Galehook Cliffs · Aggressive |
| 26 | **Snailor** ✅ | Tide | snail whose shell is a sailor's knot | → Conchord with Song Shell | Wickham shore · Curious |
| 27 | **Conchord** ✅ | Tide/Plain | conch that plays sea-shanties | final (item) | Drowned Market |
| 28 | **Scarfox** ✅ | Plain | fox wrapped in a grandmother's knitted scarf | → Yarnulf at friendship 160 | Wickham gardens, Mossback edges, most at dusk · Timid |
| 29 | **Yarnulf** ✅ | Plain/Frost | wolf whose fur unravels into yarn | final (friendship) | Palefrost [M4] |
| 30 | **Teakit** ✅ | Ember | kitten shaped like a teapot; family teatime | → Samovarr with Hearth Coal | Cinder Depths vents, mostly mornings · Curious |
| 31 | **Samovarr** ✅ | Ember/Plain | grand samovar cat that hosts everyone | final (item) | — |
| 32 | **Buzzbat** ✅ | Volt | bat made of telegraph wire and a bell clapper | → Belfright from 20, at night | Mossback at night · Aggressive |
| 33 | **Belfright** ✅ | Volt/Shade | belfry ghoul-bat that rings at midnight | final (time) | Galehook night [M4] |
| 34 | **Mimicrate** ✅ | Stone | shy crab living in a cargo crate | → Cargolem at 24 | Wickham docks · Hidden (crate) |
| 35 | **Cargolem** ✅ | Stone/Tide | golem of stacked cargo and nets | final | Drowned Market |

### Rares (3) & legendaries (2)
| # | Name | Type | Concept | Where |
|---|---|---|---|---|
| 36 | **Hollowstag** ✅ | Grove/Shade | deer whose body is a hollow log full of fireflies | Mossback hidden glade, dusk, after Act 2 · Timid |
| 37 | **Lampret** ✅ | Volt/Tide | lamprey of drowned lamplight | Drowned Market deep water · Hidden (ripple) |
| 38 | **Bellwether** ✅ | Gale/Plain | cloud-sheep with a storm bell | Galehook summit · Sleepy |
| 39 | **Phaross** ✅ | Ember/Gale | the lighthouse's own light, a winged beacon bird | Lighthouse crown, post-game |
| 40 | **Mournwell** ✅ | Shade/Tide | a well of grief shaped like a drowned whale-moth | The Low Well, post-game |

Evolution trigger mix: level (20 transitions), item (Snailor, Teakit,
Shroudsail), friendship (Scarfox), location (Kitefinch, Driftlop), time of day
(Buzzbat). The journal hints at night and trust before the new form has been met.

---

## 12. Systems checklist

| System | Status |
|---|---|
| Title, 3 save slots, autosave, export/import file | ✅ M1 |
| Reminder to export a copy, after an hour of play since the last one: when saving from the menu and when loading | ✅ Web release |
| `npm run release`: a zip for web hosts, with third-party license notices | ✅ Web release |
| Name entry + 4 appearances | ✅ M1 |
| Tile maps, warps, NPCs, signs, items, script runner | ✅ M1 |
| Visible wild Glims, 5 behaviours, noise, ambush, pairs, rare palette | ✅ M1 |
| Trainer line of sight, doubles trainers, two-trainer spotting | ✅ M1 |
| Battle engine 1v1 / 2v2 / tag, Echo, statuses, AI tiers | ✅ M1 |
| Bonding with timing input | ✅ M1 |
| Shared XP, level-up moves, evolution scene | ✅ M1 |
| Party, Bag, Quests (basic), Save, Options menu | ✅ M1 |
| Day/night: map clock, resting, dawn and dusk spawns, night villagers and music | ✅ M2 |
| Storage Vault: team and Vault on one screen, sorting, type filter, release | ✅ M2 |
| Shops (Nell, Hob) with stock that grows, bag pockets | ✅ M2 |
| Journal: places and times, behavior, evolutions, area pages with gifts | ✅ M2 |
| Quests: follow one, objective on arrival, a night-time side quest | ✅ M2 |
| Options: fullscreen, controls page, clock and screen shake switches, reset | ✅ M2 |
| Rebattles from the menu, scaled to the team | ✅ before M4 |
| Level cap per chapter on Normal and Hard | ✅ before M4 |
| Last forms of six families, evolving at the level cap | ✅ M4 |
| Galehook village, the sky-lift, Summit Salve | ✅ M4 |
| Galehook Cliffs: wind lanes, vanes, the Kite Race | ✅ M4 |
| Act 4: the summit bell, Tamsin 3, Warden Kestra | ✅ M4 |
| Palefrost town, the pass, falling snow, Hot Cocoa | ✅ M4 |
| The Snowfields: sliding on ice, two side quests, the Globbit family | ✅ M4 |
| The Echo-Rooms: memories that show how to solve their rooms | ✅ M4 |
| Act 5: the Hush pair, Rowan, the Last Echo, Warden Edda | ✅ M4 |
| The first Glim walks behind the player | ✅ before M5 |
| All Wardens in doubles, battle info pages, menu number keys, status effects in the journal | ✅ M4 |
| The Vigil: five nights, the Long Watch, forge and rewards; the first three are required after Brannoc | ✅ before M5 |
| The Sea Road: a sea that freezes at night, the lighthouse island, the start of Act 6 | ✅ M5 |
| The lighthouse floors: rugs, mirrors and lamps, the Hush on the stairs, Starglass Lanterns | ✅ M5 |
| Warden Rowan, the Echo thief, and his reunion with Tamsin | ✅ M5 |
| The lamp room, Orlo's story, the last battle beside Phaross | ✅ M5 |
| Both endings, their epilogues, the echo at the crown, the lit lighthouse | ✅ M5 |
| Phaross and Mournwell to bond with, the Low Well, Tamsin's last battle, stronger wild Glims | ✅ M5 |

---

## 13. Art & audio direction

- One shared **48-colour palette** (`src/data/palette.ts`), arranged as ramps.
  Light from the top-left. Selective outlines: each shape is outlined with the
  darkest shade of its own ramp, never pure black.
- Tiles 16×16; characters 16×24 with 4-direction walk cycles; battle sprites
  64×64 with a 2-frame idle; overworld Glims 16–32 px in 4 directions.
- **Detailed 64×64 art**: textured shading and dark outlines for battle
  Glims, plus a battle sprite and a dialogue portrait for people.
  Done: every Glim and every trainer (both people of a pair too), and a portrait for everyone
  who speaks under their own name; the two Hush agents share one. A new character needs a
  portrait, and a battle sprite if they battle. Code: `scripts/art/detail.ts`,
  `scripts/art/glims/detailed*.ts`, `scripts/art/people/` (`portraitKit.ts` has beards, hats
  and other shared parts). People may also use `SKIN_RAMPS`. Trainer pairs name their second
  person in `partner`, so both stand in the battle intro.
- All art is generated by code (`npm run art`) into PNG sheets under
  `public/assets/`. The game only loads PNGs, so any PNG can be replaced.
- `/gallery` shows every asset. Only the dev server has it; builds leave it out.
- Music and SFX are synthesized live with Web Audio (pulse, triangle, noise
  channels); songs are note data in `src/data/music.ts`. A map can have a
  `nightMusic`: Wickham and Mossback play a slower, sparser version after dark.

---

## 14. Decisions made where the brief was open (fun-first)

- **Plain moves leave no Echo** ("Plain has no memory"), so Plain Glims are good
  at *not* disturbing a partner's setup.
- **Rest** is always available (no Stamina soft-locks); it's a real tactical
  choice since Hollow drains Stamina.
- **Statuses clear after battle** to keep exploration snappy.
- **Sleepy Glims** always count as touched from behind.
- **Overflow bonds** go to Orlo's Vault (his desk in the Lamp House). The team and
  the Vault share one screen: store, take, trade or reorder. Stored Glims are healed.
- **Shops** (`src/data/shops.ts`): stock grows with the story and late arrivals are
  marked "New!" until looked at. Nell adds Big Salves once the shrine is lit. Hob adds
  Big Salves after the Pell Twins and Rekindles once the shrine is lit, but no Brass
  Lanterns, so Nell stays worth a visit. Items sell for half price.
- **The Bag** has four pockets: Healing, Battle, Lanterns and Key items.
- **The journal** works out places and times from the maps' spawn rules, so it is never
  out of date. Evolutions are named only once met. Area pages hint at when unmet Glims appear.
- **Area gifts** (`src/data/areas.ts`): bonding with every wild Glim of an area pays once,
  right away (Wickham 2 Brass Lanterns, Mossback 2 Rekindles, Cinder Depths a Hearth Coal,
  Sunken Streets 3 Silver Lanterns, Galehook Cliffs 3 Rekindles, Snowfields 3 Hot Cocoa, the Sea Road 5 Rekindles). Evolved Glims count too.
  Older saves with a full page get theirs on loading.
- **Evolution items** are key items: shops sell you one at a time, and stopping the
  evolution keeps the item.
- **Following a quest** picks what shows in the menu and on arriving in an area. With
  none picked, or once it is done, the first open quest is followed (main story first).
- **Options** belong to the browser, not to a journey; only difficulty is saved with the
  journey, so "Reset to defaults" leaves it alone. Fullscreen is never remembered, since
  browsers only allow it after a key press. Where the browser lets us, tapping Esc still
  works as a menu key in fullscreen and holding it leaves.
- **Releasing** a Glim is final and asks first. The starter (and its evolutions)
  never leaves, and the team always keeps a Glim that can battle.
- **Frost and Shade** are strong against each other; strength beats resistance.
- **Tamsin's first Glim** knows only Plain moves, so the tutorial fight is never
  decided by types. Losing it continues the story.
- **Tag battle** with Tamsin as the Act 1 climax demonstrates AI allies early.

---

## 15. Testing

- `npm test`: rules (damage, types, capture, XP, evolution, saves) and data
  references (every move, item, map, script and sprite id must exist).
- `npm run simulate`: about 180,000 battles. Even matrices at levels 9, 16, 24 and 34 (evolved),
  then whole journeys through Acts 1 to 5, over the Sea Road, up the lighthouse and on to Tamsin's last battle for each starter, difficulty and skill level. Fails
  on engine errors or stalemates. Parts 1 to 5 can run side by side (`npm run simulate -- 2`).
- `tests/fixtures/`: real saves from the end of Milestone 2 and of Chapters 2, 3, 4 and 5, from the barred lighthouse door, from Rowan on the stairs, from under the hatch, from after the last battle, and from after the story. They must
  always load and be able to continue.
- `npm run playtest` (needs `npm run dev` and Microsoft Edge): a bot plays the
  chapter with real key presses, takes screenshots and fails on console errors.
- `npm run simulate:vigil`: a night of the Vigil, many times over (section 16).
- `npm run check` runs the tests and both simulators side by side. `npm run playtest:all` starts its own server and
  plays all parts, up to 4 at a time depending on free memory. With `--fast` the game's clock runs at 3x,
  and a part that fails is tried again at normal speed.

**Simulated players.** The careful one picks good moves in Learn moves after every battle;
the careless one accepts every new move and drops the oldest. Neither uses items. (Until the
end of Milestone 3 they never learned a fifth move, so older win rates were too low.)

Warden targets: about 70% on Normal (careful), over 90% on Story (careless), about 45% on
Hard (careful). From 400 journeys per starter, all four after `balance/late-trainers`;
Rowan and Orlo from 300 per starter, after `balance/m5-final-pass`:

| | Normal, careful | Normal, careless | Story, careless | Hard, careful |
|---|---|---|---|---|
| Brannoc | 69% | 42% | 95% | 47% |
| Ysolde | 75% | 40% | 95% | 46% |
| Kestra | 74% | 43% | 100% | 41% |
| Edda | 78% | 26% | 100% | 38% |
| Rowan | 79% | 33% | 100% | 41% |
| Orlo | 61% | 27% | 98% | 37% |

Kestra, Edda and Rowan sit a little above the Normal target and below the Hard one, on purpose: teams of
five or six at the cap make the gap between Normal and Hard wider than the 25 points aimed for, so
both miss by a few points instead of one by many. Battles take 8 to 12 turns.
The Wardens' own reactions per battle: Brannoc 0.5 Firewhirls and 0.7 Sandblasts, Ysolde 1.3
Surges, Kestra 1.0 Firewhirls, Edda 1.4 Hollows, Rowan 2 stolen Echoes
and 1 Echo sung over. Tests keep these up.

Rowan's tactic is `tactic: 'echoThief'` on the trainer, so the engine does not know him by name. Singing costs him turns: with it he
is beaten a little more often than without. That is accepted, because it can be seen and played around.

**The last battle.** Two rules on the trainers, so the engine names nobody. `lamps` on Orlo: five lamps burn, every second turn one goes
out, and each dark one takes 15% off the damage of the player's side (12% on Story, `storyLoss`); an Echo reaction by that side lights one again. The lamps and the loss
stand at the top of the screen and on the first info page. `wakes` on Phaross: it begins dim with gentle moves, and when three foes are left it
gets half its HP back, all its stamina and its real moves. A fallen Phaross gets up again at that point, but only that once.
While it is down, the player sends another Glim in its place (the user's decision: never two against one while there is somebody on the
bench); the stand-in steps back when Phaross gets up, and may return if it falls again. Phaross is sturdy rather than strong, so that it
falls before waking in about 17% of battles on Normal (careful); it was 58%. All of Orlo's Glims are level 48 and Phaross is 45.
The user chose this as the hardest battle of the game: 60 to 65% on Normal and 35 to 40% on Hard. The losses of the lamps add up, so five
dark ones must never come near 100%: at 20% each the numbers looked right, but the player could do nothing at all in the dark.

**Tamsin's last battle** (team at level 50): 70% on Normal (careful), 16% careless, 98% on Story, 50% on Hard. With all six at 50 it was 14% on Normal.
From level 45 it takes about 10 to 12 wild battles on the grown Sea Road to get there, and about 37 more to level 60. The simulator plays them.

**Bonding with the two legendaries:** one throw at a weak, sleeping one works about 30% of the time with a Silver Lantern and about half the time
with a Starglass one (`catchRate` 18; it was 12, which the user found too hard).

The level cap came later. Side by side (100 journeys per starter) it changes nothing on Normal
and moves Ysolde on Hard from 51% to 49%, so it only holds back teams that train far ahead.

By starter (Normal, careful; Cindle / Corkle / Pressprig): Brannoc 63 / 78 / 67%, Ysolde
70 / 67 / 87%, Kestra 80 / 74 / 68%, Edda 80 / 77 / 77%. The second Glim matters most: an Ember one
beside the lead hurts Pressprig, a Stone one hurts Cindle, a Plain one is fair to all.
Players who skip every optional trainer win about 32% against Ysolde, so those trainers are the way
to prepare.

Other battles up to Act 2 (Normal, careful / careless): Tamsin 1 73% / 70%, first wild alone 92% / 88%,
Hush finale 97% / 83%, Cinder Depths trainers 97-100% / 88-95%, Hush agent (Act 2) 93% / 73%,
Tamsin 2 98% / 90%.

**Late trainers.** From Act 3 on an ordinary trainer is meant to be won 85 to 90% of the time on Normal
(careful), so that they can hurt without rivalling a Warden (agreed in `balance/late-trainers`; it was
99-100% before). They never outrank the Warden of their chapter.

| | Normal, careful | Normal, careless | Story, careless | Hard, careful |
|---|---|---|---|---|
| Sunken Streets trainers | 83-91% | 46-66% | 97-99% | 62-82% |
| Hush agent (Act 3) | 92% | 64% | 99% | 81% |
| Galehook Cliffs trainers | 86-91% | 34-48% | 99-100% | 42-57% |
| Hush pair (Act 4) | 90% | 52% | 100% | 61% |
| Tamsin 3 | 90% | 54% | 100% | 63% |
| Snowfields trainers | 90-93% | 27-65% | 100% | 56-76% |
| Hush pair (Act 5) | 91% | 65% | 100% | 72% |
| Sea Road trainers | 85-94% | 19-70% | 99-100% | 54-73% |
| Lighthouse Hush agents | 82-89% | 35-40% | 100% | 55-61% |

Toadstoic is kept out of late single battles: with it Sedge took 25 turns. Frode and Nettie have the longest now (22 and 21).
On Hard Tamsin 1 is won 20% of the time, but losing to her is allowed.

Even matrix: at level 9, 24% (Puffkin, which evolves at 13) to 58% (Teakit), leaving out
Lampret and Hollowstag, which are only met from level 18. At level 24, 34% (Dispatter)
to 64% (Yarnulf, Belfright). At level 34 the new forms win 49% (Moorwhal) to 68% (Verdantome).
Gustrel, which Kitefinch becomes at Galehook, wins about 60% at both levels. Bellwether wins 53%
at 24 and 37% at 34.
Aurorabbit wins 72% at 34, just above Foundrake (70%); Globbit wins 21% at 24, two levels before it evolves.

---

## 16. The Vigil ✅ (before Milestone 5)

A tower defense mode with the Glims the player has caught. Agreed with the user: it comes before Milestone 5, and the
first one is required after Warden Brannoc is beaten. Milestone 6 is balance and polish again, as in the brief.

**Built ✅:** the three nights the story asks for, two more, the endless Long Watch, choosing who comes along, Brannoc's forge, the rewards, and
the quest that leads there. For testing, the dev server also has it at `/?vigil`, where it plays with a **copy** of a save, in a
hidden slot of its own (`src/game/vigilDev.ts`). The player's saves never change there. The user played both real time and steps
of 3 seconds, and chose real time.

| Night | New | Slots | Dims |
|---|---|---|---|
| 1. First light | Front and Back Glims, Echo | 4 | slow and simple ones |
| 2. The long wall | Wall, Brazier | 5 | Stone Dims that smash walls, flyers |
| 3. Eleven blows | Bellows, Hearth, the eleven blows | 6 | hidden and aggressive ones, a giant Bellowtoad |
| 4. Two roads | a second way in, from the south | 8 | from the east and the south in turn, a giant |
| 5. The whole town | both ways at the same time | 10 | two giants, one on each road |
| The Long Watch | no dawn | 12 | more and stronger, without an end |

**Story ✅.** Brannoc's forge roars awake, and its light draws **Dims**: memories the Hush drained, now grey Glims that
forgot what they were. Nobody kills a Dim. It is reminded, gets its color back and runs home. Three nights by the Great
Anvil are required, and the ferry ticket comes after the third instead of after Brannoc's defeat. Older saves that already
have the ticket keep it, and the Vigil is optional for them.

- Brannoc asks each time, in the smithy by day and at the anvil after dark. Nights can be held in a row or one at a time.
- After at least one won night the player wakes up in the smithy the next morning, with a rested team. Without a win, place
  and time stay as they were (agreed with the user).
- The first win of the third night leads straight to the ticket. If the game was closed before that, talking to Brannoc
  catches up.
- In scripts: `{ vigil: true }` opens it, and the condition `{ held: '<night>' }` is true once a night was won.

**The Long Watch ✅** opens after the fifth night (`src/engine/vigil/watch.ts`). Groups keep coming, larger, stronger and faster,
and every fifth is a giant. Reminding a giant lights one flame again. It ends when the fire goes out or when the player ends it
with X. Every Dim is one point and a giant five; the best score and its time are saved. It pays 1 Cinder for every 25 points, and no
XP or new Glims. After at least one giant the player wakes up the next morning, as after a win.

**Two ways in ✅.** Nights 4, 5 and the Long Watch use a second field (`cindermouth_two_roads`). The dots show both ways, and E or
S on each card and at the edge of the field tells which one a group takes. These nights use only Glims from Acts 1 and 2.

**A night ✅.** One screen of 30 x 13 tiles. Dims walk to the fire, which has 10 flames; each one that arrives puts out one, a
giant three. Dawn brings back the color of every Dim still there. No flames left: try again, nothing is lost.
Three stars with at most 1 flame lost, two with at most 5. Each night opens when the one before it is won.

**Who comes along ✅.** Up to 7 Glims from the team and the Vault, and up to 12 from the fourth night on, one for each key, each at the Front or the Back. The screen
shows reach, moves and which of tonight's Dims a Glim is strong against, and remembers the last choice, apart for 7 and for 12. Somebody with fewer than
7 Glims gets the rest lent by the people of Cindermouth (`src/data/vigil/lent.ts`).

**Rewards ✅** (`src/engine/vigil/progress.ts`)
- **Cinders:** 2 for every win and 4 for each new star.
- **XP** for the player's own Glims that stood on the field: about one level, never past the level cap. When a night is held
  again, only those below the average level of the Glims that fought get some (40%), so there is nothing to grind.
- **The one that stays:** after the first win of each night, one of up to three Dims that were reminded can join. Kinds the
  player never bonded with are offered first.

**Brannoc's forge ✅** turns Cinders into upgrades that last (`src/data/vigil/upgrades.ts`): structures with 30 and 60% more HP,
towers and Hearths 25 and 50% stronger, 15 and 30 more light to begin with (it was 25 and 50, which alone all but won nights 4 and 5), and an eleventh flame. Everything costs 65. Three stars
on the first three nights give 42 Cinders, and on all five 70.

**Brannoc's light ✅** (`src/engine/vigil/progress.ts`). After two losses of the same night, with no win in between, he offers 50 more light to
begin with. It is a yes or no question and costs nothing: stars, Cinders and XP count as usual (the user's decision). It lasts until that
night is won, and the page before the night mentions it. After a no he asks again after the next loss. Leaving a night early is not a
loss, and the Long Watch has no such help.

**Time ✅** runs by itself. M pauses, orders can be given while paused, Shift makes it twice as fast, and it stands still while
a menu or page is open. The rules move in 20 fixed steps a second.

**Info ✅** (asked for by the user)
- The Z menu shows a card for every choice before it is paid for: what a structure does, its damage, reach and push, or a
  Glim's attacks and how many Dims it holds up. If something cannot go there, the card says why.
- The field shows the plan too: reach as a circle, the way the Dims would take with the new structure as larger teal dots, and
  a line with the name of the reaction between towers that work together. Number keys place at once, without a preview.
- I explains whoever is under the lantern. A Glim: stance, reach, and each move's range and recharge. A Dim: weaknesses, how it
  behaves, and what its Echo reacts with. The rules, structures, reactions and type chart follow on more pages.
- The next three groups of Dims are shown with number, types, main trait and seconds. A green arrow in the tray marks Glims
  that are strong against the next one.
- Before a night: what is new, what can be built and which Dims come. The giant is only hinted at.
- One line of advice the first time something new happens (kept in the save).
- In the morning: stars, who reminded the most Dims, the best reaction, and who put out flames. After a loss, one thing to try.
- Structures always have keys 1 to 4 and Glims 5 to 0 and -, then Q, E, R, T and F, so a key means the same every night.

**Glims ✅**
- Contact decides who fights where. The 24 moves with `contact` are for the **Front**, all other attacks for the **Back**. A Glim
  that knows both can switch.
- Front Glims step out up to 3 tiles from their post and hold Dims up: 1, 2 or 3 of them by map sprite size. Back Glims keep
  their distance, and are the only ones who can stand on a wall, where they reach further and cannot be touched.
- Stats, types, levels and the four moves are the Glim's own, with the damage formula of battles (`src/engine/damage.ts`).
  Stamina cost becomes recharge time, base Speed shortens it, and one battle turn is 3 seconds. Every support move works.
  Abilities do nothing yet.
- Glims below the night's level are raised to it for the night. A fainted one can be placed again after 20 seconds.
- Agreed: only caught Glims can fight, so two of a kind means catching two.

**Echo ✅.** A hit leaves its type on that Dim for 3 seconds, and the next hit can react. All ten reactions work.

**Light and builds ✅.** Light comes slowly, and from every Dim reminded. It pays for placing Glims and for a Wall, a Brazier
(Ember Echo), Bellows (push back, Gale Echo; beside a Brazier they make Firewhirls) and a Hearth (heals Glims around it). Dims walk around a build if that is
short enough, and break through it if not. They crack
below half HP.

**The eleven blows ✅.** Once a night, with B, Brannoc strikes the Great Anvil eleven times. Each blow shoves every Dim half a
tile back and shakes a little of the grey off it.

**Dims ✅** use the map behavior of their species: curious ones go straight for the fire, timid ones avoid Glims, aggressive ones
attack them, sleepy ones nap, hidden ones stay unseen until a Glim or the lantern is near. Gale Dims fly over walls, and
Stone Dims hit them twice as hard. The cursor is the player's **lantern**: Glims in its glow act 20% faster.

**Planned ⬜:** after
Milestone 5 the other towns can get a Vigil, with tides, wind and ice.

**Code:** rules in `src/engine/vigil/`, data in `src/data/vigil/`, screen in `src/game/scenes/Vigil.ts`. `npm run simulate:vigil`
holds every night with three kinds of player, and also with a starter and six lent Glims, with everything forged, and with Brannoc's light.

**How hard it is ✅** (chosen by the user: a kind story, hard extras). Wins from 100 nights each, without upgrades:

| Night | Normal, careless | Story, careless | Normal, careful | Hard, careful |
|---|---|---|---|---|
| 1 | 88% | 98% | 100% | 100% |
| 2 | 81% | 97% | 100% | 100% |
| 3 | 55% | 96% | 100% | 100% |
| 4 | rarely | 59% | 90% | 66% |
| 5 | rarely | 25% | 73% | 52% |

- Doing nothing always loses. Lent Glims do about as well on the first three nights. On nights 4 and 5 a starter with only lent Glims wins
  about 35% on Normal (careful), so those nights ask for a team of one's own.
- Nights 4 and 5 have their own HP for Dims (`dimHp` in `nights.ts`). On Hard it is the same as on Normal there, because Dims also hit harder
  on Hard, and more HP on top made both nights nearly impossible.
- Night 3 on Hard was meant to be about 90%. A careful player still always wins it, but loses about 4 flames, so three stars are rare.
- Brannoc's light lifts a careful player on Hard from 66 to 92% (night 4) and from 52 to 98% (night 5). It hardly helps the careless
  bot, which loses because it puts Glims anywhere, not for want of light.
- The careful bot keeps the Long Watch for about 6 minutes and 200 points.
- The careful bot guards every road, follows hidden Dims with the lantern, and varies its pace and order. Before that it always opened the same
  way, and 10 more light could turn a win into a loss.
