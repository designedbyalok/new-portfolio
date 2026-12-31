# Dash

The preview page is now the character studio for every bird; see The studio in `../duo/README.md`. Some notes below describe the older page.

This is the orange iteration of the Quizdash bird. Run `bun serve.ts` in this folder and open [the preview](http://127.0.0.1:3246/). The server listens on loopback. Drag to orbit and scroll to zoom. Animate includes the game's reaction mapping, manual facial controls and poses. Customize is a local fitting room. It shows the whole wardrobe without writing to an account or changing unlocks. Reload to reset.

Dash starts in Neutral with a closed beak. Choose Face for a closer view of the gold lightning crest. Switch between Happy and Neutral to see the hinges move, or select Original smile to compare the earlier mouth. The face controls work with both styles.

The runtime uses the existing packed body in `public/live-bird.qdb` and the original motion, IK, cloth, hood, pocket and feather code. The original bird works without the optional variant. `face.glb` and `down.bin` are the fitted head and groom in local coordinates. The hat and glasses geometry in `wardrobe.js` follows the head. The old local-only shoe and glasses scans are optional. Keep these scans out of published builds.

## Blender

Open `Dash.blend` and play the timeline at 30 fps. The take has markers for neutral, greeting, thinking, surprise, missing a question and winning. The rig uses the existing body skeleton with a separate DashFace hierarchy attached to the head. Maxilla and Mandible pivot independently. The bill uses Curve and Round shape keys. Gape fills the space between the two halves as they open. The hidden Smile and Tongue meshes retain the original mouth animation. Use the outliner to select pose controls. Render with F12 to see the groom and lighting. The browser's alternate wardrobe and real-time cloth simulation live in JavaScript.

To regenerate, use the full-size `../blender-bird/site/bird.glb` produced by that project's build and export scripts. This source is local and the saved Blender file is self-contained. With Blender 5.2 installed, run the following from this directory.

```sh
bun take.js /tmp/dash-take.json
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P build.py -- bake /tmp/dash-take.json save render
bun test motion.test.js
```

The builder writes the browser meshes, groom, editable scene and a Cycles portrait. Add `test` to render small pose checks beside the take or `movie` to render a PNG sequence in a frames subfolder there.
