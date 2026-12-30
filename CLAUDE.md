# Pop-Up Moonlit Maze

A reading game: read the clue on a magic map, pick a path through a pop-up-book labyrinth, reach the
center. Built so far: walking a planned maze to its center (`index.html`, `js/`). It has the sight-word
clues, traps, resets, the recorded voice, players and saving, the hill they start from, and the
enchantress's gifts and the cottage they fill, the staircase up to her room (`js/climb.js`), giving up a treasure to stay after a wrong path, the dragon that hatches (`js/dragon.js`), the witch who comes for her wand (`js/witches.js`), the talking cats who come for the fish and the lost crown (`js/cat.js`), the book of finished maps and stickers, pictures of them to share, and playing without internet (`sw.js` saves the game, `js/keep.js` the voice, `js/update.js` picks up a new version, only on the start screen), and linking a player with another device (`js/linkpage.js`, `js/linked.js`, `sync/`). Run the checks with `node --test 'test/*.test.js'`. GitHub runs
them on every PR, with zizmor over the workflows (`zizmor --offline .`). Read `DESIGN.md` before starting; it has the build
order.

## Who it's for
Two profiles on shared devices (iPad first):
- **Sight words:** a kindergartner learning to read. This is the first version.
- **Riddles:** a 3rd grader reading at about a 5th grade level. Later, but keep clues separate from
  the maze and the rooms so it only needs a new set of clues.

It must not feel babyish to the older one. Both modes share the same labyrinth, traps and win.

## The rule everything else serves
**The player has to read.** This game doesn't teach reading; it makes sure reading is the only way
through. So:
1. **No hints, ever.** No tap-to-hear, no sounding out, no "try again" on the same clue.
2. **The voice never says a clue word before the choice is locked in.** Spoken instructions are fine.
   The enchantress says one in every room, only once the clue and the paths are up, as the sign that it's their turn.
   Then she's quiet until they pick. Asked for help, she only repeats the rules.
3. **After the choice**, the voice says at once if it was right ("Yes!" / "Uh oh!"). Then, either way, the map reads
   the clue aloud and lights each word only while it's said.
4. **Nothing in the room or on the map gives the answer away.** Every path gets the same size, light,
   motion and sound. No glow, arrow, pointer change or preload difference by path. The right path's
   position is random. Nothing about the answer goes in accessible names or element ids either.
5. **Every clue needs its whole sentence.** Traps share words with the clue (red door / blue door). At
   least one path isn't mentioned at all. Warnings move around, so "pick the last thing named" fails.
6. **A wrong path reforms the labyrinth**: new maze, new clues, back to the start. Spending a treasure
   to stay puts them back before the wrong turn, in the same maze with the same right path. They've heard
   which one it is, so the treasure buys them past that room. That's the one exception to reading.
7. **A clue that was read aloud rests** for a while before it can come up again.
8. **Leaving isn't a way around a clue.** Coming back finds the same one, and a pick counts from the moment it's tapped.

If a feature would let a player get through without reading, don't add it.

## Other rules
- **No timers, and no story to explain.** The goal is "Read the map. Find the center!"
- **One look throughout** (moonlit stone, paper pop-up book). The environment doesn't change by level, except for the tower: each level has its own, with its own room inside, on the hill, at the center and on its maps. After the last level, the infinity tower's looks are mixed anew for every maze (`js/infinity.js`).
- **The map uncovers the maze's real walls only around where they walk, and only from rooms already solved.** The
  room they're choosing in, its paths and everything beyond stay blank. It also marks treasure they found.
- **Achievements, treasure at home, decorations and saved maps are never taken away.**
- **Whole voice clips only, never joined.** Sumgeon's listening test found joined clips choppy.
- **Up and down must be real in the room** (stairs up, a slide down), so "up" isn't taken for the top of the map.
- **Avoid left and right** until the last level: many kindergartners still mix them up, and that isn't reading.
- Respect `prefers-reduced-motion`: cut between rooms instead of gliding.
- The repo is public. No real names or personal details about the players, in code, docs or commits.

## Reuse from the other two games
Same author, same license: [sumgeon](https://github.com/jbtule/sumgeon) and
[sound-box-crosswords](https://github.com/jbtule/sound-box-crosswords). Look at how they work before
writing any of this new. Plain static files and browser ES modules, no build step, like them.

| For | Start from |
| --- | --- |
| Profiles and saving | Sumgeon `js/store.js` (`OWN_KEYS`, `openStore`). Names stay on the device |
| Achievements | Sumgeon `js/achievements.js` (`catalog`, `award`), its cards and 🏆 sheet |
| Voice playback, sprites, offline | Sumgeon `js/speech.js`, `js/ranges.js`, `sw.js`, `scripts/audio/` |
| Highlighting in time with a clip | Sound Box `js/speech.js` (`playClip`'s `cues`) |
| Sync | Sumgeon `js/sync.js`, `js/seal.js`, `js/merge.js`, `sync/` |
| Choosing a gift | Sumgeon `js/shop.js`, for how it works only: the enchantress gives gifts, and nothing is bought |
| Checks, stamping, deploy | Sumgeon `scripts/`, `.github/workflows/ci.yml` |

**Do not copy** Sound Box's *Hear it* and *Break it down*, Sumgeon's hints, or Sound Box's "no lost
progress" goal. Resets are the point here.

## The prototype is the reference for feel
`prototype/index.html` was played and approved: **walking speed, turning, branching rooms, pop-up
walls and paper style. Match them.** Its walking speed is 6.6 units a second, easing in and out. It is
a style test, not the game: rooms are made one at a time with no planned maze, so its map can cross
itself, there's no voice, and its words light up on a fixed timer. Its performance hasn't been measured
on an iPad.

**The start screen** (the hill, cottage and tower) is approved too: `design/hill-*.jpg`, with the drawings as
`.svg`. In the game it should be 3D in the prototype's paper style. So is **the enchantress** and her gift table:
`design/enchantress.jpg` and `.svg`.

## Checks worth having early
- Every clue the game can make has a recording, and uses only its level's words.
- A clue fits exactly one path in its room, or exactly two for a treasure clue.
- Every maze reaches the center, with the right number of choices.
- Over many generated rooms, the right path's position is evenly spread.
