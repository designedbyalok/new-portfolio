---
name: crayons
description: Draw Quizdash's crayon-style illustrations, at a chosen level of detail (simple, medium or rich), from code and rendered with Blender's Grease Pencil, then checked and refined before delivery. Soft, organic, well-built subjects in crayon texture, still by default with one reasoned motion on hover. Use this whenever a Quizdash category, topic, quiz cover, award, empty state, scene or any other illustration needs to be drawn, redrawn, extended to new topics or made to match the existing set, and whenever someone gives a photo, place or object and asks for it as an illustration in this style, even if the request only says "make art for the new topics", "draw this" or "the cards look off".
---

# Crayons

Quizdash is a ten-second trivia duel between friends. Its illustrations should feel drawn by hand and with love: soft, warm, organic, and so well built that nobody has to work out what they are looking at.

Every rule here comes from a picture that was rejected or had to be redone. The aim is that the first picture the owner sees is already the refined one. So **the first render is never the finished picture.** Each good one took three or four rounds, and the faults were only visible in the render, up close. Do those rounds yourself, before showing anything.

## The steps

1. **Brief.** Pick the level, open the references, and write the brief below.
2. **Draw** the big shapes from the parts in `props.js` and `scenery.js`, preview, then add the rest.
3. **Render** with Blender. It prints measured faults and makes review sheets.
4. **Review and fix**, at least two rounds, until the list under "Review" passes.
5. **Move.** Give it one reasoned hover motion, render the loop and watch it.
6. **Deliver** the still, the loop and the art file, and say plainly what you changed from the photo and what is still weaker than the references.

## 1. The brief

Write these down before any code. They take a minute and prevent most redraws.

- **What it is, in one sentence**, and the three features that make it that thing and nothing else.
- **What it stands on, and how each side ends.** Name the thing that softens every edge: a rounded strip, a bush, water that thins out, a hill tucked behind something. For anything that runs out of the picture (a road, a river, a wall, a train), say what its near end and its far end disappear into.
- **Size and place of the big shapes**, measured from a photo (given, or viewed in the browser without downloading; if neither is possible, say that you worked from memory): width against height, and where each sits on the 400 x 400 square. Memory exaggerates. Mount Fuji is about four times as wide as it is tall; the first drawing made it a spike.
- **The motion**, in one sentence with a "because": the kites swing because there is wind. Decide it now, so the moving part is drawn as a separate piece with what is behind it finished.
- **The card colour**, for a topic: `references/in-the-app.md` lists where the category colour and the topic's coverage notes are. The app may already hold photos of the subject (`public/art/<id>.webp`).
- **The parts list** (see "Choose something that explains itself").
- **What is left out or calm.** One large thing, one or two companions, a few small ones, and space.

### Level of detail

One method makes every picture; only the amount of detail changes. If the request does not say, choose by the size it will be seen at, and say which you chose.

| `detail` | Use it for | Shapes | Line and hatching | Example | Reference |
|---|---|---|---|---|---|
| 1 simple | list rows, small cards, avatars, under about 130 px | few and bold, 15 to 50 marks | none; chunky strokes, ragged dry edge | `simple.js` | `references/simple-*.jpg` |
| 2 medium | topic cards and headers, about 130 to 300 px | 25 to 100, or up to 500 when one piece repeats (windows, leaves) | thin soft line, hatching, wax streaks | `building.js` (Jaipur), `art.js` | between the two; render `building.js` to see it |
| 3 rich | scenes, covers, share pictures, from a photo, over 300 px | 110 to 1,000 | as medium, plus surface patterns and small life | `scene.js` (a stall), `landscape.js` (a landmark), `bridge.js` (something running into the distance), `waterside.js` (a scene on water) | `references/rich-*.jpg` |

- Set it with `export const detail = 1` (or 2, 3). A simple picture is drawn with fewer, bigger shapes; it is not a rich one with lines hidden. The same topic at two levels is two drawings.
- Simple is not careless: a clear pose, two tones on every big shape, a few thick highlights, one or two exact, telling details (mountains reflected in the climber's goggles). Every stroke at least 5 wide.
- Rich means many small things drawn with care, not every surface filled. Goods on the shelf, grain in the wood, a bird, a cup left on a bench. All of it belongs to the subject.
- Keep one level across a page.

**Open the reference images for your level, then the closest example file.** The references are another artist's work: learn how soft the line is, how much is left empty and how edges end. Never copy their subjects. They are kept out of git because the repository is public; if they are missing, ask the owner for the videos.

### Choose something that explains itself

A player should know the topic from the picture alone, before reading the title. This comes before any drawing skill: four brown balls on a leaf had to be decoded, while a cart with a striped awning, a glass case of puris, a clay pot and a CHAAT sign says street food at once.

Ask what a person would picture for the topic, then draw the most complete version of it:

- **A place or a working thing beats a lone item** when the item is small or plain. Street food is the cart, not the snack. Chess is the knight on its board with other pieces behind, not a horse's head.
- **One subject, with everything that belongs to it.** Its contents, fittings and the ground it stands on are part of it and make it richer. Things that merely share the theme and float around it are clutter: an earlier version with loose extra props and sparkles was rejected because "you can't focus on the category title". The silhouette must read as one mass with clear space around it.
- **Build it as it is really built.** Look at a photo first. List the parts a real one has, back to front, and give each its true shape and position: a motorbike has a swingarm, brake discs, a fork, an exhaust that joins the engine. Wrong or missing structure is what makes a drawing look childish, not loose lines.

Aim for the number of parts your level calls for. The parts list has three sizes:

1. **Big (4 to 8):** the masses that make the silhouette.
2. **Medium (8 to 20):** what the thing is made of: wheels, windows, counter, handles, panels.
3. **Small, in groups:** repeated pieces that carry the richness, such as 15 puris in a case, a row of carved diamonds, roof tiles, spokes, dentils. Repetition reads as detail at any size; one stray mark reads as dirt.

Leave some large areas calm (a plain wall, one big panel) so the busy ones have something to stand against.

More on subjects:

- Use the thing a fan would name first. A specific, culturally true one beats a generic one. Quizdash's players are mostly in India, so when a general topic has an everyday Indian form, prefer it.
- Real landmarks must be recognisable as that building and nothing else. Look at a photo, write down the three features that make it that building, and draw those accurately. Simplifying from memory drifts toward a generic type: a first Gateway of India had onion domes on tall turrets and read as a mosque. The real one is a broad, blocky basalt arch, one large central arch between two smaller ones, four short turrets with small plain caps, on the harbour. Never let a civic monument read as a place of worship, or one faith's building as another's; check this before finishing.
- Draw things, not characters. Each player already has a detailed bird, and a second face competes with it. A chess knight, a mask or a trophy figure is fine; do not turn it into a little person.
- Do not draw a specific TV show, film, film series, director or actor. Those use their own images from TMDB. Topics that span many titles (Marvel movies, Film directors) are drawn, with a generic object and nothing taken from the films.
- For games and brands, draw an emblematic everyday thing from that world. No logos, no real people's likenesses, no recognisable copyrighted character, and no team or rider's own number or livery.
- No emoji, anywhere, including placeholders.

## 2. Draw

Everything is in `assets/detailed/`. Keep your art file in the project folder it belongs to, and load the kit by its full path:

```js
const K = '<this skill>/assets/detailed/'
const { part, ink, st, fill, box, rr, ell, poly, cloud, range, R, move } = await import(K + 'kit.js')
const { strip, bush, tuft } = await import(K + 'scenery.js')
export const detail = 2
export const tiles = { 'Name': ['#f04a80', 1] }   // card colour, and 1 if its title is white. White for a scene with no card
export const motion = ''                          // hover rules and keyframes, or empty
export const art = { 'Name': () => /* svg, back to front */ '' }
```

New drawings are square, 400 x 400. Fill the square: about 340 on the longer side, about 10 clear all round, plus room for the motion. Never draw the topic's title; a sign that belongs to the subject (CHAAT on the cart) is fine.

**It stays flat.** You lay out 2D shapes in code, and Grease Pencil draws them as strokes. Do not model anything in 3D to get a picture; that was tried for a bridge and the owner stopped it.

**Start from pieces that already work.** They have been through the corrections below.

- `props.js`: leaf, plant, flower, marigold, garland, jar, tiles, wood, sparrow, limb, sakura, foliage (with `petals`), pine, tiledRoof.
- `scenery.js`: strip (ground), water, lake, mirror (reflection), sun, glow, drift (cloud), skyline, house, bush, shrub, tuft, coconut (small), palm (tall), toddy, banana, hyacinth, petal, boat, raptor, egret, kingfisher, pigeon, paperKite (with its motion, `WIND`), awning, jug, car, lantern, bench, and `away` for perspective. Read the comment above each one for its units and the size it was made for; past that size, check it up close.
- If you work out something new that will be wanted again, add it there and say so.

### How a part is drawn

`part(path, colour, options)` builds the layers in order. For a simple picture use 1 and 3 only, with thick `st` strokes for highlights.

1. **Flat colour**, a clear hue.
2. **Wax streaks** (`wax`): slanted strokes one step lighter or darker. On every large surface; without them it looks like one stroke of crayon.
3. **What is painted on it** (`on`), clipped to the part: panels, stripes, a shaded shape that follows the form. `dark` is a straight-edged shaded side, for boxy parts only.
4. **Hatching** (`hatch`): `true`, `'r'`, `'b'` or a box in fractions such as `[.8, 0, 1, 1]`. Light comes from the top left, so shade the right or the bottom, the same throughout.
5. **Line** (`ink`, its weight; `lc`, its colour).

Paths: `box`, `rr` (rounded), `ell`, `poly`, `cloud` (one lumpy outline; overlapping circles look like eggs). Commands M L H V C Q T Z. `st` is a plain crayon stroke, `ink` a loose line on its own, `fill` colour with no line, `range(n, fn)` repeats. Work back to front and let near parts overlap far ones; overlap gives depth.

### The line whispers

The owner's words for a rejected landscape: "too detailed and suddenly clipped, lines too dark", like "a sketch pen or marker".

- Weights: 1.3 to 2 for the main outline, 1 to 1.3 inside it, 0.7 to 1 for small pieces, 0.6 for surface lines. Never one weight everywhere.
- **Many things need no line** (`ink: 0`): ground, hills, water, clouds, foliage, petals, far things, glows, painted letters. Colour separates them.
- A pale or far thing gets a darker tone of its own colour as `lc`, not the ink.
- Rails, posts, cables and bars are plain `st` strokes. `part` outlines them twice and a row turns to mud.
- Where two shapes are really one thing (a leg above and below a deck), leave the line off the join. Otherwise the join looks like a lid. Draw the long sides with `ink` instead.
- Lines that close up in the distance turn dark. Far away, draw one pale line or none.
- Pattern stays close to its surface: roof ribs, rafters and grain one step lighter or darker. Dark lines crossing in a grid make a cage.

### Nothing is cut off

- Everything stands on one pale strip, low and wide, with rounded, uneven ends (`strip`). A scene on water stands on `lake` instead: a pale rim, then a deeper colour inside it, so the edge fades. Separate streaks at the edge look like ladder rungs, and pointed ripples like thorns. No rectangle of grass, no square end of a town, no crop at the canvas edge.
- A mountain or hill tucks its foot behind something nearer. No sharp point or lobe is left floating.
- Roads, rivers and walls come out of something (a clump of trees) and arrive at something (the far shore).
- Every trunk, wall and post is rooted in the ground. Edges finish in something small: a tuft, a bush, a few petals.
- With the background removed, look at it on white: gaps show there.

### Organic, not stamped

- **Shapes people know.** Leaves are pointed, cherry petals are notched, palm fronds have leaflets. Round dabs look like blobs, and a tree drawn as one outlined mass looks like a cloud.
- **Uneven spacing and size.** Clumps of different sizes with bare ground between them. An even row of bushes, trees or windows looks stamped.
- **Rounded masses.** A clump of bushes is a mound, not a wall: build it from several, darkest at the back and top.
- **A surface must read as its own material.** Matting drawn in courses with upright joints read as brick; slanted strokes fixed it. Fronds with too many leaflets close into an umbrella.
- **Look for accidental pictures.** Three coconuts read as a heart; curls on blossom read as birds. Move or remove them.
- Repeated things face and tilt a little differently.

### Room to rest

- Walls, slopes, sky and water stay calm. If the eye has nowhere to rest, take something away before adding more.
- Two things that meet by accident look like a mistake: a house half behind a lantern, a bush on a roof, a beak that just touches a hull. Overlap them clearly or leave a gap.
- Things make sense together: steps lead to the door, a rope is tied to something.
- Far things are paler. The strongest colour belongs to the subject.

### Trees, buildings and distance

- **Trees:** dark far masses, then trunk and boughs (`limb`), then paler, smaller masses with gaps so the boughs show, then a few whole flowers or leaves nearest. `airy` lets the sky through. Draw the trunk after the boughs, so their joints are hidden.
- **Repeated storeys, bays and windows** are one function called with changing sizes, farthest or lowest first. Give a roof its underside; `tiledRoof` draws only the top.
- **Straight-on views** are safest and keep structure accurate. For something that runs into the distance use `away(plan, {eye})` in `scenery.js`: it returns the place, size, band and edge for any point along it. See `bridge.js`. If the surface looks too thin, raise `eye`. Draw the far part first, and draw one continuous band where you can, because joins show.
- **A thing with parts in front and behind** (a tower a road passes through) is drawn in two goes, with the road between them.
- **"Remove the background"** can mean the sky or everything but the subject. Take the sky, unless told otherwise, and say so.

### Colour

- Three to five main hues per subject, plus the shared wood, cream, metal and ink. Contrast between neighbours matters more than the number of colours.
- The subject must stand off its tile. If its natural colour matches the tile, shift it.
- Shade with a darker, slightly warmer tone of the same hue plus hatching. No gradients, no blurred shadows, no black fills; the darkest colour is the ink `#3b2b30`.
- Warm light (`#ffe28a`) inside windows, lamps and cases makes a picture feel alive.
- Give a standing thing a short strip of ground, or water, or a base, so it does not float.
- Shared colours: yellow `#f5c234`, red `#e2362f`, orange `#ff9422`, green `#2f9a55`, teal `#138a86`, blue `#2f7fc4`, sky `#8fd0ee`, navy `#1b2468`, cream `#fff1d6`, wood `#a8663a`, clay `#c8643a`, stone `#e2b36b`, steel `#c3cad3`.

### Texture

The renderer adds paper grain, pressure and a dry edge. Do not add more: stronger grain hid the small parts. Pinholes show what is underneath, so draw anything that must be solid over another filled shape.

### Motion

Every picture gets a hover motion, scenes and pictures from photos included, unless the owner says it will be printed or shared as a still. Pictures are still by default. Motion plays only while the pointer is over a tile. An always-moving grid was rejected as noisy.

Each tile gets one idea (it may move several parts, as when an engine lights and flame, smoke and rocket all respond), and that idea needs a reason a child could give: the record spins because the arm dropped, the flag flutters because there is wind, the ball bounces, steam rises off hot food, lights chase along a row of windows. If you cannot say why something moves, leave it still. Do not animate a part just because it can be animated.

Motions that work, each with its reason: a boat and a canoe rock because a swell passes under them, the lighter one more and later (`waterside.js`); petals leave the tree in a breeze, fall, and fade at the ground (`landscape.js`); a bird circles on the wind (`bridge.js`); paper kites swing round the knots that hold them (`building.js`); steam rises and lamps glow at a stall (`scene.js`); wheels turn while the body hums, a chess piece hops to its square (`art.js`).

- Move what would really move, by as much as it really would. A loaded houseboat tilts under one degree; a chess piece jumps. Buildings, ground and trunks stay put.
- What is attached stays attached: turn a kite round its knot, a lamp round its hook, a boat with everyone and everything on it.
- Things fall and drift one way. Do not send a petal back up; fade it out below and in again at the start.
- Nothing may be uncovered that was not drawn. Finish the picture behind a moving part.
- Use `steps()` timing so it looks drawn frame by frame. Smooth easing looks like software, not crayon. CSS applies the step count to each gap between keyframes, not to the whole loop, so pick a count that gives roughly 8 to 12 visible changes a second during the parts that move.
- Start and end every loop on the rest pose (the first and last keyframes are `transform:none`), so there is no snap when the pointer enters or leaves. An `alternate` loop is fine when it starts at rest and moves away (only a `to` keyframe); avoid ones that begin away from rest. A part that is invisible at rest may start anywhere.
- Loops run 1 to 6 seconds. If a sequence has a cause and an effect, put them on the same duration so they stay in step.
- The rest pose must be a complete drawing. Anything that only exists mid-sequence (a spark, a shooting star) rests at `opacity:0`.
- Wrap the moving part in `move(name, svg, x, y)`, where x and y are the point it turns around, and give `name` a `.t:hover .name{animation:...}` rule and keyframes in `motion`. A fifth value delays it in seconds. Blender understands translate, rotate, scale and opacity. Move whole parts, so the line, streaks and hatching travel together.
- On hover the texture also "boils": three versions of the filter swap about five times a second. Only the fine edge seed changes, so shapes shimmer without jumping. Keep this on the hovered tile only.
- Respect `prefers-reduced-motion`; the preview page already turns everything off.
- An open topic's drawing loops for as long as its page is open, on phones and computers, so the loop has to be pleasant to watch many times: give it a rest between actions, and make sure the end meets the start. Cards move only on hover, so on touch screens they stay still.

## 3. Render

- `bun preview.ts <art.js> <out folder>`: quick, for placing shapes. Add `--hover 450` (then 1200) to freeze the motion that many milliseconds in.
- `bun blender/render.ts <art.js> <out folder>`: the real picture, a PNG on a clear background, 5 to 20 seconds. Options: `--only "Chess,Mumbai"`, `--px 1600`, `--motion`, `--blend`.
- `bun blender/render.ts <art.js> <out folder> --motion`: one loop as `<name>-motion.png` (animated), the still it starts from, and `hover.html`, a page where each picture plays under the pointer. It takes one to three minutes, so run it in the background, after the still is right. Check poses with `preview.ts --hover` first.

Both print a check. **Clear every `fix` line, or be able to say why it is right.** Go and look at each place a `look` line names. The check measures cut-off edges, hard corners, heavy or crowded lines, flat and near-black surfaces, too few shapes, loose pieces, and places where Blender drew something other than the plan. It cannot tell whether the picture is good, or whether it is the right building.

Judge only the Blender render. The preview cannot show line quality. Without Blender, say that the picture is not final.

## 4. Review

Open every sheet that the render makes. `<name>-review.png` shows it whole on white, on its card colour, and at 130 and 80 px. `<name>-zoom-1.png` to `-4.png` are its quarters at double size. **Look at all four.** Almost every fault that had to be redone was invisible in the whole picture.

Open a reference for the level beside it, and go through this as someone who wants to find faults. Write down at least three things to improve in the first round; if you find none, you have not looked closely enough.

**Whole**
1. Cover the title. Would a stranger name it from the picture alone? For a building: could it be taken for another one, or for a place of worship when it is not?
2. Follow the outline all the way round. Does anything stop suddenly, float, end in a point or a straight edge?
3. Squint. Do colours come forward, or lines? Is there one main thing, and somewhere to rest?
4. Beside the reference: is it as soft, as well built, as rich? Which is plainer, and where?

**Close**
5. Every join: road to tower, bough to trunk, roof to wall, foot to ground. Is it connected as in life, with no lid, gap, stray hook or crossed line?
6. Every large surface: streaks, shade, a little variety? Does its pattern say the right material?
7. Every small thing: does it read as what it is? Any blob, accidental heart, face or bird?
8. Every row: is it too even?
9. Every overlap and every near touch: is it meant?

**Small and moving**
10. At 80 px, is the silhouette clear? If it has gone muddy, drop lines on the smallest pieces and calm one area. (A rich picture is not meant for that size; its silhouette should still read.)
11. Is it complete at rest? Watch the loop, or look at its quarter points: does it have a reason a child could give, stay attached, uncover nothing, and end where it began?

**After every fix**, look again at what you changed. Fixes make new faults: shortened cloths once turned into little faces.

Fix, render, and review again. Stop when a round finds nothing you would mention to the owner as a weakness that you could still fix. If you can name it and fix it, fix it; do not hand it over as a note.

If you can start a subagent, have one that has not seen your work do the last review. Give it the sheets, a reference and this list, and ask only for faults. You will have stopped seeing them.

## 5. Deliver

- The PNG on a clear background, with the art file beside it, and `hover.html` with the loop, so that the owner sees the motion and not only the still. Say in one sentence what moves and why. No review sheets, unless asked.
- Say which level you used, what you changed from the photo, and any remaining weakness honestly.
- To put a picture in the app, repair an old one, choose a card colour, or draw a scene behind a player's bird, read `references/in-the-app.md` first. New drawings cannot go into the app directly yet; say so rather than reporting them as shipped.

## If you change the renderer

- A fill needs a `fill_id`. Masks past the 256th layer of one object are ignored, so large pictures are split across several. Stamps spaced wider than about 40% turn lines into beads. A mask layer must not be hidden, or Blender ignores it; it has opacity 0. Masks add up, so a clip inside a clip is cut out by `shared`. A long thin outline gets no wander, or its sides cross and Blender fills the wrong area.
- After any change to `kit.js`, `props.js`, `scenery.js` or `draw.py`, render every example again and look at it.
