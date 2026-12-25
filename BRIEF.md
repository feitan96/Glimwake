# Build a pixel-art monster-taming RPG: "Glimwake" (working title)

You are the lead developer, game designer and pixel artist. Build an original
2D monster-taming RPG that I can play on my desktop browser via localhost.
Pokémon, Coromon and Nexomon are genre references only. All names, creatures,
art, music, maps and dialogue must be original.

## Tech
- TypeScript, Phaser 3 and Vite. Runs with `npm install` and `npm run dev`.
- No backend or paid services. Works offline after installation.
- 480x270 internal resolution, integer scaling, crisp pixels, 60 FPS.
- Keyboard: arrows/WASD move, Z/Enter confirm, X/Esc cancel, Shift run,
  M menu.
- Keep monsters, moves, items, maps, trainers and dialogue in data files,
  separate from the engine. Adding a monster must not need engine changes.
- 3 save slots in localStorage, autosave, and save export/import as a file.

## World
The Sundrel Isles circle a giant lighthouse that went dark 100 years ago.
Creatures called Glims are born from the memories held in places: an old
forge creates fiery Glims, a shipwreck creates ghostly ones.

Areas, in order:
1. Wickham: cozy starter harbor village
2. Mossback Trail: forest route with roaming Glims and hidden paths
3. Cindermouth: forge town built inside a sleeping volcano
4. The Drowned Market: half-flooded city, reached by boat
5. Galehook Cliffs: windy peaks with gust puzzles
6. Palefrost: snowy town whose people are losing their memories
7. The Unlit Lighthouse: final dungeon

Each area needs its own palette, tileset, music, wild Glims, NPCs, secrets
and at least one side quest.

## Story
- The player is a new Lamplighter who bonds with Glims using a lantern.
  Choose a name and one of 4 appearances.
- Rival: Tamsin, funny and competitive, searching for her missing brother.
- Mentor: Keeper Orlo, a warm old man who avoids questions about the past.
- Villains: the Hush, who erase painful memories to end grief. This also
  makes Glims fade away. They sincerely believe they are helping.
- Twist: Orlo founded the Hush after losing his daughter, and he put out
  the lighthouse himself.
- Ending: the player chooses whether to relight the lighthouse fully or let
  people choose which memories to keep. Each choice has its own epilogue.
- Five Wardens act as major bosses. Each has a personality, a story role and
  a battle strategy beyond using a single type.
- Tone: warm, funny and a little melancholy. Keep dialogue short, with at
  most 3 text boxes before the player gets control back.

## Glims (40 total)
- 3 starter lines with 3 stages (9): Ember, Tide, Grove
- 4 more 3-stage lines (12)
- 7 two-stage lines (14)
- 3 single-stage rares and 2 legendaries (5)
- Evolution triggers: mostly level, plus some by item, friendship, location
  or time of day.
- Each needs a name, type(s), concept, base stats, ability, learnset,
  habitat, catch rate, evolution data and a 2-sentence journal entry.
- Design rules: clear silhouette, one memorable feature, and a concept that
  combines a creature with a place or memory. Evolutions must change shape
  and personality, not just size. No recolors as separate species.
- 1 in 500 wild Glims has a rare alternate palette.

## Types
Strong hits deal 1.5x and resisted hits deal 0.67x.
A type resists itself and the types it is strong against.
- Ember > Grove, Frost
- Tide > Ember, Stone
- Grove > Tide, Stone
- Stone > Volt, Ember
- Volt > Tide, Gale
- Gale > Grove, Shade
- Frost > Gale, Shade
- Shade > Volt, Frost
- Plain: neutral to everything

## Turn-based battles
- Single (1v1) and double (2v2) battles, with a team of up to 6. Actions: Fight, Swap, Item, Bond, Run.
- Stats: HP, Attack, Defense, Magic, Spirit, Speed.
- Turn order: swaps and items, then move priority, then Speed.
- 4 equipped moves per Glim. Moves cost Stamina, and Rest restores it.
- Signature mechanic, ECHO: each damaging move leaves its type on the field
  for one turn. The next move can react with it. Example: Tide then Volt
  chains extra damage, and Ember then Frost creates mist that lowers
  accuracy. Design 10 reactions. Show the active Echo and preview any
  reaction in the move menu.
- Statuses: Burn, Poison, Chill, Daze, Sleep. None may lock a player out for
  more than 2 turns.
- Bonding (capture): chance depends on HP, status, species rate and lantern
  quality, followed by a short timing input that gives a small bonus.
- Enemy AI: wild Glims choose loosely, trainers use type matchups, and
  Wardens swap and set up Echo reactions.
- Battle feel: hit flashes, screen shake, smooth HP bars, type-colored
  particles, effectiveness text and a fast-battle option.

## Overworld encounters
- No random or invisible encounters anywhere. Every wild Glim is visible on
  the map, and a battle starts only on contact.
- Glims spawn in suitable habitats across each area, not only in grass.
  Spawns depend on area, time of day and story progress.
- Each species has a map behavior that fits its personality:
  - Curious: approaches the player slowly
  - Timid: flees when it notices the player
  - Aggressive: shows an alert icon, then chases
  - Sleepy: stays still until touched
  - Hidden: disguised as an object or visible only as a shadow or ripple
- Touching a Glim from behind gives the player's side a Speed boost on
  turn 1. Being caught from behind gives that boost to the wild side.
- Walking makes less noise than running, so sneaking up is a real choice.
- Rare alternate palettes are visible on the map, with a sparkle and sound.
- Keep about 4-8 Glims active near the player. Never spawn them on top of the
  player, in doorways or in narrow paths that cannot be avoided.
- After a battle, give 2 seconds of safety. Fleeing Glims stop chasing.
  Defeated or bonded Glims disappear, and new ones spawn off-screen.
- Glims much weaker than the player's team avoid the player.

## Single and double battles
- Support 1v1 and 2v2 in the same battle engine from Milestone 1.
- Doubles happen when:
  - two wild Glims are traveling together on the map
  - two trainers spot the player, or one trainer is a doubles specialist
  - the player teams up with Tamsin or another story ally, who is
    AI-controlled
  - a Warden uses doubles as a strategy (at least 2 of the 5)
- If the player has only one usable Glim, wild pairs become single battles,
  and optional doubles trainers wait until the player has two.
- Choose actions for both Glims first, then resolve them in turn order.
  The player can go back and change the first choice.
- Moves define their target: one enemy, both enemies, ally, self or everyone.
  Moves that hit multiple targets deal 75% damage to each.
- If a target faints before a move lands, redirect it to the other enemy.
- Echo is shared by the whole field, so partners can set up reactions for
  each other, and enemies can steal them. Update the preview as turn order
  and chosen moves change.
- Include at least 12 moves and 6 abilities designed for doubles, such as
  guarding an ally, redirecting attacks or boosting a partner.
- Bonding is available only when one wild Glim remains.
- Enemy AI must coordinate: focus targets, protect its partner and avoid
  hitting its ally.
- The 2v2 layout must keep all 4 Glims, HP bars and statuses readable at
  480x270, with clear target highlighting.

## Other systems
- Party, storage, inventory, shops, healing points, money and trainer
  line-of-sight battles
- Glim journal tracking seen and bonded species
- XP shared with the whole team, so grinding is never required
- Quest log with a clear current objective
- Day/night cycle that affects encounters
- Settings: volume, text speed, battle speed, Story/Normal/Hard difficulty

## Art and audio
- One shared 48-color palette. Light comes from the top left. Use selective
  dark outlines rather than pure black.
- 16x16 tiles, 16x24 characters with 4-direction walk cycles, 64x64 battle sprites with a 2-frame idle, and a small 4-direction overworld sprite for every Glim (16x16 to 32x32, based on its size).
- Create the art in code, export it as PNG sprite sheets and load those, so
  I can replace any PNG later without changing code.
- Make a sprite gallery page at /gallery showing every asset. View it
  yourself and redraw anything muddy, lopsided or hard to recognize.
- Generate original chiptune music and sound effects with Web Audio.

## Build order
Finish, test and show me each milestone, then wait for my feedback.
1. VERTICAL SLICE: Wickham and Mossback Trail, starter choice, 8 Glims roaming the map with at least 3 behaviors, full battle loop with Echo in 1v1 and 2v2, one wild pair, one doubles trainer, bonding, one evolution, the first Tamsin battle, saving. This must be fun and polished before you continue.
2. Core systems: storage, shops, journal, quests, day/night, settings
3. Cindermouth and the Drowned Market, 20 Glims in total, 2 Wardens
4. Galehook and Palefrost, all 40 Glims, 4 Wardens in total
5. Lighthouse, fifth Warden, both endings, legendaries, post-game
6. Balance, bug fixing and polish

## Quality rules
- Before coding, write DESIGN.md with the full Glim list, story beats, map
  connections and progression curve. Keep it updated.
- Write automated tests for damage, type matchups, capture, XP, evolution and
  saving. Validate all data for missing references.
- Simulate at least 1,000 battles per milestone to find overpowered or
  useless Glims, then rebalance them.
- Play each milestone in a real browser. Check for console errors, blocked
  paths and places where the player can get stuck.
- No placeholders, "coming soon" text or dead buttons in a finished milestone.
- If a detail is missing, choose what makes the game more fun and tell me.

Start with DESIGN.md, then build Milestone 1.
