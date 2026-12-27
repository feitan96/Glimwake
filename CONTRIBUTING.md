# Glimwake conventions

Rules for branches, commits and code. They apply to everyone, including AI assistants.

## 1. Branches

`main` always works: it builds, passes its tests and can be played.
All other work happens on a short-lived branch made from the latest `main`.

**Name:** `<type>/<short-description>`

- Lowercase words joined by hyphens, 2 to 5 words, no names or dates.
- For milestone work, start the description with the milestone: `m2-`, `m3-`.
- One branch, one purpose. Split a milestone into several branches.

| Type | For | Example |
|---|---|---|
| `feat` | something new for the player | `feat/m2-vault-sorting` |
| `fix` | a bug | `fix/enter-key-reopens-menu` |
| `balance` | numbers only: stats, prices, levels, rates | `balance/hush-agent-levels` |
| `art` | sprites, tiles, icons, animation | `art/cindermouth-tileset` |
| `audio` | music and sound effects | `audio/cindermouth-theme` |
| `story` | dialogue, quests, cutscenes | `story/tamsin-harbor-scene` |
| `refactor` | cleaner code, same behavior | `refactor/split-battle-scene` |
| `test` | tests, simulator, playtest bot | `test/save-migration` |
| `docs` | documentation only | `docs/code-conventions` |
| `chore` | tools, dependencies, setup | `chore/update-vite` |

Typical flow:

```
git switch main
git pull
git switch -c feat/m2-vault-sorting
# work, commit, then:
git push -u origin feat/m2-vault-sorting
```

Merge into `main` with a pull request on GitHub, then delete the branch.

## 2. Commit messages

```
<type>(<scope>): <summary>

<why, or anything not obvious from the change>
```

- **Type:** the same list as branches.
- **Scope:** optional; the part of the game: `battle`, `world`, `ui`, `menu`, `input`,
  `save`, `audio`, `quests`, `shop`, `vault`, `journal`, `maps`, `glims`, `moves`, `items`.
- **Summary:** a command ("add", not "added"), lowercase start, no full stop, whole line
  at most 72 characters. Say what changes for the player when there is one.
- **Body:** optional; wrap at 72 characters. Explain why, not a list of files.
- One logical change per commit. Each commit should pass typecheck and tests.
- If old saves would stop loading, add `!` after the type or scope and a
  `BREAKING CHANGE:` line. Avoid this; migrate saves instead.
- No AI attribution: no "Co-Authored-By" or "Generated with" lines.

Good:

```
feat(menu): open the menu with Enter while walking
fix(battle): stop counted lanterns dropping below zero
balance(glims): lower wild levels for a lone starter
```

Bad: `update`, `fixed stuff`, `feat: Added new things.`

## 3. Code

### Where things go

| Folder | Holds | Must not |
|---|---|---|
| `src/data/` | Glims, moves, items, maps, trainers, quests, songs | contain game logic |
| `src/engine/` | pure rules: battle, XP, saving, AI | import Phaser or `src/game/`, or touch the browser |
| `src/game/` | Phaser scenes, menus, input, sound | hold battle or XP formulas |
| `scripts/art/` | code that draws the art | be imported by `src/` at runtime |
| `tests/` | vitest tests for the engine and data | need a browser |

- New content is a data change. The engine never names a specific Glim or map.
- Randomness in the engine goes through `Rng`, so battles can be repeated from a seed.
- Use one shared helper for a rule. For example, `itemCount()` decides how many items the
  player has; never read `bag[id]` directly for display.
- Never edit PNGs in `public/assets/`. Change `scripts/art/`, then run `npm run art`.

### Style

- TypeScript strict mode. Avoid `any`; use a type, or `unknown` and narrow it.
- 2-space indent, single quotes, semicolons, trailing commas in multi-line lists.
- Keep code lines under about 160 characters. One-line data entries may be longer.
- Named exports only. Use `import type` for types.
- Prefer functions and plain objects. Use a class only for something with its own
  lasting state, such as a scene or an actor.
- Use string unions (`'physical' | 'magic' | 'status'`), not enums.
- Return early instead of nesting deeply. Give unexplained numbers a named constant.
- Menus are async functions that read top to bottom: `const i = await ui.menu(...)`.
- Colors come from `src/data/palette.ts`, never typed in directly.

### Names

| Thing | Style | Example |
|---|---|---|
| Variables, functions | camelCase | `learnableMoves` |
| Types, classes | PascalCase | `GlimInstance` |
| Fixed constants and tables | UPPER_SNAKE_CASE | `MAX_LEVEL`, `SPECIES` |
| Files | camelCase | `mapSchema.ts` |
| Phaser scene files | PascalCase | `scenes/Battle.ts` |
| Data ids and flags | snake_case | `tin_lantern`, `got_starter` |

Never rename an id that is already in saves (Glims, moves, items, flags, maps, quests)
without converting old saves.

### Comments and text

- Comment why, not what. Put a one-line `/** ... */` on exported functions whose name does
  not say it all.
- No commented-out code and no `TODO` in finished work.
- Game text is short and plain, at most 3 text boxes in a row, and never "coming soon".

### Player safety

- Old saves must keep loading. New save fields need a default.
- Every menu closes with X. No dead buttons and no place to get stuck.

## 4. Before a change is ready

1. `npm run check` passes (typecheck, tests and simulator). New rules in `src/engine/` have a test.
2. Battle rules or numbers changed: read the win rates that `npm run check` prints.
3. Screens or controls changed: try them in a real browser, look at the result and check
   that the console has no errors. While working, run the affected parts with
   `npm run playtest:all -- --fast <parts>`. Before merging a change to the game or the playtest:
   - run every part: `npm run playtest:all -- --fast`;
   - if timing changed (movement, wind, ice, races, animations), also run the affected parts
     without `--fast`, which is normal speed;
   - at the end of a milestone, run every part once at normal speed: `npm run playtest:all`.
4. `DESIGN.md` matches the game.
