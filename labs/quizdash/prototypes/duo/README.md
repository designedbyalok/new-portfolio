# Dash and Zip

Open **Dash and Zip Studio.blend** in Blender 5.2. Both characters are embedded. The orange and blue collections contain separate armatures. Press Space to play. Toggle overlays using the two overlapping circles in the viewport header. Select a skeleton and use Pose Mode to adjust the arms, hands, individual feather joints and feet. The studio camera frames both characters. Solid mode uses simpler colors than the Cycles render.

| Frame | Performance |
| ---: | --- |
| 1 | Waiting |
| 46 | Opening wave and wink |
| 124 | Walk |
| 262 | Thinking |
| 312 | Correct answer and applause |
| 405 | Miss |
| 453 | Timeout |
| 500 | Streak and jump |
| 550 | Draw |
| 603 | Loss |
| 657 | Win and dance |
| 813 | Turn from behind |
| 887 | Laugh |
| 935 | Fist pump |
| 995 | Leap |
| 1050 | Bow |
| 1109 | Rest |

The timeline is sampled at 30 fps. Zip follows four frames later. Each skeleton has its own action. Dash's bill and facial features use object transforms and shape keys. Zip's eyes and lids pivot around the centers of his eyes. The cloth particles are short, editable hair systems. Feather flex, drawstring sway and hood compression are spring responses baked to animation curves. The live game runs its own cloth solver.

The [interactive preview](http://127.0.0.1:3247/) runs from the sibling dash-orange folder with `PORT=3247 bun serve.ts`. Choose Show Zip to switch birds. Avatar displays the full body in a 144 px canvas. Face and Sneakers are close views. The browser uses lighter materials and geometry than Blender.

## Rebuild

Use the original local Dash.blend and the full Zip bird.glb from the adjacent projects. The script writes a new copy of the performance in this directory. Preserve hand edits under a separate filename before rebuilding.

```sh
bun take.js /tmp/duo.json
/Applications/Blender.app/Contents/MacOS/Blender -b -t 4 --factory-startup --disable-autoexec ../dash-orange/Dash.blend --python-exit-code 1 -P build.py -- /tmp/duo.json
/Applications/Blender.app/Contents/MacOS/Blender -b -t 2 --factory-startup --disable-autoexec "Dash and Zip.blend" --python-exit-code 1 -P frame.py
bun test choreography.test.js
```

## Close-up portrait

[Dash and Zip Portrait.blend](Dash%20and%20Zip%20Portrait.blend) contains the static head and shoulder study. Open it and press F12 for the [2400 × 1500 two-shot](Dash-Zip.png). Solid view shows simplified colors. The scene includes all geometry and materials. Use the Dash and Zip collections to inspect the separate hair curves for cheeks, crests, eyelids and fleece. The camera, background and lights are in Softboxes.

To rebuild the portrait from the local head meshes, groom guides and wardrobe, run the following in this folder with Bun on the path. The script writes a new portrait file and PNG. Save any Blender edits under a different name before rebuilding. Append `-- preview` for a smaller proof without saving the scene.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b -t 3 --factory-startup --disable-autoexec --python-exit-code 1 -P portrait.py
```

The portrait uses camera-facing groom coverage and the rest pose. The animated studio and the live game's assets have their own grooms.

## Bare body and wardrobe

[Dash and Zip Wardrobe.blend](Dash%20and%20Zip%20Wardrobe.blend) has the full body with separate clothes. Select a skeleton and switch Hoodie, Shorts and Sneakers under Object Properties > Custom Properties. Taking a garment off puffs up that part of the body (shape keys Plush chest and arms, Plush belly and legs) and shows its fur. Putting it on presses the body flat and hides the fur below.

The body follows the pictures in `references/`, which stay on this computer: a low round belly, thick arms, short legs, no visible neck and long fur down to the feet. The live preview uses the same shape in `skin.js` (`plush`) and grows its fur in `pelt.js`. Change the numbers in both places.

The two birds never share a coat. Each body wears what grows on that bird's own head: combed strands of fur for Dash, hands included, and small overlapping feathers for Zip. In the preview these are `strands()` and `feathers()` in `pelt.js`; in Blender they are the meshes made by `fur_coat()` and `feather_coat()` in `wardrobe.py`. Dash's body uses the same strand width and material as the fur on his head.

Both birds have the live preview's wing fan on each hand (`wing_feathers()`), copied from `wings` in `blender-bird/bird.js`: gold flight feathers under orange coverts for Dash, deep blue under sky blue for Zip. Switch it with the Wings property on each skeleton. Turning it off brings back the fingers.

```sh
bun take.js /tmp/duo.json
/Applications/Blender.app/Contents/MacOS/Blender -b -t 8 --factory-startup --disable-autoexec "Dash and Zip Studio.blend" --python-exit-code 1 -P wardrobe.py -- /tmp/duo.json
```

### Joints, face and movement

The Blender file and the studio preview share this rig; in the preview the joints are in `skin.js`, and the face, claws and acting in `detail.js`. `add_halves()` in wardrobe.py adds a halfway joint at the neck, shoulders, elbows, wrists, hips, knees and ankles, and `soften()` spreads the weights over them so bends stay round. `face.py` builds the irises, furry lids, brows, claws and the space round Zip's beak. `performance.py` reworks the recorded take after import: the head settles on a spring, eyes lead the head, quick turns blink, brows overshoot, feet roll from heel to toe, and the Wing spread property on each skeleton opens and folds the wings. Everything it writes is an ordinary keyframe, so it can be edited by hand.

Add `draft FILE` after the JSON path to save a test copy without replacing the wardrobe file or its renders. `Motion.mp4` shows the whole take without clothes.

### The studio

Run `PORT=3247 bun serve.ts` in dash-orange. `dash-orange/studio.jsx` and `studio.css` are the page, `rig.js` is the camera and the walk up to the glass, and `cast.js` lists the characters. Addresses: `?bird=zip`, `?base` for no clothes, `?match` for the pretend match.

To add a character, add one entry to `cast.js`: a name, a picture for the roster, colours, the sculpt that shapes the head, the sliders its face offers, and `body`, the name of a `.body` file in this folder. `body-pack.ts` and `skin.js` need the new name too. All tabs, moves and distances then work for it.

The picture is one see-through layer over the whole window. `approach(1)` brings the character to the glass and lifts that layer over the controls; how far each feeling comes is `reach` in studio.jsx. `bird.js` has three optional hooks for this (`perform`, `rate`, `facing`), which do nothing in the game.

## In the game

The game's bird (`web/live-bird.js`) uses the same body, coat, joints, face details and acting as the studio: `skin.js`, `pelt.js` and `detail.js`.
A change to those files, or a new `Dash.body` / `Zip.body` export, reaches both. `bun scripts/site.ts` writes the bodies to `public/dash/*.body`, gzipped,
and the game fetches only the one it needs. The iPhone app carries its own copy, made by `bun scripts/ios-art.ts`.

On finish screens, and only there, the bird walks up to the glass (`web/walk-up.js`, `birdFinale` in `web/live-bird.jsx`). It waits while an award is open, and a tap
sends it back. During questions it stays in its place, so nothing covers what you are reading.

In the iPhone app the same walk-up runs on the finish screens of matches, solo games, challenges, the Daily Quiz and lessons: give `BirdView` a `finale`
(did it go well?) and a `zIndex` above what the bird steps over. It is skipped when Reduce Motion is on.
