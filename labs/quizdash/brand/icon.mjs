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

const variants = {
  light: { bg: ['#8a5cff', '#3611a3'], glow: '#ffffff', ring: '#ffffff', ringShade: '#e6dcff',
           boltTop: '#ffe45c', boltBottom: '#ff8a1f', cut: '#5a2fd6', shadow: '#1a0750' },
  dark: { bg: ['#2a1563', '#0c0620'], glow: '#9d7bff', ring: '#d9ccff', ringShade: '#a993ff',
          boltTop: '#ffe45c', boltBottom: '#ff8a1f', cut: '#1d0e48', shadow: '#000000' },
  // Tinted: grayscale on black; iOS applies the person's tint color.
  tinted: { bg: ['#000000', '#000000'], glow: '#000000', ring: '#ffffff', ringShade: '#d0d0d0',
            boltTop: '#bdbdbd', boltBottom: '#8a8a8a', cut: '#000000', shadow: '#000000' }
}

await mkdir(out, {recursive: true})
const png = s => new Resvg(s, {fitTo: {mode: 'width', value: 1024}}).render().asPng()
for (const [name, v] of Object.entries(variants)) {
  // App Store icons must be opaque: flatten any alpha.
  await sharp(png(svg(v))).flatten({background: v.bg[1]}).png().toFile(out + `icon-${name}.png`)
}
await writeFile(here + 'icon.svg', svg(variants.light))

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
