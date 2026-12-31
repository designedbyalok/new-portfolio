import {test,expect} from 'bun:test'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {counted,spend,spentToday} from '../scripts/db-questions'
const fresh=()=>join(mkdtempSync(join(tmpdir(),'budget-')),'writes.json')

test('imports on one day share a budget, and a new day starts again',async()=>{
  const file=fresh()
  expect(await spentToday(file,'2026-12-30')).toBe(0)
  await spend(59474,file,'2026-12-30'); await spend(500,file,'2026-12-30')
  expect(await spentToday(file,'2026-12-30')).toBe(59974)
  expect(await spentToday(file,'2026-12-31')).toBe(0)
})
test('writes count even when the database refuses them',async()=>{
  const file=fresh(),db=counted({query:async()=>[],exec:async()=>{throw new Error('limit')}},file,()=>'2026-12-31')
  await expect(db.exec(['x'],400)).rejects.toThrow('limit')
  expect(await spentToday(file,'2026-12-31')).toBe(400)
})
test('a damaged record stops the import instead of allowing it',async()=>{
  const file=fresh(); await Bun.write(file,'{"day":1}')
  await expect(spentToday(file,'2026-12-31')).rejects.toThrow('damaged')
})
