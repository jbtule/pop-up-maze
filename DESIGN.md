# Pop-Up Moonlit Maze: design

Marked **(proposed)** where it was suggested but not confirmed. Change those freely if play says so.

## 1. A run
1. A new labyrinth is planned in secret, start to center. The bag is empty.
2. In each room a clue inks itself onto the map. No timer.
3. The player taps a path. The choice is locked.
4. "Yes!" or "Uh oh!" Then the map reads the clue aloud and lights each word. The clue fades out, and the map is empty until the next one fades in.
5. **Right:** walk the passage, around its turns, to the next room. The map inks the way walked.
6. **Wrong, with treasure found in this maze:** the walls start to fold and stop. They can give up one treasure, any
   one, and be back in front of the same paths with the same clue, or start again. The choice is saved, so closing the page
   isn't a way around it.
   **Wrong with none, or starting again:** *SNAP!* It reforms and they're back at the start.
   The walls fold flat, the player floats up until that whole maze is below them, its folded walls faint
   on the stone, and the page turns. They come down on a new one, which is blank until its walls pop up.
7. **The center is the win.** The enchantress lets them choose one gift, and the finished map is saved.

**The enchantress is watching.** She says everything but the clues, from her tower, and is never explained. The map
reads the clues, in its own voice. Her lines (`js/spoken.js`) are short, with a few ways to say each:
- **Their turn:** one in every room, like "What does the map say?", but only once the clue and the paths are up. It's
  the sign to go, so it comes every time. Then she's quiet until they pick.
- **The moment they pick:** "Yes!" or "Uh oh!", before the map reads the clue.
- **A path the clue only says we like** ("We like the cat. Go to the dog."): once the clue has been read, "We like it, but that
  doesn't mean it's the way!" Only ever after the choice.
- **The plain path, when there was treasure too:** once the clue has been read, "That's one way! The treasure was okay, too!", so
  they know it isn't a trick. The treasure is only ever named in the clue, so getting it next time still takes reading.
- **A trap, treasure, and the center.**

**Sounds** (`js/sfx.js`, made in code, no files): a lock opening and notes that climb for a right pick, a thud and
notes that sink for a wrong one, both before she speaks; a bigger chime for treasure; soft footsteps, and a swish down
the slide. Paper flaps and snaps as walls pop up, change or fold flat, and a big sheet for the page turn. All of them come after the choice, or are the same on every path and in every room. All were picked by ear in
`design/sounds/`, which has the others.

**Start:** once the hill is ready, the loading screen shows a **Start** button and waits for a tap, and then the hill pops up. The Home Screen banner is there too. No device lets a
page make a sound before the first tap, so this is what gets the wind blowing from the start.

**The sound of a place:** soft wind on the hill, its gusts coming and going, and a fire that crackles in the cottage (with no steady whoosh, which sounded like wind) and
its treasure places. They go quieter while she talks. There's none in the maze or at the
tower, where they read.

**One sound engine:** her voice plays on the same Web Audio engine as the effects, because Safari looks after one far
better than two, and two is how the effects went silent after leaving the game while the voice carried on. Sumgeon found
this first. If the engine isn't running, a line plays on its own audio element instead, so a clue never goes unread. The
About page has **Test sound**, which plays a chime after trying to bring sound back a different way on each press, since it isn't known what always works, and a line saying how the sound is doing.
iOS can also lose track of how loud the game is meant to be, and then mute every new engine while each one says it's running
(WebKit bug 323104). So while the game is away the engine is paused and the sound's type is switched to another. Back, the type is switched back and the engine goes on, without a tap if iOS allows it, and the first tap makes a new one. Once, on an iPhone, that wasn't it: the ring switch and 19 new engines changed nothing (it's like WebKit bug 291892). Loading the page again did, so that's what to try next if it happens again.

A clue never comes up while she's talking, and no line of hers names a thing, a color or a way.

**Length:** long; the center should not be easy to reach. 15 choices for the first few wins, then 20
**(proposed)**. For a player who reads 9 clues in 10 correctly:

| Choices | With no treasure | With three to spend |
| --- | --- | --- |
| 15 | about 1 in 5 | about 9 in 10 |
| 20 | about 1 in 8 | about 8 in 10 |

That's with three from the start. Finding them on the way (four in a 15-room maze, taking 7 in 10 of them) it's about
6 in 10, and about 3 in 10 for a player who reads 8 clues in 10.

So treasure is what makes the center reachable. Put a treasure clue in the first five rooms
**(proposed)**. If a player keeps getting reset, add more treasure on the way rather than shortening
the maze or easing the reading **(proposed; wait and see if it's needed)**. Leaving mid-run keeps
their place **(proposed)**.

## 2. Clues, sight words mode
**Each level's sentences are longer and ask for closer reading** (`js/clue.js`):

| Level | Ordinary clue | Treasure clue |
| --- | --- | --- |
| 1: one sentence, up to 7 words, naming one right place | Go to the little dog. | Go to the cat. The pig has the red gem. |
| 2: up to 10 words, and also names a place that isn't the way | The pig said to go up. We like the cat. Go to the dog. | We like the dog. Go to the cat. Or go to the pig for the red gem. |
| 3: up to 13 words, warnings and traps | Do not go to the cat. Go to the dog. The red door is a trap. Go up. | The cat is a trap. Go to the dog. Or go up for the red gem. |
| 4: the longest, to work out | The cat is a trap. The dog is not. Go left. Do not go right. | The cat is a trap. The dog is not. The pig has the red gem. |

- Each level keeps the easier clues, but they come up less.
- **Everything a level 1 clue names is right,** so look-alikes in the room do the work: a big dog beside the little one.
- **Treasure clues have two right answers.** The clue says which one has the treasure. Both go on.
  Four paths, so a guess is no better than even. One path is never mentioned.
- The other sentence goes first or last evenly. Never the same shape of sentence twice in a row.
- Treasures are never also places.
- **"Up" is stairs; "down" is a paper slide,** starting level with the floor, with no steps up to it. A hoop
  and tall sides that swoop down show it from across the room (stairs down just look like a hole). The player slides down it. It's the most tempting path, so it must
  show up as a trap too, including "Do not go down." Being a slide must never hint at right or wrong.

**Words by level** (`js/words.js`). Each level keeps the earlier words, and **at the center they choose: the
same kind of maze again, or a harder one**, the next level. She asks out loud, and each button shows **the tower that kind of
maze has**, with one word, so choosing doesn't take reading. It's offered at every center until the
last level, and nowhere else. There's no list of levels to pick from: it's one kindergarten mode that grows.
- **Only if they gave up no treasure on the way.** Giving one up buys them past a clue, so it isn't reading their way there.
  She says so instead of asking, so they know what to try for.
- **An easier one is offered after three traps in the last eight clues** (`lately` in `js/progress.js`), before the new maze's first
  clue. It's the last few clues and not the mazes in a row, because someone who reads 9 in 10 often misses the center
  a few times running. It's always their choice, and it isn't asked again until there have been three more.
1. The year's kindergarten high-frequency words, both lists from Sound Box Crosswords (all fine at any stage), and
   up, down, cat, dog, pig, red, blue, door, or
2. in, box, frog, green, yellow
3. a, trap, do, not, run, bad, owl
4. left, right, cave

**Treasure words aren't by level** (`js/treasure.js`). Any of them can turn up from the first maze (section 4).
The level only changes the sentence. A hard one like "dragon" never holds anyone up, since both places in the clue are right.

**How a room is filled** (`js/clue.js`). The things on the paths are chosen before looking at which is right, and
kept only if a fresh clue could be made whichever one were right. So no kind of thing is right more often.
A pair of look-alikes (two doors, two animals in boxes, big and little, up and down) is usually there, on
right paths and wrong ones alike.

## 3. Clues, riddles mode (later)
About 5th grade reading. The challenge is working out the meaning. The read-back also says why.
- Vocabulary: "Avoid the ancient and the fragile. Choose the path that is neither." (a crumbling arch,
  a glass bridge, a **new iron gate**)
- Riddle: "I run but never walk. I have a mouth but never speak." (**a river**, a clock, a cave)
- Treasure: "The bird that hunts by night will lead you on. The one who weaves her own home guards a
  silver coin." (**an owl**, **a spider**, a rooster, a squirrel)
- Logic: "One door is safe. Only one sign is true." Red: "I am safe." Blue: "Red is a trap." Green:
  "I am a trap." (**green**)

Facts about each thing can make riddles by rule; wordplay ones are written by hand. More turns too (30
choices looked good on a map, but too small for a small screen without zoom).

## 4. Treasure
- Found only on treasure paths. There's no limit to the bag: a maze has only a few, and a limit of three made almost no difference.
- **During a run** one can be spent to stay after a wrong path. Any treasure works; none has powers.
  The clue read aloud has already told them which path is right, so in effect **a treasure buys them past that
  room**. That's decided, and it's the one way on without reading.
- **When a run ends, any way it ends,** what's left goes home to its place for good. It can't be taken
  back out to spend. A spent one doesn't go home, but can be found again.
- **Which one is random** (`js/treasure.js`), from the first maze on. One they don't have is at least three times as likely as one they do,
  and two times in three it's one they don't have, however few are left, so the last few don't take forever. The last six that came up rest first, so a maze doesn't have the same one twice:

| Set | Treasures | Its place at home |
| --- | --- | --- |
| 1 Gems | red gem, blue gem, big gem | a glowing case |
| 2 Eggs | red egg, big egg, dragon egg | a warm nest |
| 3 Cups | red cup, little cup, gold cup | a tall shelf |
| 4 Coins | old coin, big coin, gold coin | a big chest |
| 5 Rings | red ring, gold ring, moon ring | a little tree with branches |
| 6 Wands | black wand, star wand, magic wand | a rack that hums |
| 7 Fish | red fish, big fish, gold fish | a bowl, whose sign says "a bowl for a cat" |
| 8 Crowns | gold crown, star crown, lost crown | a pillow on a stand, in the middle |

None of them is special: the lost crown turns up like the rest. The rings (`js/rings.js`) are a red gem
in gold claws, a gold braid with a heart, and a silver band with a crescent moon round a blue stone. The cups (`js/cups.js`) are all goblets:
a round ruby one with a gold rim, a little tulip, and a gold one with two handles and jewels. The coins
(`js/coins.js`) are a dented copper one with a tower, going green, a big silver one with Princess Bagel in her crown and pearls, and a gold one with a star. The big one is drawn bigger everywhere. The fish
(`js/fish.js`) are a red one with long, flowing fins, a plump, smiling tuna (it's for a cat), and a round goldfish with scales and a double tail. Each wand (`js/wands.js`) is a plain stick with one
thing on the end: a white tip, a star, or for the magic one a pink crystal. The witch in purple has the same one. Gems are cut like real ones, all the same way
(`js/gem.js`): a flat top, slanted faces round it, and a point below. Each crown has a shape and color of its own, the same flat and standing up
(`js/crowns.js`, `js/trinket.js`): the gold one is a king's, with a red cap and jewels; the star one is a night sky with a big star in front; and the lost
one is pale silver, with the same small round hole cut through every point, for Princess Bagel's line about it. It's subtle on purpose and shouldn't look like a bagel: that's her joke to make.

## 5. The overlook, the cottage and the enchantress
**The start screen is a hill overlooking the labyrinth,** in the same moonlit pop-up style. Each profile
has its own.
- **Before the first win** the hill is empty. Treasure brought back waits in a pile on the grass
  **(proposed)**.
- **Finishing the first labyrinth** pops up **a cottage** on the hill, overlooking the labyrinth. It's
  theirs from then on, and it's the home. The **Go in** button goes inside, and only the **Go** button starts a maze. Tapping the
  cottage, the labyrinth or its tower does nothing, which leaves them free for secrets to find later.
- **A run starts here:** down the hill and in at the gate. After a wrong path the page turns, with no trip back to
  the hill.
- **While it loads,** the moon swings on its string over "Loading…", drawn in the page itself so it's there first. If the game doesn't come, it
  says so, with a button to try again.
- **How it's built** (`js/hill.js`): `scripts/cut.mjs` cuts the pieces out of the drawings into `art/`, and they stand up
  as cards around a real 3D labyrinth, seen with the drawing's own perspective (`js/diorama.js`). On a tall screen their
  hill moves down under the labyrinth.
- **The stars and moon hang from strings,** and swing as the device is tilted (`js/tilt.js`), or when tapped. iPhones and iPads have to ask
  before a game can feel that, so the first tap on one of them asks, never the game opening. Not with reduced motion.
  Each has its own speed, reach and settling, so they don't move as one.
  Inside the maze there's one moon too, always over the top of the map: ahead as they come in at the gate, and whenever they walk that way.
  The maze's stars and moon swing with the tilt too, but not from a tap. Nothing says so: it's a secret to find. They all swing
  together, whichever path is right.
- **No "Undo Typing".** iOS takes a good swing of the device for its shake to undo, and asks about the last name typed, over the game. So the
  game puts typed letters in itself (`js/typing.js`), and iOS has nothing to undo.
- **No zooming on the Home Screen,** by two fingers or a double tap. In a browser they still zoom.
- **The view gives nothing away.** The labyrinth seen from the hill is scenery, not the maze about to be
  played.

- **The cottage looks old and European:** thatch in overlapping rows of snipped paper, dark oak beams and
  plaster, a stone foot and crooked chimney, diamond-pane windows, an arched plank door.
- **It can go for a walk (a secret)** (`js/walk.js`, `js/legs.js`). Tapped, the cottage shivers, stands up on two hen's legs, tiptoes off the side of the
  screen, comes back, turns around once and sits down in a puff of dust. *Go in* isn't there while it's out. *Go* always is. With reduced motion it
  only stands up and sits down.
- **A tower stands at the center of the labyrinth,** seen from the hill with its top window lit. It has warm
  stone and a red roof, with the big moon behind it, so it stands out from the purple night. Reaching it
  is the win. The enchantress lives at the top; from the hill only her shadow shows, and now and then it
  waves **(proposed)**.
- **The tower can't be seen from inside the maze until the last room (proposed),** since it would show which
  way the center lies.

See `design/hill-before-first-win.jpg` and `design/hill-with-cottage.jpg`. The approved look: match it. The same
names in `.svg` are the drawings themselves, to reuse shapes and colors from (the cottage, tower, thatch).

Inside the cottage (`js/cottage.js`), one room seen from the front like a dollhouse. On a tall screen it's wider than the view, and slides:
- **Treasure places** (one of each, ever) have **fixed spots** and can't be moved: a row on a low step along the wall with
  the crowns in the middle, cups and eggs up on the left, wands over the fire, the fish bowl beside it. Before it's owned, a spot shows only a soft
  shadow of its shape. Treasure with no place yet sits in a pile on the floor.
- **Decorations** are free-form: as many as they like, anywhere, moved any time. A clock, a bell, a star, a moon, a flag or a fan can hang on
  the wall; anything else drops to the floor. Small things (a vase, a candle) can stand on a table, a desk, the mantel or the windowsill,
  and what's on a table moves with it. Each kind has its own place to start, so a new gift arrives somewhere sensible. Each does
  something when tapped, found out only at home (`js/bits.js`). The harp plays a tune, a line for each tap (`js/tune.js`). The pot blows
  big bubbles that float around the room until they're popped. The rug flies. A chair wakes up and gallops around the room, and what it
  passes jumps. Ropes with flowers come down to a bench, and it swings. A plant grows into a beanstalk, up to a castle on a cloud. A vase grows a different flower
  for each tap, seven of them, and then the petals all fly off and it starts again. Some change the whole room for a few seconds: the clock
  changes night to day or day to night, the bed brings the dark, the moon makes everything float, turning on a lamp starts a short dance party with colored lights, the bell makes everything hop. Some set off others: the jug
  makes every plant grow, the fan blows out any candle nearby, about a third of the room, and pushes the bubbles. It all goes back where it was. With reduced motion there
  are only the sounds, and lights still go on and off.
- **The clock brings the day, for one maze (a secret).** Once it's tapped, the window stays bright, the hill is in daylight, the title says
  Sunlit Maze, and so is the next maze, through any traps, until its center. Then it's night again. Tapped by day, it brings the night back. A maze they're
  already in changes too. By day there's a paper sun where the moon hangs, clouds for some of the stars, and the lanterns are out (`js/daytime.js`). Everything
  that differs is in one place for each scene: `daylight` in `js/paper.js` and in `js/hill.js`. The clues, paths and map are the same. It's day in the
  tower's windows too, on the stairs and behind her. `?day` starts there, for testing.
- **The dragon egg hatches (a secret)** (`js/dragon.js`). In its nest it's the biggest egg, and whole the first time they see
  it. On the first visit after they've finished another maze it's cracked, and on the first after one more, it's hatched and
  empty. As they go out, a small paper dragon comes down on a string, far off over the back of the labyrinth, and it hangs there for good. It swings
  like the moon and stars, and flaps and breathes fire for a second when it's tapped, and once as it arrives. It hangs beside the moon in the
  maze's sky as well, always in the same place whichever path is right, and doesn't take taps there. Nothing tells them any of this. The egg still counts as theirs.
- **The witch comes for her wand (a secret)** (`js/witches.js`). Each wand is somebody's: a painting beside the onion tower's stairs has the
  enchantress with the star wand, a witch in black with the black one, and a witch in purple with the magic one. Once all three are on
  their rack and they've seen them there, the first visit after another maze finds an umbrella where the black wand was. The enchantress asks about it once, in a bubble over the rack, without saying what's gone, since a clue may be waiting. On that visit only, a witch's shape is in front of the moon in the window. As they go out,
  the witch in black comes down on a string, far off on the other side of the moon from the dragon, and stays for good, in the
  maze's sky as well. She has her wand. Tapped, she casts a firework from it, in a new pair of colors each time, and one as she arrives. The black wand still counts as theirs, and is still in the pile of wands.
- **A cat, Sir Beninard, comes to stay (a secret)** (`js/cat.js`). His portrait hangs beside the stone keep's stairs, with his name. Once all three fish are in its bowl, a cat is sitting beside it. Tapped, it talks, in a
  serious British voice (Kokoro's `bm_lewis`, picked by ear), in a bubble whose words light up as it says them, and it only ever talks about fish. It
  never eats them, since treasure is never taken away. It says all its lines before any comes round again. A maze may be waiting with its clue
  unread, so it never says a color, an animal, a size or a way. It isn't the maze's orange cat: it's blue with stripes. Nothing tells them it's coming.
- **Princess Bagel comes for the lost crown (a secret)** (`js/cat.js`). Once it's on its pillow, it turns out to be hers: a fluffy cream cat with pearls sits in the window wearing it. She talks about bagels and being royal (Kokoro's `bf_isabella`,
  picked by ear), by the same rules as Sir Beninard. She says the crown is still theirs, and it still counts. Her patchwork toy mouse is on the pillow in its place, and in the pile of crowns it's there instead of the one she's wearing. Her portrait hangs beside the castle's stairs, with her name.
- **By day the cats are asleep.** While it's day in the cottage, each is curled up in its own spot, breathing, with z's going up. If they bring the
  day with the clock while they're in there, the cats fold down and pop up asleep, and awake again if they bring back the night. Tapped, one purrs, opens one eye and goes back to sleep. It only talks at night. Tapping the bed puts them to sleep too, and they stay asleep, even
  after its dark has passed, until they go out and come in again. With reduced motion they're still.
- **Only one of these happens on a visit:** a new cat first, then the egg, then the witch. What has to wait comes on the first visit after one more maze.
- **Tapping a treasure place opens a screen of its own** (`js/hoard.js`) with all the treasure of that kind they ever brought home in one
  pile, one for each found (up to 140), and how many of each. Once the egg has hatched, one of the dragon eggs is the empty shell, and once the witch has been, one umbrella is in with the wands. They can drag it, throw it, tap one to make it jump, and tip the device to
  slide it about. It's only for looking at and playing with: nothing there can be spent or lost. With reduced motion the pile is already
  settled and doesn't tip.
- **Gifts are things for a house:** rugs, lamps, chairs, vases, a harp. No toys, and nobody from the labyrinth, where the animals live. One
  given before this was decided is still theirs.
- **Gifts come from the enchantress** (below). Solving her labyrinth earns one, chosen by the player.
  **Treasure is never traded for them.**
- Three wrapped gifts, all alike, each with a sign in words only, no pictures: a treasure place and two decorations. A place is
  offered once they've found a treasure for it, the kind they have most of first, and comes back if not picked. No wrong pick.
  A sign can't be picked until its words have been up for a second. Tapped sooner, all three wiggle alike, she asks if they've read the labels, and
  the second starts again. The voice
  reads the sign after the choice. The signs (`js/gifts.js`) add a few new words that can be sounded out, since a wrong
  guess costs nothing here. The three are always different things, never one thing in two colors, and start with what they
  have fewest of at home. Where there's a choice they share a word, so one word often isn't enough to tell them apart. Closing the page brings back the
  same three. What they pass over isn't offered again the next time, in any color. Then she asks about a harder maze, and they go home.
- A wall for their favorite finished maps **(proposed)**.

**The enchantress** folds the labyrinth. She has fairy wings of folded paper, and lives in the tower. Her look is
approved: `design/enchantress.jpg` (and `.svg`). She has no name yet.
- **Voice:** `af_bella`, the quip voice in the other two games. The map's voice stays `af_heart`, so it's
  clear who is talking: the map reads, she reacts.
- **At the tower** she welcomes them and offers the gifts: "You found me! Pick a gift." The signs come out only when she's done.
- **Through the labyrinth** she's heard but not seen: it's their turn, yes or uh oh, treasure, a trap ("Let me fold that
  again.").
- Playful, never mean. She wants visitors who can read their way to her.
- **She never speaks while a clue or a gift sign is waiting to be read,** and never hints. The one exception: a gift tapped too soon, when she asks if they've read the labels.

## 6. Maps and achievements
- Every finished map is saved to a **map book** (`js/book.js`), and that's an achievement in itself. It's on a book stand in
  the cottage, which is part of the room and always there: newest first, two to a spread, or one on a tall screen. Tap a map to see it big. After
  a win, the finished map shrinks into the book, so they know where it went.
- At the center, a card shows the finished map: the rest of the labyrinth inks in around the path, walls, dead ends
  and all, just as it was planned (`js/card.js`). It's drawn from the plan alone, so saved maps can use it too.
- A spent treasure leaves a faint trace on the map, and the wrong turn it bought them back from is drawn too, to one of that path's dead ends
  and back, in orange (`thereAndBack` in `js/plan.js`). The magic map adds it only once they're past that room, so it never marks a path they can still pick. A map finished without giving one up gets
  a gold star. Clues are not kept on saved maps.
- **How hard a maze was** shows as a row of four fairy tale towers, each grander than the last, filled in up to its level
  (`js/towers.js`): on every map in the book, the finish card, shared pictures, and the corner of the magic map while they
  play. Each harder maze's sticker is its own tower: a stone keep, an onion dome, a castle of spires.
  The real tower matches: on the hill (`art/tower*.svg`), out of the cottage window, at the center (`js/spires.js`), and her room
  inside (`js/rooms.js`). So choosing a harder maze puts a grander tower on the hill. The labyrinth itself stays the same.
- **How far they are** shows on the magic map as a pie with a slice for each room, and the count, like 6/15 (`js/pie.js`). An upright phone has only the pie. A slice is added only once the room is behind them and its clue has been read out.
- **The way up to her** is a staircase inside the tower (`js/climb.js`), one for each of her rooms (`js/stairs.js`), and bigger inside than
  out. After the finish card, the tower's own doors swing open and they walk in, then round and up, the steps folding out of the wall
  just ahead. Her room is a slice of the top of the tower, its floor well clear of their heads, and they step in at its door, toward her
  table of gifts, which are always the same plain ones. Each staircase has a painting: they stop at it, turn to look for a moment
  (`js/admire.js`), and go on. About 10 seconds. A tap goes straight to the top. It's built and
  drawn once while the finish card is up, so it starts smoothly. With reduced motion they go straight to her.
  - **The first tower:** creaky wooden steps round a big post, shelves of books and potions, round windows, lanterns, and a painting of a
    dragon with its egg in a nest (`js/painting.js`), the only hint of the egg's secret. Its plate says "Dragon and Egg".
  - **The stone keep:** a parapet, torches, red banners, barred windows, a ring of candles.
  - **The onion dome:** coral and gold tiles, a curling gold railing, lanterns hung down the middle. The painting's plate says "Three Magic Friends".
  - **The castle of spires:** purple steps with nothing under them, stained glass, and stars drifting down.
  - **An infinity tower** uses the one for the room it has.
- **After the castle comes the infinity tower** (`js/infinity.js`, at the center `js/infinity3.js`): every kind of clue, and a new
  tower for every maze, mixed from 5 bottoms, 4 top rooms, 7 roofs, 4 tips and 8 sets of colors. It stays the same until that maze
  is finished, even after a trap, and looks nothing like the one before. A finished map keeps its own tower, with an ∞ beside it. To choose it,
  and in Stats and on its sticker, it's **a rainbow tower**, which stands for all of them. The enchantress's room is one of the four.
- **The infinity tower's own words** join one at a time, one for each maze finished there (`NEW` in `js/words.js`), so there's one for every tower up to the 25th:
  bat, black, hen, pink, fox, brown, bug, duck, hat, white, log, crab, bus, orange, web, cow, tent, goat, drum, purple, ship, snake, cake, skunk.
  Animals, door colors and things take turns (`js/animals.js`, `js/objects.js`). Many are a letter away from another: hat and cat, log and dog, bus and bug. They go in the same kinds of clues as everything else, but never in a room with treasure. The newest
  one comes up more often, as a right path no more than any other. Their recordings are only saved on a device once someone there reaches the
  infinity tower. Each is as unlike the others as it can be, so the only way to miss one is not to read it: the bat hangs upside
  down (the owl doesn't), and the fox is red with a white face (the cat is orange). No bee, ant or snail, since each could be called a bug,
  and no fish, since Sir Beninard says it.
- **Stickers** (`js/stickers.js`, pictures in `js/stickerart.js`) are on the book's other page: the ones they have in full color, the rest
  as faint outlines with the name underneath, to read. The first map, and 5, 10 and 25; a gold star; all three of a kind
  of treasure, eight of those; 5, 10 and all 19 types of decoration, where two colors of one thing are one type; finishing at each harder level; and finishing after three or more
  wrong paths. Never taken away. One for a decoration is earned as they pick the gift, after the map's card, so it waits in the book
- Where they don't all fit on the screen, the stickers have pages, like the maps. The book opens to the first new one.
- New stickers go on the finished map's card. She cheers, but **never says their names**. One that's earned when a trap sends
  treasure home waits in the book, which sparkles on its stand until it's opened.
- **Sharing** (`js/share.js`): a finished map, from its card or the book, or a sticker, tapped in the book, as a picture to send to
  family. As in the other two games it's 1080 × 1350, drawn on the device, with the date and the site's address, and goes to the share
  sheet or downloads. **Never the player's name, and never a clue.** It's made before the button shows, since Safari only
  shares straight from a tap.
- What they did before there were stickers counts, except that old mazes left no map to show.

## 7. The maze
`js/maze.js` plans the whole maze before the first room. `design/maze/planner.html` draws them to look at.
1. **Draw the choices first:** how many paths each room has, which is right, where the treasure is. The layout
   is then made to fit and never changes them; otherwise the positions that are easier to build would be
   right more often.
2. **Lay the rooms from the center outward,** last room first, ending at any edge, then turn the page so the
   way in is at the bottom. Going inward, the route had to find the center when the page was fullest, and
   rarely did.
3. On treasure clues, one path is a small loop that rejoins the route. It leaves from the **same side** as
   the right path, or it would have to wrap the whole room. Each position is still equally likely.
4. Fill the rest with dead ends growing from the rooms. These are the wrong paths.
5. Start over if it gets stuck. Usually well under a second, now and then several, so **make the next maze ahead
   of time** (a web worker), and a reset never waits.

**From grid to rooms:** a cell is 4 units. A choice room is a fixed footprint, 5 cells by 5 with the corners by
the way in cut off. It's sized to hold the prototype's fan of three or four passages and the first turn of each,
which leave through its two sides. The map and the 3D use the same coordinates, so the map stays true. 15 choices
use 31 x 31 cells and 20 use 37 x 37. Stairs only change the height you see; the maze is flat.

The older `design/maze/maze_samples.py` drew `design/sample-maps.png`, where a room is only a dot.

**Spending a treasure** puts them back before the wrong turn: same room, same maze, same right path, nothing
planned again.

**Clues and rooms:** draw a clue from the recorded pool, then put the matching things on the paths. Only
"up" and "down" clues need the room built to suit them.
- **The same answer doesn't come up again right away.** The last three things that were right are left out of the next room
  altogether, not just kept from being right. If the red door were there but couldn't be it, that would rule out a path without reading.

## 8. The look
See `prototype/` and `design/room-sketch.jpg`.
- **A moonlit stone labyrinth built like a pop-up book.** White cut-paper edges, shadows between layers,
  moon and stars on strings, lanterns and ivy at every fold.
- **Rooms are real forks:** you see down each passage to where it bends. Animals and doors stand at the
  mouths. Same lantern at every fold, so light gives nothing away.
- **Moving:** WebGL (three.js), first person, gliding around every turn. The next room pops up as you come
  round the last corner.
- **Wrong:** everything folds flat, then new walls pop up.
- **Right:** as they reach the bend, the plain wall that ended the passage folds flat and the real way on pops up.
  From the room every passage ends the same, so nothing shows which one goes on.
- **The map** is always at the side (on top on a phone held upright): parchment (`js/parchment.js`), rolled on a rod at each end, walls inked as if by quill (`inkParts` in
  `js/plan.js`), a gold path drawn like a felt tip (`marker` in `js/plan.js`), new ink
  glowing yellow before it dries. It uncovers the maze's real walls around them as they walk, fading there and at the sheet's edges:
  their own passage, and nearby dead ends of rooms already solved (`js/map.js`). It's the finished map's drawing. The clue is at the top in large plain
  letters with nothing behind it.
- **Title:** could pop up off the page.

## 9. Voice
- Recorded with Kokoro, as in the other games: `af_heart` for the map, `af_bella` for the enchantress. Hers is said
  livelier (`scripts/audio/lively.py`, from Sound Box): a wider pitch, lifted at the end. A wrong pick
  and a trap are said as if after "Wow, look at that!", which suits bad news better. `design/voice/lines.html`
  compares ways to say her lines.
- **Recorded a sentence at a time,** 2,427 of them (`allSentences()` in `js/clue.js`), played with a 150 ms pause
  between. In the listening test that was almost indistinguishable from whole clues, which would be over 10,000.
  Speed 0.8, slower than Sumgeon's.
- **Only the word being said is lit,** then it moves on.
- `scripts/audio/build.mjs` records what's missing. The clips aren't in the repo: a push to `main` records any
  new lines, puts the clips on Cloudflare Pages and the game on GitHub Pages (`.github/workflows/ci.yml`).
- In sprites by level and mode, loaded only as needed, as Sumgeon does. At about 8 KB a second and 2 to 3
  seconds a sentence, roughly 50 MB in all.
- **Save when each word starts** beside each clip, for the highlighting. Kokoro's per-token durations are
  already exposed in both games' `scripts/audio/kokoro_core.py`. This works: `scripts/audio/record.py`
  matches every sentence's words to its sounds, and the listening test for all this is `design/voice/`.

## 10. Saving and sync
- **Each player has their own save** (`js/store.js`, patterned on Sumgeon's), on this device only: their level, treasure
  words, resting clues, treasure at home and the maze they're in (`js/progress.js`). Names never leave the device.
- **A break picks up in the same maze, room, clue and paths,** with the map as it was. The clue is saved before it's
  shown, so coming back can't get an easier one. **A pick is saved the moment it's tapped,** so closing the page can't take
  back a wrong one. At the center, the finished maze is kept until they leave its card.
- **Who's playing:** the game opens as whoever played last, without asking. Their name is on the hill, and tapping it switches
  players, with a button each in their color (`js/players.js`). The pause button on the map goes back to the hill from any room,
  still as whoever was playing. The button is a sign because "Take a break" was harder to read than the clues. Removing a player asks twice, and is never offered for whoever played last.
- **How the reading is going** is kept as counts (`js/tally.js`), once for each room, when they pick. A second try after giving
  up a treasure isn't counted, since they've heard the answer. It never keeps which clues they had.
  - **The Stats page** (`js/stats.js`), for grown-ups, opens from each name on the Players page: right picks beside what a guesser
    would get, days played, each kind of clue, wrong paths and finished mazes, with the tower they're on now. It says someone is reading only when they're clearly past luck.
  - A wrong path doesn't say which word was misread, so there are no scores for words. It's a mix-up only when one word tells the two
    things apart, like the red door and the blue door, and the clue didn't name the one they picked.
  - No word can be heard there, and it doesn't show how long they take.
- However a maze ends, its treasure goes home. It's shown there once the hill is built.
- **It plays without internet** once it's been opened with it. `sw.js` saves every file the game is made of, whole, one version
  at a time, so nothing loads from anywhere else: the font is in `fonts/` and three.js in `vendor/`. `js/keep.js` saves the
  voice in the background (about 45 MB), her lines first, then the clues for the player's level. The Players page says when it's
  all there. Only the published game does this; `node scripts/serve.mjs 8124 _site` tries it here after `scripts/stamp.mjs`.
- Safari can clear a website's saved files, **progress too**, after a week of not being visited. A game added to the Home
  Screen is spared that, so it has an icon (`design/icon.svg`). It keeps its own progress, apart from Safari's.
  - **The start screen suggests adding it** (`js/install.js`) in a gold banner across the top, for grown-ups, only where it can be done and isn't yet. Its page has
    Safari's steps, and a link to bring along anyone who has already played, by linking them with themselves. "Not now" puts it away for good; the Players page still has it.
- With `?seed=`, `?level=`, `?treasures=` or `?center` in the address, for testing, nothing is saved.
- **The sync service** (`sync/`, a Cloudflare Worker, `pop-up-maze-sync`) is Sumgeon's, as its own Worker with its own labels, name and limits.
  It keeps one sealed record for each linked player, up to 64 KB, that it can't read (`js/seal.js`). There's no login: devices are linked with a QR
  code that holds the key. It shares the Cloudflare account's free limits with the other two games, so its own are low: 3 new players a day
  from one network, 50 in all, 10 MB altogether. A player no device has saved in 90 days is deleted there, and sent again by the next device that plays.
- **Maps are packed very small** (`js/atlas.js`): about 73 bytes for 15 rooms and 108 for 20, dead ends and all, so 300 is 22 to 32 KB
  and a player's whole save can sync as one record. (Sumgeon's limit was 56 KB in December 2026.) A map keeps only the choices that can't
  be worked out: which way each passage turned among the cells still empty. Unpacking walks the maze again from those, so **the way it
  walks can never change** once maps are saved. A test reads two maps from long ago to be sure.
- Maps from before that, about 2 KB each, are packed small when their player next plays, and let go only once the small one is saved
  and comes back the same.
- **When it syncs** (`js/linked.js`, `js/sync.js`): when the game opens, back in it on the hill after 10 minutes or more, after each finished maze, when a maze is paused, and when a grown-up opens the Stats page. Only on the hill,
  never in a maze, which would save over what came. Usually it's one tiny request. Without internet it waits for next time and nothing tells the player.
  If the service is full or has had too many new players, it waits until tomorrow.
- **Linking** (`js/linkpage.js`) is for grown-ups, on the Players page. One device shows a code (`js/linkqr.js`), and the other scans it (`js/scan.js`) or gets the
  link pasted in. Names aren't sent, so the second device asks whose code it is: someone who plays there too, or a new player. If nobody has played there yet
  it doesn't ask. Putting two players together can't be undone, so it asks again first. How syncing is going is said only on this page.
  - On an iPhone or iPad, the Camera app opens Safari, which keeps its own saves apart from the game on the Home Screen, so it asks where they play first.
- **Combining two saves** (`js/merge.js`). Everything earned on any device is kept, and nothing is counted twice: each count
  is kept as each device's own share. Only the level and where a decoration stands can be overruled, by the latest change. Clues read aloud on one
  device rest on the others. The maze they're in stays on its device. Three years of play with 300 of the biggest maps is about 40 KB.
  - If the same gift is picked on two devices before they sync, it's one gift, since nobody gets two of the same.
- **Save the layout, not the random seed,** or improving the maze maker would change old maps.
- A finished map never changes, so merging is a union: a map's text is its own id. A run in progress stays on its device.

## 11. Build order
1. The planned maze, walked in the prototype's style, with a map that stays true.
2. Clues, traps, resets, and a center to reach. **Playable: try it with the kids here.**
3. Voice and highlighting.
4. Profiles, saving, treasure and spending it to stay.
5. The map book and stickers (done).
6. The overlook, cottage and enchantress.
7. Offline and sync (done).
   - **New versions** (`js/update.js`): every file's address has its commit in it, so a version is loaded whole. When the game comes
     back into view, and whenever they get to the start screen, it asks which version is published. A newer one loads only on the start screen, never in a maze.
   - **Sharing the game:** a small, quiet QR button beside the version opens a page with a code for the game's address, for another family. It carries
     nothing about the players here, and has no key in its middle, so it can't be taken for a player's code.
   - The version is small in the start screen's corner. Tapping it, or the game's title, opens the About page, for grown-ups: credits and licenses (`js/about.js`).
8. Riddles mode.

## 12. Still open
- Whether an iPad runs the 3D smoothly. The prototype ran smoothly on an iPhone.
