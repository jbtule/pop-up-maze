# Pop-Up Maze

A reading game set in a magical labyrinth built like a pop-up book. A magic map shows a clue in
words; the player reads it and picks a path. Right, and the map inks in the way they walked. Wrong,
and the whole labyrinth folds flat and pops up new.

**Status:** being built. You can read your way through a labyrinth to its center. The voice has to be recorded first (`scripts/audio/build.mjs`), and
treasure can be found but not kept.

| Where | What |
| --- | --- |
| [CLAUDE.md](CLAUDE.md) | The rules to follow when building it |
| [DESIGN.md](DESIGN.md) | The full design, the build order, and what's still open |
| [scripts/](scripts/) | A small server for testing: `node scripts/serve.mjs`. `stamp.mjs` makes the site to publish, which a push to `main` does by itself. `scripts/audio/build.mjs` records the voice; without it the game is silent |
| [design/sounds/](design/sounds/) | The sound effects, beside others to pick from |
| [design/voice/](design/voice/) | A listening test for the recorded voice. Make its clips with `scripts/audio/sample.mjs`, and those for the enchantress's lines (`lines.html`) with `takes.mjs` |
| [prototype/](prototype/) | The walk test: branching rooms, walking the turns, the live map |
| [js/](js/) | The game's code. The maze planner, the clues, the walk, and the map |
| [design/](design/) | A room sketch, sample maps, and the code that made the mazes |

To try the walk test, run `python3 -m http.server 8000` here, then open
http://localhost:8000/prototype/. The game so far is at http://localhost:8000/. Both load three.js and a font from
the web. Adding `?seed=3` to the game gives the same mazes each time and
`?level=3` starts at that level, for testing. `?treasures=5` starts with five treasures known.

## License

Copyright © 2026 James Tuley. Licensed under the
[PolyForm Noncommercial License 1.0.0](LICENSE.md): free to use, change and share for any
noncommercial purpose, including personal use, families, schools and other educational or
charitable organizations. Commercial use needs separate permission.

Third-party parts keep their own licenses:

- [three.js](https://threejs.org/) (MIT) draws the 3D, loaded from jsDelivr by the prototype.
- [Nunito](https://fonts.google.com/specimen/Nunito) (SIL Open Font License 1.1), from Google Fonts.
