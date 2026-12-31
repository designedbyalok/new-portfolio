// Inline the local Blender exports only in the development studio bundle.
import { readFileSync } from 'node:fs'
export function packed(name: 'Dash' | 'Zip') {
  return readFileSync(import.meta.dir+'/'+name+'.body').toString('base64')
}
