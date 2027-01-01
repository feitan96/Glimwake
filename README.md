# Glimwake

An original pixel-art monster-taming RPG for the desktop browser. It runs offline and needs no account or server.

The Sundrel Isles circle a giant lighthouse that went dark 100 years ago. You are a new Lamplighter: your lantern
lets you bond with **Glims**, creatures born from the memories that places hold.

- 40 Glims, all visible on the map. There are no random encounters.
- Turn-based battles, one against one and two against two.
- **Echo:** every damaging move leaves its type on the field, and the next move can react with it.
- Five Wardens, two endings, and more to find after the story.
- **The Vigil:** nights of real-time defense with the Glims you have caught.
- Story, Normal and Hard difficulty.

## Play

You need [Node.js](https://nodejs.org/) 20.19 or newer, or 22.12 or newer.

```
npm install
npm run dev
```

Then open http://localhost:5173/. After the install, no internet is needed.

There are three save slots, kept in the browser. Saves can be exported to a file and imported again, and the
game offers a copy after each hour of play.

## Controls

| Action | Keys |
|---|---|
| Move | Arrows or WASD |
| Interact, confirm | Z or Space (Enter confirms in menus and dialogue) |
| Cancel, back | X or Esc |
| Run | Hold X or Shift |
| Menu | Enter, M or Esc while walking around |
| Battle info | I |

Options > Controls shows these in the game.

## Development

Built with Phaser 3, Vite and TypeScript.

| Command | What it does |
|---|---|
| `npm run check` | Typecheck, tests and battle simulators |
| `npm run playtest:all -- --fast` | A bot plays the whole game in Microsoft Edge, at 3x speed |
| `npm run art` | Draws all sprites and tiles again from `scripts/art/` |
| `npm run build` | Production build in `dist/`, without the gallery |
| `npm run release` | Builds, then zips it to `release/` for a web host such as itch.io, with the license notices of Phaser and other included code |

All the art can be seen at http://localhost:5173/gallery while the game is running.

- [DESIGN.md](DESIGN.md): how the game works, with the story, maps, Glims and balance. It contains spoilers.
- [CONTRIBUTING.md](CONTRIBUTING.md): rules for branches, commits and code.
- [BRIEF.md](BRIEF.md): the original request. It contains spoilers too.
