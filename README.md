# Pop-Up Maze

A reading game set in a magical labyrinth built like a pop-up book. A magic map shows a clue in
words; the player reads it and picks a path. Right, and the map inks in the way they walked. Wrong,
and the whole labyrinth folds flat and pops up new.

**Status:** being built; not playable yet. There's a playable walk test for the look and movement.

| Where | What |
| --- | --- |
| [CLAUDE.md](CLAUDE.md) | The rules to follow when building it |
| [DESIGN.md](DESIGN.md) | The full design, the build order, and what's still open |
| [prototype/](prototype/) | The walk test: branching rooms, walking the turns, the live map |
| [js/](js/) | The game's code. So far, the maze planner |
| [design/](design/) | A room sketch, sample maps, and the code that made the mazes |

To try the walk test, run `python3 -m http.server 8000` here, then open
http://localhost:8000/prototype/. It loads three.js and a font from the web.

## License

Copyright © 2026 James Tuley. Licensed under the
[PolyForm Noncommercial License 1.0.0](LICENSE.md): free to use, change and share for any
noncommercial purpose, including personal use, families, schools and other educational or
charitable organizations. Commercial use needs separate permission.

Third-party parts keep their own licenses:

- [three.js](https://threejs.org/) (MIT) draws the 3D, loaded from jsDelivr by the prototype.
- [Nunito](https://fonts.google.com/specimen/Nunito) (SIL Open Font License 1.1), from Google Fonts.
