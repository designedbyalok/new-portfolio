# Pictures inside the Quizdash app

Read this when a picture has to go into the app, when repairing one of the app's existing pictures, or when drawing a scene that stands behind a player's bird. New drawings follow SKILL.md; this file covers colours, the first version's format, and shipping.

## Card colours

- Tile colour: the 15 categories own the 15 colours in the template. A topic tile takes its category's colour, or a close shade of it, so the lobby groups by category at a glance. Do not invent an unrelated colour for a topic. A topic's category, full title and coverage notes are in `labs/quizdash/content/topic-plan.tsv` (id, title, category, cover idea, then what the questions cover); read its row before choosing a subject. The cover column is a hint about what the topic's photo shows, not an instruction; override it when the skill's rules point to a better subject. If a topic has no row, use the category of its closest relatives (`cricket` follows `cricket-rules`) and say that you assumed it. Put the app's display title on the tile; if it is long, plan the clear area for it. Two topics in one category may share the exact colour: the subject tells them apart.
- Text is dark on light tiles and white on dark tiles. Pick whichever keeps the title crisp.

## The first version's tiles

`assets/tiles.html` is the first version of the style: chunky colour shapes with no line, all frayed by one rough filter. Most of the app still uses it, so keep it for repairs. The owner rejected its drawing method for new work ("created with one stroke of crayon", "we have to make sense of what this would mean"). These limits are in its 160 x 124 units.

- The subject sits bottom right and may run off the right or bottom edge by up to about 8 units. Cropping makes it feel large.
- Keep the title's area empty. The title is the first thing a player reads; the art supports it. In tile units: draw nothing left of x = 58, and nothing above y = 40 wherever the title can reach. A short title ("Chess") ends near x = 50; a long one ("Harry Potter", "Street food") reaches about x = 105, so for long titles the subject stays below y = 40 until x = 110. Right of the title the subject may rise to about y = 12. Titles of three or more words often wrap to a second line at tile size ("Cricket terms and rules"), which reaches about y = 58 on the left; keep the subject, and the top of its motion, below that.

**Two coordinate spaces.** The limits above are in final tile units. In the template each `art` entry is drawn first and then moved by a default `translate(-13 -3)` (or its entry in the `place` table). So while drawing, the visible box in art coordinates is roughly x 71 to 173 and y 43 to 127 for the area clear of the title.

## Things that break

These are about pictures in the first version's format, except ids and transforms, which apply to both. In the kit, pass a different prefix to `reset(seed, prefix)` for each picture on a page so clip ids stay unique.

- **Transform origins.** Give `transform-box:fill-box; transform-origin:center` only to the animated classes. Applying it to every element moved parts that carry a `transform` attribute and broke the drawing. To spin around a fixed point, use the `vb` class with an inline `transform-origin` in viewBox units.
- **Animating a transformed element.** A CSS animation replaces an element's `transform` attribute. Put the animation on a wrapper group and the attribute on the inner one.
- **Stripes and meshes** poke past their shape under the texture. Clip them to it.
- **Ids** for clip paths must be unique per tile, since many tiles share a page.
- **Placement.** Position and scale a finished subject through the `place` table rather than rewriting its coordinates.

## Batches for the app

**The steps below handle the first version's batch pages only.** `port.py`, `tiles.ts` and the app's hover drawing do not read `art.js` files yet. Before the first new-style picture can go into the app they need a path for them: the same ids, a 400 x 400 square, the kit's `grain` filter instead of the old one, and one picture per topic taken from the new file when both exist. Do not paste kit output into an old batch page: the old filter would fray the ink line away. Say so plainly rather than reporting new art as shipped.

Do not mix the two styles inside one category page. Redraw a whole category, then move it over together.

In the app a topic's picture is a square, shown small on its category colour in lists (about 60 to 130 px) and large on the topic and category pages. So draw each subject to read as a centred object on its own; the title rule still decides where it sits in the template tile, but nothing should depend on the title being there.

Work in a batch page, not in the app:

1. Copy `assets/tiles.html` to a new page and replace `art`, `tiles` and `place` with your topics. Give each `tiles` entry its topic id as a fourth item: `['Chess','#0b8040',1,'chess']`.
2. When a drawing is finished, measure the area it fills with `getBBox()` on the group that holds it (in the browser: the first child of each tile's `.boil` group) and record it in `const box={Chess:[x,y,w,h], ...}` next to `place`. Trim the box by hand if a part that is hidden at rest, or travels during the motion, has inflated it.
3. Where the drawing shows the tile through a gap (an open arch, a hole), fill the gap with `var(--bg1)`, the category colour in the app, instead of a fixed colour.
4. To put a batch in the app, copy the page into the app's `crayons/` folder and run `scripts/port.py <app folder>`. It rebuilds `web/crayon-topics.js` and the topic motion in `public/crayon-motion.css` from every page in that folder, so it is safe to run again after an edit. Next run `bun scripts/audit.mjs <absolute app folder>` from this skill: every line should say none. It catches hover motion that was lost in the move, which screenshots of the batch page cannot show. Then export the images (see Shipping it) and look at the category page.

For the move to work, put nothing between the end of `art` and `const place`, keep each motion rule on one line starting with `.t`, and set motions with the `animation:` shorthand. A motion may travel outside its `box`; only the edge of the card clips it.

Each page keeps the helper functions it defines above `art`, and any class or keyframe it adds beyond the template's is renamed with the page's name, so two batches can both call a motion "swing". `getBBox()` ignores stroke width and counts clipped-away shapes, so check each box against what is visible and correct it by hand; boxes are in the drawing's own coordinates, before `place`. The app fits each picture from its box alone and ignores `place`, so use `place` only to scale and position the subject in the batch tile; put a tilt that belongs to the picture inside the drawing itself.

The categories themselves live in the app's `web/crayon.js`. If that file is missing, you are in a checkout without the crayon app: the branch is `quizdash-new-home`. The 15 colours are also in `assets/tiles.html`.

## Shipping it

The crayon texture is too heavy to run on every card, and the iPhone app cannot run it at all. So cards show flat images, and only the picture being pointed at is live.

After `port.py` and the audit, in the app folder run `bun scripts/tiles.ts`, `bun scripts/art.ts` and `bun scripts/site.ts`, in that order. `tiles.ts` renders every picture at rest and writes the web image (`public/art/tiles/<id>.webp`), the live drawing for hover (`<id>.svg` beside it) and the iPhone image (`ios/Quizdash/Resources/Art/tile-<id>.webp`). It stops with an error if a picture comes out blank. The rest pose is what most people will see, so it matters more than the motion.

## Pictures that are not topics

The app's own cards (Party, Join, Gift, the profile stats, the match options) are tiles too: they live in `crayons/ui.html` with ids that start `ui-`, and the app asks for them by name with `shape()` or `drawn()` in `web/shapes.js`. They can sit on any colour, so give them a dark rim and never let the tile show through.

Larger scenes live in `crayons/scenes/` and are rendered by `bun scripts/scenes.ts` to `public/art/scenes`: what stands behind the bird at Home, the Daily Quiz walk (`scenes.js`), and the backdrops players can pick (`backs.html`). In a scene the bird is the subject, so keep the middle calm, put interest at the sides and top, and give it ground to stand on. Nobody should have to stand on something sacred: at Diwali the rangoli is beside the bird, not under its shoes. Ground that suits every colour is a mask the page tints (`hill-front`, `hill-back`).
