// Imports content/live into the question tables of the D1 database.
//   bun run db:questions --local | --remote [--dry-run] [--max-writes N] [--allow-mass-removal] [--persist-to DIR]
// Safe to repeat: only changed rows are written.
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { library } from './library'
import { sync, current, desired, type Target } from './question-sync'

const root = resolve(import.meta.dir, '..')
const wrangler = join(root, 'node_modules/.bin/wrangler')

export function d1Target(flags: string[]) {
  const usage = { read: 0, written: 0 }
  async function run(sql: string) {
    let out: string
    try {
      out = (await promisify(execFile)(wrangler, ['d1', 'execute', 'quizdash', ...flags, '--yes', '--json', '--command', sql],
        { cwd: root, maxBuffer: 1 << 28 })).stdout
    } catch (error: any) {
      throw new Error('wrangler d1 execute failed: ' + String(error.stdout || error.stderr || error.message).slice(0, 2000))
    }
    const results = JSON.parse(out.slice(out.search(/^\[/m))) as { results: any[], meta?: { rows_read?: number, rows_written?: number } }[]
    for (const r of results) { usage.read += r.meta?.rows_read ?? 0; usage.written += r.meta?.rows_written ?? 0 }
    return results
  }
  const target: Target = {
    query: async sql => (await run(sql))[0].results,
    exec: async statements => {
      const results = await run(statements.join(';\n'))
      // Local runs do not report row counts.
      return results.every(r => r.meta?.rows_written !== undefined) ? results.reduce((n, r) => n + r.meta!.rows_written!, 0) : undefined
    }
  }
  return { target, usage }
}

if (import.meta.main) {
  const { values } = parseArgs({ options: {
    local: { type: 'boolean' }, remote: { type: 'boolean' }, 'dry-run': { type: 'boolean' },
    'max-writes': { type: 'string', default: '60000' }, 'allow-mass-removal': { type: 'boolean' }, 'persist-to': { type: 'string' }
  } })
  const maxWrites = Number(values['max-writes'])
  if (!!values.local === !!values.remote || !Number.isInteger(maxWrites) || maxWrites < 1) {
    console.error('Usage: bun run db:questions --local | --remote [--dry-run] [--max-writes N] [--allow-mass-removal]')
    process.exit(2)
  }
  const packs = await library()
  const { target, usage } = d1Target([values.remote ? '--remote' : '--local',
    ...values['persist-to'] ? ['--persist-to', resolve(values['persist-to'])] : []])
  const where = values.remote ? 'production D1' : 'local D1'
  const total = packs.reduce((n, p) => n + p.questions.length, 0)
  console.log(`Validated ${packs.length} topics, ${total} questions. Reading ${where}.`)

  // macOS has no 128 KB cap on one argument, so fewer and larger Wrangler calls work there.
  const chunk = process.platform === 'darwin' ? { bytes: 400000, rows: 2500 } : undefined
  const result = await sync(target, packs, { dryRun: values['dry-run'], maxWrites, chunk,
    allowMassRemoval: values['allow-mass-removal'], log: console.log })
  const sum = (field: 'added' | 'edited' | 'removed') => result.changes.reduce((n, c) => n + c[field], 0)
  console.log(`${sum('added')} added, ${sum('edited')} edited, ${sum('removed')} removed. ` +
    `Rows to write: ${result.writes}. Rows stored before: ${result.storedRows}.`)
  if (values['dry-run']) {
    console.log(`Dry run: nothing written.${result.writes > maxWrites ? ` Needs ${Math.ceil(result.writes / maxWrites)} runs at --max-writes ${maxWrites}.` : ''}`)
    process.exit(0)
  }
  console.log(`Applied ${result.applied} row writes${result.reportedWrites === undefined ? '' : ` (database counted ${result.reportedWrites})`}.`)
  if (!result.complete) {
    console.log(`Stopped at --max-writes ${maxWrites} with ${result.writes - result.applied} left. Run again after the daily reset (00:00 UTC).`)
    process.exit(3)
  }
  // Read back and compare with the packs.
  const after = await current(target)
  const counted = new Map<string, number>()
  for (const r of after.rows) counted.set(r.topic_id, (counted.get(r.topic_id) ?? 0) + 1)
  const wrong = desired(packs).topics.filter(t => {
    const stored = after.topics.find(s => s.id === t.id)
    return counted.get(t.id) !== t.choice_count + t.special_count ||
      stored?.choice_count !== t.choice_count || stored?.special_count !== t.special_count
  })
  if (wrong.length || after.rows.length !== total || after.topics.length !== packs.length) {
    console.error(`Check failed: ${after.rows.length} rows in ${after.topics.length} topics; wrong: ${wrong.map(t => t.id)}`)
    process.exit(1)
  }
  console.log(`Verified: ${after.rows.length} questions in ${after.topics.length} topics, ${after.categories.length} categories, every topic matches its pack.`)
}
