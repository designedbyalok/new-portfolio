// Quizdash app icon: a bold "Q" whose tail is the duel's lightning bolt.
// Renders light, dark and tinted 1024 px variants for the iOS asset catalog, plus web icons.
// Run from the portfolio checkout: node labs/quizdash/brand/icon.mjs
import sharp from 'sharp'
import {Resvg} from '@resvg/resvg-js'
import {mkdir, writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const out = here + '../ios/Quizdash/Assets.xcassets/AppIcon.appiconset/'
const web = here + '../public/'

// Bolt outline, shared by every variant. Cuts through the ring at its lower right.
const bolt = 'M 642 492 L 828 492 L 748 652 L 872 652 L 600 948 L 676 734 L 548 734 Z'

function svg({bg, glow, ring, ringShade, boltTop, boltBottom, cut, shadow}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.28" cy="0.2" r="0.75">
      <stop offset="0" stop-color="${glow}" stop-opacity="0.55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ring" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${ring}"/><stop offset="1" stop-color="${ringShade}"/>
    </linearGradient>
    <linearGradient id="bolt" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${boltTop}"/><stop offset="1" stop-color="${boltBottom}"/>
    </linearGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="${shadow}" flood-opacity="0.45"/>
    </filter>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <rect width="1024" height="1024" fill="url(#glow)"/>
  <!-- Centered on the artwork's bounding box and kept clear of the rounded corners. -->
  <g filter="url(#soft)" transform="translate(512 512) scale(0.88) translate(-539 -577)">
    <circle cx="468" cy="468" r="262" fill="none" stroke="url(#ring)" stroke-width="132"/>
    <path d="${bolt}" fill="none" stroke="${cut}" stroke-width="56" stroke-linejoin="round"/>
    <path d="${bolt}" fill="url(#bolt)" stroke="url(#bolt)" stroke-width="10" stroke-linejoin="round"/>
  </g>
</svg>`
}

// The default icon matches the default Sunshine theme; alternates match the other themes.
const variants = {
  light: { bg: ['#ffc93c', '#ff7a1a'], glow: '#fff6d8', ring: '#ffffff', ringShade: '#fff0d6',
           boltTop: '#ff6fae', boltBottom: '#c21e8c', cut: '#ff9a2a', shadow: '#7a2e00' },
  dark: { bg: ['#4a2300', '#140800'], glow: '#ff9a2a', ring: '#ffd66b', ringShade: '#ffb13d',
          boltTop: '#ff6fae', boltBottom: '#c21e8c', cut: '#2a1200', shadow: '#000000' },
  // Tinted: grayscale on black; iOS applies the person's tint color.
  tinted: { bg: ['#000000', '#000000'], glow: '#000000', ring: '#ffffff', ringShade: '#d0d0d0',
            boltTop: '#bdbdbd', boltBottom: '#8a8a8a', cut: '#000000', shadow: '#000000' }
}
const alternates = {
  Violet: { bg: ['#8a5cff', '#3611a3'], glow: '#ffffff', ring: '#ffffff', ringShade: '#e6dcff',
            boltTop: '#ffe45c', boltBottom: '#ff8a1f', cut: '#5a2fd6', shadow: '#1a0750' },
  Midnight: { bg: ['#262a52', '#05060c'], glow: '#6e7bff', ring: '#e8eaff', ringShade: '#a9b0ff',
              boltTop: '#ffe45c', boltBottom: '#ff8a1f', cut: '#10132a', shadow: '#000000' },
  Candy: { bg: ['#ff7eb3', '#7b2ff7'], glow: '#ffffff', ring: '#ffffff', ringShade: '#ffe0f0',
           boltTop: '#fff27a', boltBottom: '#ffb21f', cut: '#b94fd8', shadow: '#3b0a6b' },
  Mint: { bg: ['#4be3a4', '#007f6e'], glow: '#ffffff', ring: '#ffffff', ringShade: '#dcfff1',
          boltTop: '#ffe45c', boltBottom: '#ff8a1f', cut: '#13a98a', shadow: '#003b33' },
  Mono: { bg: ['#ffffff', '#d9d9e0'], glow: '#ffffff', ring: '#16161a', ringShade: '#3a3a44',
          boltTop: '#16161a', boltBottom: '#3a3a44', cut: '#ebebf0', shadow: '#000000' }
}

await mkdir(out, {recursive: true})
const png = s => new Resvg(s, {fitTo: {mode: 'width', value: 1024}}).render().asPng()
for (const [name, v] of Object.entries(variants)) {
  // App Store icons must be opaque: flatten any alpha.
  await sharp(png(svg(v))).flatten({background: v.bg[1]}).png().toFile(out + `icon-${name}.png`)
}
await writeFile(here + 'icon.svg', svg(variants.light))

// Alternate icons (Customize > App Icon), plus small previews the picker can show.
const assets = out + '../'
const previews = here + '../ios/Quizdash/Resources/IconPreviews/'
await mkdir(previews, {recursive: true})
for (const [name, v] of Object.entries({Sunshine: variants.light, ...alternates})) {
  const image = await sharp(png(svg(v))).flatten({background: v.bg[1]}).png().toBuffer()
  await sharp(image).resize(180).png().toFile(previews + `icon-${name.toLowerCase()}.png`)
  if (name === 'Sunshine') continue
  const dir = assets + `AppIcon-${name}.appiconset/`
  await mkdir(dir, {recursive: true})
  await writeFile(dir + 'icon.png', image)
  await writeFile(dir + 'Contents.json', JSON.stringify({
    images: [{ filename: 'icon.png', idiom: 'universal', platform: 'ios', size: '1024x1024' }],
    info: { author: 'xcode', version: 1 }
  }, null, 2) + '\n')
}

// Web: home screen and tab icons from the same artwork.
const light = png(svg(variants.light))
await sharp(light).resize(180).png().toFile(web + 'apple-touch-icon.png')
for (const size of [192, 512]) await sharp(light).resize(size).png().toFile(web + `icon-${size}.png`)
await writeFile(web + 'favicon.svg', svg(variants.light).replace('width="1024" height="1024"', 'width="64" height="64"'))

await writeFile(out + 'Contents.json', JSON.stringify({
  images: [
    { filename: 'icon-light.png', idiom: 'universal', platform: 'ios', size: '1024x1024' },
    { appearances: [{ appearance: 'luminosity', value: 'dark' }], filename: 'icon-dark.png', idiom: 'universal', platform: 'ios', size: '1024x1024' },
    { appearances: [{ appearance: 'luminosity', value: 'tinted' }], filename: 'icon-tinted.png', idiom: 'universal', platform: 'ios', size: '1024x1024' }
  ],
  info: { author: 'xcode', version: 1 }
}, null, 2) + '\n')
await writeFile(out + '../Contents.json', JSON.stringify({ info: { author: 'xcode', version: 1 } }, null, 2) + '\n')
console.log('icons written')
